# Wire Vibe47 UI to the real Cape Digital content API

## Context

The app currently renders entirely from static placeholder data in `lib/data.ts` (fake shows,
Google sample MP4s, SVG posters). The user has a live backend (`docs/api-endpoints.md` documents
its shape; `.env` holds `API_BASE_URL=https://api.diginacape.co.ke` and related path env vars) and
wants the UI wired to it for real, while keeping the navy/red visual design already built. Three
explicit requirements: (1) **Zustand** for state management and driving the API calls, (2) an
`app/api/**` proxy layer so the browser never talks to the upstream API directly, (3) the **Featured
Slots** endpoint drives the home hero carousel (not the shows list itself).

I hit the live endpoints read-only to validate assumptions before planning further (all from
`https://api.diginacape.co.ke/content/api/v1/content/...`):

- **No auth required** for public reads (`shows`, `podcasts`, `creator-content`, `featured-slots`,
  `seasons`, `episodes` all returned `200` with no cookie/token). Good — no login flow needed for
  this scope.
- **Images** already resolve to `cdn.diginacape.co.ke` / `cdn.capedigital.co.ke` — both already
  whitelisted in `next.config.mjs`. No image config changes needed.
- **Video is DASH, not MP4.** Every `trailer`/`media` URL is a `.mpd` manifest
  (`content-type: application/dash+xml`). Plain `<video src="...">` cannot play this in any
  browser — it needs a DASH.js-driven player. This is a real addition, not just a data swap.
- **`creator: {id, name, employee_number}` is present** on shows, podcasts, and creator-content
  list items (contradicts the doc's typed shape, which shows it as detail-only in one case) — so
  podcast "host" and clip "creator" name are available without extra fetches.
- **Show detail nests seasons** (`GET /shows/{id}` → `data.seasons[]` with `trailer`,
  `episode_count`), but not episodes. Episodes support **server-side filtering**
  (`GET /episodes?season={id}&status=PUBLISHED`), confirmed against live data — cheaper than the
  doc's "fetch all, filter client-side" pattern, so the show-detail page only needs 2 calls total
  (show detail, then episodes for the active season tab).
- **Featured slot `cover_image` can be `null`** — needs a fallback (join to the linked show's
  `thumbnail` via `content_id`), or the slide is dropped.
- **`content_rating`/`target_audience` are frequently `null`** in this dataset — rating/age chips
  must hide gracefully instead of rendering "null".

## Scope boundaries (explicitly out)

- No auth/login/session flow — everything here is unauthenticated public reads.
- No admin/creator-hub CRUD, no recommendations, no reporter-content, no "banners" (shared
  service) — the doc flags that surface as seemingly unused, and the user only asked about
  featured-slots for the hero.
- No pagination UI (infinite scroll / "load more") — rails fetch one reasonable page, matching
  today's finite-rail behavior.

## Architecture

### 1. Config + server fetch helper (server-only, never imported by "use client" files)

- `lib/api/config.ts` — resolves `CONTENT_SERVICE_BASE_URL` from env (pre-composed var, falling
  back to `API_BASE_URL + API_CONTENT_PATH`, falling back to the documented default).
- `lib/api/content-service.ts` — `fetchContentJson(path, searchParams)`: calls
  `${CONTENT_SERVICE_BASE_URL}/api/v1/content${path}`, `next: { revalidate: 60 }`, throws on
  non-OK with status+body for clean error surfacing.

### 2. Next.js BFF proxy routes (`app/api/**`) — thin, per docs/api-endpoints.md

Each route forwards the incoming query string, applies the documented default filters, and
returns JSON. List routes: `app/api/shows/route.ts` (default `status=PUBLISHED`),
`app/api/seasons/route.ts`, `app/api/episodes/route.ts` (default `status=PUBLISHED`, supports
`?season=`), `app/api/podcasts/route.ts` (default `status=PUBLISHED`),
`app/api/creator-content/route.ts` (default `status=PUBLISHED`),
`app/api/content/featured-slots/route.ts` (default `surface=HOME&is_active=true&page_size=20`).
Detail routes: `app/api/shows/[id]/route.ts`, `app/api/podcasts/[id]/route.ts` (unwraps the
upstream `{success, message, data}` envelope to `{ show }` / `{ podcast }` per the doc).

### 3. Types

- `lib/api/types.ts` — raw upstream shapes actually observed (Show, Season, ContentEpisode,
  Podcast, PodcastDetail, PodcastEpisode, CreatorContent, FeaturedSlot), including the nullable
  fields confirmed above.
- `lib/types.ts` — the UI-facing shapes the existing components already expect (same field names
  as today's `lib/data.ts`: `Show`, `Season`, `Episode`, `Podcast`, `Short`, `HeroSlide`). This is
  the key move that keeps `components/Row.tsx`, `SeasonTabs.tsx`, `ShortsFeed.tsx`,
  `ShortsRail.tsx`, `HeroCarousel.tsx` almost untouched — they keep consuming the same shape, just
  populated from real data via a mapping layer instead of static arrays.

### 4. Mappers (`lib/mappers.ts`)

Pure functions translating raw API → UI types, handling every gap found above:
- `mapShow`: `poster`/`backdrop` ← `thumbnail`; `genre` ← `category_name`; `rating` ←
  `content_rating` (empty string if null, UI hides the chip); `original` ← `is_cape_studios`;
  `id` used as the routing key (see §6).
- `mapPodcast`: `host` ← `creator.name`.
- `mapCreatorContent` (→ `Short`): `creator` ← `creator.name`; drop the fabricated "@handle" —
  just show the real name; `views`/`likes` ← `compactNumber(view_count)`/`compactNumber(like_count)`
  (new small helper in `lib/format.ts`, `Intl.NumberFormat("en", {notation:"compact"})`).
- `mapFeaturedSlotToHeroSlide(slot, showsById)`: `backdrop` ← `slot.cover_image ??
  showsById[slot.content_id]?.thumbnail`; slides with no resolvable image are filtered out;
  `tagline` ← `slot.tagline`; other display fields (title, genre, rating, year, synopsis) resolved
  from the joined show when `content_ref === "SHOW"`.

### 5. DASH video playback

- Add `dashjs` dependency.
- `components/DashVideo.tsx` — thin wrapper: takes the same props as a native `<video>` plus
  `src`; if `src` ends in `.mpd`, initializes `dashjs.MediaPlayer` against the element in a
  `useEffect`, tearing down on unmount/src change; otherwise renders a plain `<video>` (keeps it
  resilient if a future asset isn't DASH).
- Swap the three raw `<video>` usages — `TrailerModal.tsx`, `SeasonTabs.tsx` (inline player),
  `ShortsFeed.tsx` — for `<DashVideo>`. No other markup/styling changes.

### 6. Zustand store (`stores/library-store.ts`)

- State: `shows`, `podcasts`, `creatorContent`, `heroSlides`, per-show `seasons`/`episodes` cache,
  `status: "idle"|"loading"|"ready"|"error"`, `error`.
- `loadHome()`: parallel-fetches local `/api/shows`, `/api/podcasts`, `/api/creator-content`,
  `/api/content/featured-slots`; maps each via `lib/mappers.ts`; joins featured-slots against the
  fetched shows for the cover-image fallback; in-flight dedupe guard so repeated mounts don't
  refetch.
- `loadShowDetail(id)`: fetches `/api/shows/{id}` (show + nested seasons), caches per-id.
- `loadSeasonEpisodes(seasonId)`: fetches `/api/episodes?season={id}&status=PUBLISHED`, caches per
  season so switching tabs back and forth doesn't refetch.

### 7. Page rewiring (CSR via the store, per the user's explicit ask)

- `app/page.tsx` → `"use client"`, calls `loadHome()` in a `useEffect`, renders a navy-themed
  loading state and a plain error+retry state, otherwise the existing JSX unchanged except reading
  from the store instead of static imports.
- `app/show/[slug]/page.tsx` → renamed to **`app/show/[id]/page.tsx`** (the real backend has no
  `slug`, only a UUID `id`) — becomes a client component calling `loadShowDetail(id)` then
  `loadSeasonEpisodes()` for the active tab. All `href="/show/${s.slug}"` call sites (ShowCard
  usages in `app/page.tsx`, `app/show/[id]/page.tsx`'s "more like this" rail, `HeroCarousel`) move
  to `s.id`. `ShowCard`'s prop renamed `slug` → `id` for clarity (mechanical, ~4 call sites).
- `app/shorts/page.tsx` + `ShortsFeed.tsx` → store-driven: trigger `loadHome()` if
  `creatorContent` isn't loaded yet, clamp `start` once the array is known, render loading state
  first.
- Delete `lib/data.ts` — fully superseded by `lib/types.ts` + `lib/mappers.ts` +
  `stores/library-store.ts`.

## Verification

1. `npm install zustand dashjs`, then `npm run dev`.
2. `curl` each new local proxy route directly (`/api/shows`, `/api/content/featured-slots`, etc.)
   and confirm real titles/UUIDs come back through the BFF layer, not just the upstream API.
3. Screenshot home, a show detail page (using a real returned `id`), and `/shorts` (reusing the
   Playwright script pattern already used earlier in this session) — confirm real titles/posters
   render, hero pulls from featured-slots, no console errors.
4. Click into a show, switch season tabs, and press play on an episode/trailer/short — confirm
   `dashjs` actually plays the `.mpd` stream (this is the one part that can't be verified by a
   screenshot alone; check the video element advances / console for dash.js errors).
