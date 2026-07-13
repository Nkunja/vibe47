# Video Playback & Stream Authentication

Companion to [`api-endpoints.md`](./api-endpoints.md). That doc covers *fetching content metadata*
(shows/episodes/podcasts/creator-content) — this doc covers what happens next: turning an
episode's `media` / `media_id` field into an actual playable stream, and how that stream is
authenticated.

## TL;DR

`media_id` on its own is **not** a playable URL. The player resolves it client-side via:

```
GET /api/document/videos/{media_id}/stream-url
```

which returns a same-origin **proxy path**, not a direct CDN URL. The browser's `<video>` element
(and hls.js/Shaka) only ever talks to this app's own `/api/document/**` routes. Those routes hold
the real Bearer token and forward it upstream server-side — the browser never sees a credential.
There are no signed URLs (`?token=`, `?signature=`, CDN signed cookies) anywhere in this flow.

---

## 1. Where `media` / `media_id` come from

`ContentEpisode` / `PodcastEpisode` (`lib/content/types.ts`) carry both:

- `media: string` — sometimes already a directly playable URL (YouTube link, or a direct
  `.mp4`/`.mp3` https URL). Used as an **immediate fallback** while resolution is pending, or if
  `media_id` resolution fails.
- `media_id: string (UUID)` — a document-service video/audio id. This is the **primary** path for
  `media_type === "VIDEO"` content, and requires a resolution round trip before it's playable.

`CreatorContent` (`lib/creator-content/types.ts`) has the same `media_id` field and reuses the
identical resolution + player machinery (via creator-hub preview flows).

**Important:** `lib/content/load-episode-watch.ts` and `lib/content/load-podcast-episode-watch.ts`
(the server-side watch-page loaders) do **not** touch `media`/`media_id` — they only fetch
metadata (episode/season/show/podcast) and pass `episode.media_id` straight through untouched.
**Stream resolution happens entirely client-side**, after the watch page mounts.

---

## 2. Resolving `media_id` → a playable URL

Client-side, in `components/watch/EpisodeWatchExperience.tsx` (and the podcast equivalent,
`PodcastEpisodeWatchPanel.tsx`), a `useEffect` calls:

```ts
resolveDocumentPlaybackInfo(mediaId) // lib/media/document-video-playback.ts
```

which does `fetch("/api/document/videos/{mediaId}/stream-url", { credentials: "include" })` and
returns:

```ts
{
  playbackUrl: string          // same-origin proxy path, or a direct CDN .mpd for DRM content
  widevineLicenseUrl?: string
  fairplay?: { licenseUrl, certificateUrl }
}
```

For **audio-only** podcast episodes, a simpler endpoint is used instead:

```
GET /api/document/url/{media_id}   →  fetchSignedUrlFromDocument()
```

(`app/api/document/url/[id]/route.ts` — despite the name, this "resolve document URL" route is
generic, also used for non-video media and thumbnails; it is a different, simpler code path than
video streaming.)

If `media` is already a directly playable URL (YouTube / direct http(s) file, checked via
`isLikelyPlayableVideoUrl`), it's used as the initial `videoSrc` immediately, then swapped for the
resolved `playbackUrl` once/if resolution completes.

---

## 3. Local API routes involved in playback

All under `app/api/document/`:

| Route | Purpose |
|---|---|
| `GET /api/document/videos/[id]/stream-url` | Returns playback hints: `{ url, widevine_license_url?, manifest_url?, fairplay_* }`. `url` is normally the same-origin proxy path below. For DRM content it instead prefers a **direct absolute DASH `.mpd` manifest URL** so Shaka hits the CDN directly. |
| `GET /api/document/videos/[id]/playback/[[...hlsPath]]` | The actual **same-origin HLS/DASH proxy**. Fetches the upstream manifest/segments from the document service with a `Bearer` token, rewrites manifest lines to point back at itself, streams segment bytes through. |
| `POST /api/document/drm/widevine` | Same-origin proxy for Widevine license requests (avoids CORS, keeps the real license URL server-side). |
| `POST /api/document/drm/fairplay` | Same-origin proxy for FairPlay CKC license requests. |
| `GET /api/document/drm/fairplay-certificate` | Serves the FairPlay app certificate. |
| `GET /api/document/url/[id]` | Generic "resolve document URL" for non-video-stream media/thumbnails → `{documentServiceBase}/documents/{id}/url`. |

### Base URL resolvers

- `lib/document/constants.ts` → `getDocumentServiceBase()`: env `DOCUMENT_SERVICE_BASE_URL`
  (legacy) or `API_DOCUMENTS_PATH` (default path `/documents`), gatewayed off `API_BASE_URL`
  (default `https://api.diginacape.co.ke`) + `/api/v1`.
- `lib/document/constants.ts` → `getVideoStreamBase()`: env `VIDEO_STREAM_BASE_URL`, default
  `https://videos.diginacape.co.ke` — used to absolutize relative manifest URLs.
- `lib/document/video-stream.ts` → `buildUpstreamVideoStreamUrl(mediaId, subPathSegments)` builds
  `{documentServiceBase}/videos/{mediaId}/stream[/subpath]`.

---

## 4. How the stream is authenticated

**Pattern: server-side same-origin proxy holding a Bearer token — not a client-visible signed URL.**

A `<video src>` (or hls.js/Shaka fetch) can't attach custom headers, so this app never asks the
browser to call the upstream CDN/document service directly. Instead:

1. The player only ever requests same-origin paths: `/api/document/videos/{id}/playback/...`,
   `/api/document/drm/widevine`, `/api/document/drm/fairplay`.
2. Inside `app/api/document/videos/[id]/playback/[[...hlsPath]]/route.ts`, the Next.js **server**:
   - Reads this app's own httpOnly session cookie (`cape_access_token`, see
     `lib/auth/cookie-config.ts`) via `cookies()`.
   - Sets it as `Authorization: Bearer {token}` when calling the upstream document/video service.
   - Falls back to a **server-to-server token** (`process.env.DOCUMENT_SERVICE_SERVER_TOKEN`) if
     the user's token gets 401/403.
   - Falls back further to an **anonymous request** (no `Authorization` header) if the server
     token also fails, or if the CDN 404s on a segment request with a Bearer header present (some
     CDNs reject a forwarded API bearer token specifically on segment requests).
   - Rewrites manifest text line-by-line (`rewriteManifestToProxy` / `rewriteDashManifestToProxy`)
     so every relative segment/sub-manifest URL points back at this same proxy — **individual HLS
     segments are also authenticated/proxied**, not fetched directly by the browser from the CDN.
3. **DRM license requests** (Widevine/FairPlay) are proxied the same way: Shaka's
   `NetworkingEngine` request filter rewrites the license request URI to the local proxy path and
   stashes the real upstream license URL in a custom header
   (`x-diginacape-widevine-url` / `x-diginacape-fairplay-url`). The Next.js route reads that
   header, **validates its origin/path against `getDocumentServiceBase()`** (SSRF/open-proxy
   guard), and forwards the POST body server-side. No credential is ever visible in the browser
   for license calls.
4. **Exception — DRM direct-manifest branch:** when DRM is present, `stream-url` may return a
   direct absolute CDN `.mpd` manifest URL instead of the proxy path, so Shaka loads the DASH
   manifest (and its segments) straight from the CDN, bypassing the manifest proxy. License
   requests still go through the local DRM proxy in this case. This is a deliberate, explicitly
   commented difference from the non-DRM HLS path (see code comment: *"Same-origin HLS proxy:
   forwards to document service with Bearer token so the browser never calls
   `api.diginacape.co.ke/.../stream` without credentials."*).

**No signed URLs found anywhere in this flow** — no `?token=`, `?signature=`, no CloudFront-style
signed cookies. Auth is Bearer-token-via-server-proxy.

---

## 5. HLS / DASH handling

- **HLS (`.m3u8`)**: detected by `Content-Type` (`isHlsManifestResponse`, checks for `mpegurl`).
  Browser side: `lib/media/hls-attach.ts` — tries native Safari `canPlayType` first, else
  dynamically imports `hls.js`.
- **DASH (`.mpd`)**: detected via `isDashManifestResponse` (`application/dash+xml`), used
  specifically for DRM content (`manifestForDrm()` swaps `.m3u8` → `.mpd` when a Widevine license
  URL is present). Browser side: `lib/media/shaka-attach.ts` — dynamically imports `shaka-player`.
- In both cases (non-DRM-direct-manifest path), every segment/sub-manifest URL in the manifest is
  rewritten to route back through `/api/document/videos/{id}/playback/{...}`.

---

## 6. Player components

| Component | Role |
|---|---|
| `components/watch/CinematicVideoPlayer.tsx` | Main watch-page `<video>` player. Takes `src` (plain URL / HLS / DASH manifest), optional `hls` flag, optional `widevineLicenseUrl`/`fairplay` config. Chooses Shaka (DRM) vs hls.js/native HLS vs plain `video.src=` at runtime. |
| `components/media/ShakaDrmVideoPlayer.tsx` | Simpler DRM-only player (Shaka + Widevine/FairPlay), used for preview/hover clips. |
| `components/watch/EpisodeWatchExperience.tsx` | Client component that owns the `useEffect` calling `resolveDocumentPlaybackInfo(mediaId)`, wires the result into `CinematicVideoPlayer`, and owns retry logic (see §7). |
| `components/watch/PodcastEpisodeWatchPanel.tsx` | Same pattern for podcast episodes (audio + video). |
| `components/watch/WatchDrmPreviewHost.tsx` | DRM preview host wrapper. |
| `components/PlyrVideoPlayer.tsx` | Plyr wrapper, used elsewhere (e.g. trailers) — not the main watch-page player. |
| `components/live/LiveTvEmbed.tsx` | Separate embed for `/live` — different flow, not covered here. |

---

## 7. Retry / recovery on playback error

There's no proactive/periodic token refresh while playback is healthy — recovery is **reactive**,
triggered by `CinematicVideoPlayer`'s `onPlaybackError` (fired on `<video onError>` or a fatal
hls.js/Shaka error):

```tsx
// components/watch/EpisodeWatchExperience.tsx
const handlePlaybackError = () => {
  if (!mediaId?.length || !canResolveFromDocument) return setPlaybackGivenUp(true);
  if (recoveryAttemptedRef.current) return setPlaybackGivenUp(true);
  recoveryAttemptedRef.current = true;
  void resolveDocumentPlaybackInfo(mediaId).then((info) => {
    if (info && info.playbackUrl !== videoSrcRef.current) {
      setVideoSrc(info.playbackUrl);
      setPlayerKey((k) => k + 1); // forces teardown/reattach
      setPlaybackGivenUp(false);
    } else {
      setPlaybackGivenUp(true);
    }
  });
};
```

This is a **one-shot retry** (`recoveryAttemptedRef` guard): re-hits `/stream-url` for a fresh
manifest/URL and remounts the player. If the newly resolved URL is identical or resolution fails
again, it gives up and shows a "can't play" state.

Separately, the playback **proxy itself** has request-level fallback independent of the player:
401/403 → retry with server token → retry anonymously; a 404 on a resolved DRM manifest with an
`Authorization` header present → retry anonymously.

---

## 8. Full DRM authorization flow — API contract (for implementing in another client)

This section is the **backend contract only** — endpoint paths, methods, headers, and JSON
shapes — so the flow can be reimplemented in a different client (mobile app, another web app,
a different backend) without depending on this Next.js app's route handlers. Two endpoint
categories are involved: **upstream services** (the real backend) and **this app's local proxy
routes** (which exist only so a browser `<video>`/EME element, which can't send custom headers,
never needs to call the upstream services directly). A non-browser client with a secure server
context (native app backend, another server) can skip the proxy layer entirely and call the
upstream services directly with steps 0–3 below.

### Step 0 — Authenticate, obtain an access token

```
POST {ACL_BASE}/api/v1/auth/login
Content-Type: application/json

{ "username": "...", "password": "...", "realm": "capedigi" }
```

Response (Keycloak/OIDC-shaped):
```json
{
  "access_token": "<JWT>",
  "refresh_token": "<JWT>",
  "expires_in": 7200,
  "refresh_expires_in": 2592000
}
```

`ACL_BASE` resolves from `getAclApiBase()` (`lib/acl/constants.ts`): env `ACL_API_BASE`, or
`API_BASE_URL` (default `https://api.diginacape.co.ke`) + `API_ACL_PATH` (default `/acl`).

Refresh: `POST {ACL_BASE}{ACL_REFRESH_PATH}` (default path `/api/v1/auth/refresh-token`) with the
refresh token, returns the same token shape.

`access_token` is the **same token** used for every step below — there is no separate token
exchange for the document/video service. This app stores it in an httpOnly cookie
(`cape_access_token`) and reads it server-side; a client implementing this itself just needs to
hold the JWT and attach it as `Authorization: Bearer {access_token}`.

### Step 1 — Open a stream session: get the manifest + license URLs

```
GET {DOCUMENT_BASE}/videos/{mediaId}/stream
Authorization: Bearer {access_token}
```

`DOCUMENT_BASE` resolves from `getDocumentServiceBase()` (`lib/document/constants.ts`): env
`DOCUMENT_SERVICE_BASE_URL`, or `API_BASE_URL` + `API_DOCUMENTS_PATH` (default `/documents`) +
`/api/v1`.

Response — `DocumentStreamEnvelope`:
```ts
{
  manifest_url?: string             // HLS .m3u8 (clear); may be host-relative
  widevine_license_url?: string     // present only if content is DRM-protected
  playready_license_url?: string    // present in payload but unused by this app's player stack
  fairplay_license_url?: string     // Safari/iOS — separate manifest+license pair
  fairplay_manifest_url?: string
}
```

Resilience fallback chain used on this call (replicate for parity, not required for basic
correctness): if the Bearer token gets `401`/`403`, retry with a server-to-server credential; if
that also fails, retry with no `Authorization` header (some deployments allow anonymous
stream-session creation).

If `manifest_url` is host-relative (no scheme), resolve it against `VIDEO_STREAM_BASE_URL`
(default `https://videos.diginacape.co.ke`).

### Step 2 — Choose HLS or DASH, fetch the manifest

| Condition | Manifest to fetch | Player stack |
|---|---|---|
| No DRM (`widevine_license_url` absent, FairPlay unavailable) | `manifest_url` as-is (`.m3u8`) | HLS (hls.js or native Safari HLS) |
| Widevine DRM (`widevine_license_url` present, non-Safari) | `manifest_url` with extension swapped `.m3u8` → `.mpd` (same host/path) — the same content is also served as a DASH manifest | DASH + EME (this app uses Shaka Player) |
| FairPlay DRM (Safari/iOS, `fairplay_manifest_url` + `fairplay_license_url` present) | `fairplay_manifest_url` — a separate CBCS/SAMPLE-AES HLS `.m3u8`, **no** `.mpd` swap | HLS + FairPlay EME (Shaka Player) |

```
GET {manifest_url | .mpd swap | fairplay_manifest_url}
Authorization: Bearer {access_token}
```

Same fallback chain as Step 1 (user token → server token → anonymous), **plus**: if the response
is `404` while an `Authorization` header is present, retry once with no `Authorization` header —
some CDN configurations reject a forwarded API bearer token specifically on manifest/segment
requests even though the Step 1 stream-session call required it.

**Segments**: every media segment / sub-manifest URL referenced inside the manifest must be
fetched with the **same auth treatment** as the manifest itself (Bearer token + identical
401/403/404 fallback chain) — segments are not separately or differently authenticated.

### Step 3 — DRM license request (only if DRM is present)

**Widevine:**
```
POST {widevine_license_url}
Content-Type: application/octet-stream   (whatever the CDM/EME layer sets — pass through verbatim)

<raw binary Widevine license request from the browser's EME/CDM layer>
```
Response: raw binary Widevine license, passed through verbatim to the CDM.

**FairPlay** (fetch the app certificate first — required to generate the SPC):
```
GET {DOCUMENT_BASE}/drm/fairplay/certificate
```
→ raw DER certificate bytes, `Content-Type` as returned upstream, publicly cacheable (no auth
required or forwarded).

```
POST {fairplay_license_url}
Content-Type: application/octet-stream

<raw SPC (Server Playback Context) bytes from the FairPlay CDM>
```
Response: raw binary FairPlay CKC (Content Key Context).

**License requests are unauthenticated at the HTTP layer.** Neither the Widevine nor FairPlay
license `POST` forwards `Authorization: Bearer {access_token}` upstream — only `Content-Type` and
the raw body are sent. This app's local proxy validates the **target URL** before forwarding
(origin must equal `DOCUMENT_BASE`'s origin, path must match `/drm/license/widevine` or
`/drm/license/fairplay`) rather than authenticating the caller — access control for licensing is
presumably enforced by the license URL itself being scoped/short-lived per stream session
(freshly returned by Step 1), not by a bearer token on the license call itself. Treat license URLs
from Step 1 as sensitive/session-scoped; don't cache or reuse them across sessions.

### End-to-end call sequence

```
1. POST {ACL_BASE}/api/v1/auth/login                        → access_token
2. GET  {DOCUMENT_BASE}/videos/{id}/stream                    (Bearer access_token)
                                                              → manifest_url, widevine_license_url?, fairplay_*?
3. GET  {manifest_url | .mpd swap | fairplay_manifest_url}    (Bearer access_token, fallback chain)
                                                              → manifest text; segments need the same auth
4. [if DRM] GET  {DOCUMENT_BASE}/drm/fairplay/certificate      → cert (FairPlay only)
5. [if DRM] POST {widevine_license_url | fairplay_license_url}  (Content-Type + raw CDM body, no auth)
                                                              → raw license bytes → handed to CDM → keys installed
6. Player decrypts/renders segments fetched in step 3
```

### How this app hides steps 2–5 behind a same-origin proxy (browser clients only)

A `<video>`/EME element can't attach custom headers, so this app never lets the browser call
`DOCUMENT_BASE` directly:

- **Manifest + segments** are proxied through a local route that holds the Bearer token
  server-side and rewrites every manifest URL to point back at itself
  (`app/api/document/videos/[id]/playback/[[...hlsPath]]/route.ts`). `stream-url`
  (`app/api/document/videos/[id]/stream-url/route.ts`) hands the browser this proxy path — or,
  when DRM is present, the direct absolute `.mpd` CDN URL, since no credential is needed to fetch
  a DRM manifest once the license URLs are already known.
- **License requests**: the EME request filter (`lib/media/shaka-attach.ts`) rewrites the license
  URI to a local proxy path (`/api/document/drm/widevine` or `/api/document/drm/fairplay`) and
  stashes the real upstream license URL in a custom header
  (`x-diginacape-widevine-url` / `x-diginacape-fairplay-url`); the proxy route reads that header,
  validates it against `DOCUMENT_BASE`, and forwards the POST body server-side.

A native mobile app or another backend service does **not** need this proxy layer — it can call
`DOCUMENT_BASE` and the license URLs directly with the Bearer token, since it controls its own
HTTP client and headers.

---

## 9. Known gaps / unconfirmed

- The upstream document-service implementation (actual token lifetime/expiry semantics) lives in
  a separate backend service not in this repo — only this app's consumption of it is documented
  here.
- No dedicated `creator-content` watch-page loader analogous to `load-episode-watch.ts` was found;
  creator-content playback appears to reuse `resolveDocumentPlaybackInfo` / `ShakaDrmVideoPlayer`
  via the creator-hub preview components, but a standalone public watch page wasn't confirmed —
  worth checking with the team if one exists.

---

## File reference index

| Area | Files |
|---|---|
| Stream resolution (client) | `lib/media/document-video-playback.ts` (`resolveDocumentPlaybackInfo`), `components/watch/EpisodeWatchExperience.tsx`, `components/watch/PodcastEpisodeWatchPanel.tsx` |
| Playback API routes | `app/api/document/videos/[id]/stream-url/route.ts`, `app/api/document/videos/[id]/playback/[[...hlsPath]]/route.ts`, `app/api/document/drm/widevine/route.ts`, `app/api/document/drm/fairplay/route.ts`, `app/api/document/drm/fairplay-certificate/route.ts`, `app/api/document/url/[id]/route.ts` |
| Base URL / service resolvers | `lib/document/constants.ts`, `lib/document/video-stream.ts`, `lib/document/stream-envelope.ts`, `lib/api/service-base.ts` |
| Manifest attach helpers | `lib/media/hls-attach.ts`, `lib/media/shaka-attach.ts` |
| Auth cookie config | `lib/auth/cookie-config.ts`, `lib/auth/set-auth-cookies.ts` |
| Login / refresh / ACL base | `app/api/auth/login/route.ts`, `app/api/auth/refresh/route.ts`, `app/api/auth/session/route.ts`, `lib/acl/constants.ts` |
| Player components | `components/watch/CinematicVideoPlayer.tsx`, `components/media/ShakaDrmVideoPlayer.tsx`, `components/watch/WatchDrmPreviewHost.tsx`, `components/PlyrVideoPlayer.tsx` |
| Watch-page metadata loaders (no media resolution) | `lib/content/load-episode-watch.ts`, `lib/content/load-podcast-episode-watch.ts` |
