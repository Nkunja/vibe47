# Backend API Endpoints

This document maps the local Next.js API routes (`app/api/**`) used by the frontend, the upstream
backend endpoints they proxy to, and the data shapes involved. It covers: shows, seasons, episodes,
podcasts, podcast episodes, creator content, the home page feed, and the featured/banner carousel.

## Architecture

This app is a **Next.js BFF (Backend-for-Frontend)**. The browser calls local route handlers under
`app/api/**`; those handlers proxy to a remote content/shared/recommend backend. Auth is an
**httpOnly session cookie** (not a bearer token) — see [`lib/auth/fetch-with-auth.ts`](../lib/auth/fetch-with-auth.ts),
which wraps `fetch` with `credentials: "include"` and handles 401 → refresh → retry.

Two client layers on the frontend:
- `fetchWithAuth()` — low-level wrapper (auth + refresh logic).
- `apiClient` (`lib/api/creator-hub-api.ts`, aliased `lib/api/client.ts`) — typed client used by
  creator-hub/admin UI, built on top of `fetchWithAuth()`.
- Public home-page components mostly call local `/api/...` routes directly with plain `fetch`
  (see `lib/home/home-feed-client.ts`, `stores/library-store.ts`), or fetch the content service
  directly from the server (`lib/content/server-data.ts`).

### Base URLs

```
DEFAULT_API_BASE_URL = "https://api.diginacape.co.ke"
getApiGatewayBaseUrl() = process.env.API_BASE_URL || DEFAULT_API_BASE_URL
```

| Service | Resolver | Path suffix | Effective base |
|---|---|---|---|
| Content (shows/seasons/episodes/podcasts/creator-content/featured-slots/categories) | `lib/content/content-service.ts` → `getContentServiceBaseUrl()` | `/content` (env `API_CONTENT_PATH`, legacy `CONTENT_SERVICE_BASE_URL`) | `https://api.diginacape.co.ke/content` |
| Shared (banners) | `lib/shared/constants.ts` → `getSharedServiceBase()` | `/shared/api/v1` | `https://api.diginacape.co.ke/shared/api/v1` |
| Recommend | `lib/recommend/constants.ts` → `getRecommendServiceBase()` | `/recommend/api/v1` (env `RECOMMEND_SERVICE_BASE_URL`) | `https://api.diginacape.co.ke/recommend/api/v1` |

All content-service calls hit upstream paths under `/api/v1/content/...`, e.g. the full upstream
URL for shows is `https://api.diginacape.co.ke/content/api/v1/content/shows`.

---

## 1. Shows

| Action | Local route | Upstream | Notes |
|---|---|---|---|
| List | `GET /api/shows` | `GET /api/v1/content/shows?<query>` | Forces `status=""` if unset; home/library callers pass `status=PUBLISHED` |
| Admin list | `GET /api/admin/shows` | same, no forced status filter | |
| Create | `POST /api/shows` | JSON or multipart (thumbnail + trailer upload) | |
| Detail | `GET /api/shows/[id]` | `GET /api/v1/content/shows/{id}` | Returns `{ show: ShowDetail }` |
| Update | `PUT /api/shows/[id]` | auth required | |
| Delete | `DELETE /api/shows/[id]` | auth required | |
| Workflow | `POST /api/shows/[id]/submit\|publish\|reject\|archive` | `POST /api/v1/content/shows/{id}/{action}` | |

List response: `{ shows: Show[], next, previous }`

**`Show`** (`lib/shows/types.ts`)
```ts
{
  id: string
  title: string
  description?: string
  thumbnail?: string
  thumbnail_id?: string
  trailer_id?: string
  show_type: "SERIES" | "MOVIE" | "DOCUMENTARY" | "SHORT" | "OTHER"
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "SCHEDULED"
  access_level: "FREE" | "PREMIUM" | "SUBSCRIPTION"
  category: string
  category_name: string | { id, name, slug, created_at }
  target_audience?: string
  target_audience_name?: string
  content_rating?: string
  content_rating_name?: string
  primary_language?: string
  tags?: string[] // UUIDs
  release_year: number
  is_cape_studios: boolean
  metadata?: Record<string, unknown>
  creator_id?: string
  creator?: { id, name, employee_number? }
  view_count: number
  like_count: number
  season_count: number
  created_at: string
}
```

**`ShowDetail`** (`lib/content/types.ts`) — subset used on detail views:
`id, title, show_type, status, access_level, category, category_name, release_year,
is_cape_studios?, view_count, like_count, season_count, thumbnail?, thumbnail_id?, creator?,
description?, created_at?`

---

## 2. Seasons

| Action | Local route | Upstream | Notes |
|---|---|---|---|
| List | `GET /api/seasons` | `GET /api/v1/content/seasons?<query>` | Passthrough query; frontend fetches unfiltered and filters client-side by `show` id |
| Create | `POST /api/seasons` | JSON or multipart (trailer upload) | |

List response: `{ seasons: Season[], next, previous }`

**`Season`** (`lib/content/types.ts`)
```ts
{
  id: string
  show: string
  number: number
  title: string
  description: string
  trailer_id: string
  trailer: string
  episode_count: number
  created_at: string
  updated_at: string
}
```

---

## 3. Episodes (show episodes)

| Action | Local route | Upstream | Notes |
|---|---|---|---|
| List | `GET /api/episodes` | `GET /api/v1/content/episodes?<query>` | Defaults `status=PUBLISHED` if unset |
| Create | `POST /api/episodes` | JSON or multipart (video + thumbnail) | |
| Detail | `GET /api/episodes/[id]` | `GET /api/v1/content/episodes/{id}` | Returns `{ episode }`, unwraps `{success, data}` |
| Workflow | `POST /api/episodes/[id]/publish` | only `publish` implemented — no submit/reject/archive routes | |

List response: `{ episodes: ContentEpisode[] }`

**`ContentEpisode`** (`lib/content/types.ts`)
```ts
{
  id: string
  season: string
  number: number
  title: string
  description: string
  media_id: string
  media: string
  media_type: string
  duration_seconds: number
  thumbnail_id: string
  thumbnail: string
  status: string
  access_level?: string
  view_count: number
  like_count: number
  published_at: string
  metadata?: Record<string, unknown>
  created_at: string
  updated_at: string
}
```

The watch-page loader (`lib/content/load-episode-watch.ts`) fetches episode detail + full
seasons list + full episodes list + show detail **directly against the content service**
(bypassing local `/api/...` routes).

---

## 4. Podcasts

| Action | Local route | Upstream | Notes |
|---|---|---|---|
| List | `GET /api/podcasts` | `GET /api/v1/content/podcasts?<query>` | Defaults `status=PUBLISHED` if unset |
| Admin list | `GET /api/admin/podcasts` | no forced status | |
| Create | `POST /api/podcasts` | JSON or multipart (thumbnail) | |
| Detail | `GET /api/podcasts/[id]` | `GET /api/v1/content/podcasts/{id}` | Returns `{ podcast: PodcastDetail }` |
| Update | `PUT /api/podcasts/[id]` | | |
| Delete | `DELETE /api/podcasts/[id]` | | |
| Workflow | `POST /api/podcasts/[id]/submit\|publish\|reject\|archive` | | |

List response: `{ podcasts: Podcast[], next, previous }`

**`Podcast`** (`lib/podcasts/types.ts`)
```ts
{
  id: string
  title: string
  thumbnail_id: string
  thumbnail?: string
  status: string
  access_level: string
  category: string
  category_name: string
  creator_id: string
  creator?: { id, name, employee_number? }
  view_count: number
  like_count: number
  episode_count: number
  created_at: string
}
```

**`PodcastDetail`** (`lib/content/types.ts`) — extends `Podcast` with:
`description: string, tags: string[], episodes: PodcastEpisode[], metadata?, updated_at?`

---

## 5. Podcast episodes

| Action | Local route | Upstream | Notes |
|---|---|---|---|
| List | `GET /api/podcast-episodes` | `GET /api/v1/content/podcast-episodes?<query>` | Defaults `status=PUBLISHED` if unset |
| Admin list | `GET /api/admin/podcast-episodes` | | |
| Create | `POST /api/podcast-episodes` | JSON (valid `podcast` UUID) or multipart (video/audio + thumbnail) | |

List response: `{ episodes: PodcastEpisode[], next, previous }`

No `/[id]` detail/update/delete/workflow routes exist for podcast episodes. The watch page
instead fetches the **podcast detail** endpoint (`GET /api/v1/content/podcasts/{podcastId}`,
via `fetchContentJson`, not through a local route) and reads the episode out of
`PodcastDetail.episodes[]` — see `lib/content/load-podcast-episode-watch.ts`. This deliberately
avoids `GET /podcast-episodes/:id` because it can be auth-gated and return 401.

**`PodcastEpisode`** (`lib/content/types.ts`)
```ts
{
  id: string
  podcast: string
  number: number
  title: string
  description: string
  media_id: string
  media: string
  media_type: string
  duration_seconds: number
  thumbnail_id: string
  thumbnail: string
  status: string
  view_count: number
  like_count: number
  published_at: string
  metadata?: Record<string, unknown>
  created_at: string
  updated_at: string
}
```

---

## 6. Creator content

| Action | Local route | Upstream | Notes |
|---|---|---|---|
| List (public) | `GET /api/creator-content` | `GET /api/v1/content/creator-content?<query>` | Defaults `status=PUBLISHED` if unset |
| Admin list | `GET /api/admin/creator-content` | no forced status | |
| Create | `POST /api/creator-content` | JSON or multipart (video + thumbnail) | |
| Detail | `GET /api/creator-content/[id]` | auth required (even for GET) | |
| Update | `PUT /api/creator-content/[id]` | | |
| Delete | `DELETE /api/creator-content/[id]` | | |
| Workflow | `POST /api/creator-content/[id]/submit\|publish\|reject\|archive` | | |

List response: `{ content: CreatorContent[], next, previous }`

**`CreatorContent`** (`lib/creator-content/types.ts`)
```ts
{
  id?: string
  title: string
  thumbnail_id: string
  thumbnail: string
  media_id: string
  media: string
  media_type: "VIDEO" | "AUDIO" | "IMAGE" | "DOCUMENT"
  status: string
  access_level: string
  category: string
  category_name: string
  series: string
  series_title: string
  series_order: number
  episode_id?: string
  creator_id: string
  view_count: number
  like_count: number
  duration_seconds: number
  published_at: string
  created_at: string
}
```

> **Related:** Reporter content (`app/api/reporter-content/**`) follows the identical pattern —
> list, admin list, `[id]` CRUD, submit/publish/reject/archive workflow — using `ReporterContent`
> from `lib/reporter-content/types.ts`.

---

## 7. Home page content (what loads on login)

There are two distinct "home" surfaces:

### A. `/` — `app/page.tsx` (main root route)

Server component. Calls `getHomeContentData()` (`lib/content/server-data.ts`), which does
**parallel server-side fetches directly against the content service** (bypassing local `/api/...`,
`Next revalidate: 60`):

- `GET /api/v1/content/shows?status=PUBLISHED`
- `GET /api/v1/content/seasons`
- `GET /api/v1/content/episodes`
- `GET /api/v1/content/podcasts?status=PUBLISHED`
- `GET /api/v1/content/creator-content?status=PUBLISHED`

Returns `{ shows, seasons, episodes, podcasts, creatorContent }`, plus a separate call to
`getHomeHeroFeaturedSlides()` for the hero carousel (see §8).

This data hydrates a client-side Zustand store (`stores/library-store.ts`) via
`<HomeLibraryHydrator>` (`components/home/HomeLibraryHydrator.tsx`) so client interactions
(filters, `FeaturedBanner`, `PodcastsAndCreators`, `CreatorClips`, `TrendingShows`) don't refetch.

If the store needs to (re)load client-side, `useLibraryStore.loadLibraryData()` fetches in parallel:

- `GET /api/shows?status=PUBLISHED` → `{ shows }`
- `GET /api/podcasts?status=PUBLISHED` → `{ podcasts }`
- `GET /api/creator-content?status=PUBLISHED` → `{ content }`
- `GET /api/episodes?status=PUBLISHED` → `{ episodes }`
- `GET /api/content/categories` → `{ categories }`

A near-duplicate helper, `lib/home/home-feed-client.ts` (`loadHomeFeedClient()`), does the same
5-way fetch (shows/seasons/episodes/podcasts/creator-content) via local `/api/...` routes with an
in-flight dedupe guard, used independently by some components.

`HomeFeedPayload` shape:
```ts
{
  shows: Show[]
  seasons: Season[]
  episodes: ContentEpisode[]
  podcasts: Podcast[]
  creatorContent: CreatorContent[]
}
```

### B. `/dashboard` — `ConsumerHomeExperience` (alt/newer consumer home)

`app/dashboard/page.tsx` → `components/dashboard/ConsumerHomeExperience.tsx`. Reads from the same
`useLibraryStore`, maps rows into `UnifiedContentItem` (`lib/content/unified-content-item.ts`:
`mapShowToItem`, `mapPodcastToItem`, `mapCreatorToItem`), and renders: Trending Now, New Releases,
Shows, Podcasts, Creator Clips, plus a "Continue watching" rail from
`fetchPersonalisedRecommendations()`. Its hero banner is built **client-side** from the top 5 items
by `view_count` — it does **not** use the featured-slots API.

### Related: personalised recommendations

- `GET /api/recommendations?context=home&limit=20` → upstream `GET {RECOMMEND_SERVICE_BASE}/recommendations?context=...&limit=...`
- `POST /api/recommendations/click`
- `POST /api/recommendations/events/views`
- `PATCH /api/recommendations/events/views/[eventId]/heartbeat`
- `PATCH /api/recommendations/events/views/[eventId]/end`

Client wrapper: `lib/api/recommendations-api.ts` → `fetchPersonalisedRecommendations()`.

---

## 8. Featured items / banner (home hero)

Two distinct backend surfaces, easy to conflate — only the first drives the home hero carousel.

### A. Featured Slots (content service) — the actual home hero carousel

| Action | Local route | Upstream |
|---|---|---|
| List | `GET /api/content/featured-slots?surface=HOME&is_active=true&page_size=20` | `GET /api/v1/content/featured-slots?<query>` |
| Create | `POST /api/content/featured-slots` | `POST /api/v1/content/featured-slots` |
| Detail/Update/Delete | `GET\|PUT\|DELETE /api/content/featured-slots/[id]` | |

- **Server-side** (`app/page.tsx`): `getHomeHeroFeaturedSlides()` (`lib/featured-slots/server-data.ts`)
  → `fetchContentJson("/api/v1/content/featured-slots?surface=HOME&is_active=true&page_size=20")`.
- **Client-side**: `fetchHomeHeroFeaturedSlidesClient()` (`lib/featured-slots/fetch-hero-slides-client.ts`)
  → `GET /api/content/featured-slots?surface=HOME&is_active=true&page_size=20` → `{ featured_slots: FeaturedSlot[] }`.
- Admin CRUD via `apiClient.listFeaturedSlots/getFeaturedSlot/createFeaturedSlot/updateFeaturedSlot/deleteFeaturedSlot`
  (`lib/api/creator-hub-api.ts`), used in `app/creator-hub/featured-slots/ui/FeaturedSlotsManager.tsx`.

Slots are converted to hero slides by `sortFeaturedSlots()` (filters by `start_at`/`end_at`
window, sorts by `position`) and `featuredSlotToHeroSlide()` (`lib/featured-slots/hero-slides.ts`),
resolving `content_ref` → link: `SHOW → /show/:id`, `PODCAST → /podcast/:id`,
`CREATOR_CONTENT` / `REPORTER_CONTENT → /explore`.

**`FeaturedSlot`** (`lib/featured-slots/types.ts`)
```ts
{
  id: string
  surface: "HOME" | "BROWSE"
  slot_type: "BILLBOARD" | "FEATURED_ROW"
  content_ref: "SHOW" | "PODCAST" | "CREATOR_CONTENT" | "REPORTER_CONTENT"
  content_id: string
  cover_image_id?: string
  cover_image?: string
  tagline?: string
  cta_label?: string
  position: number
  is_active: boolean
  start_at?: string
  end_at?: string
  created_at?: string
  updated_at?: string
}
```

**`HeroFeaturedSlide`** (resolved client type):
```ts
{ id: string, imageSrc: string, alt: string, tagline?: string, ctaLabel?: string, href?: string }
```

### B. "Banners" (shared service) — a separate, unrelated feature

- `GET /api/banners/active` → upstream `GET {SHARED_SERVICE_BASE}/banners/active`
  (`https://api.diginacape.co.ke/shared/api/v1/banners/active`) — `app/api/banners/active/route.ts`.
- Response passed through verbatim (inferred shape: `{ success, data: { banners: [...] } }`).
- ⚠️ No component in `components/**` or `lib/**` currently consumes this route — only unrelated
  UI (`CookieConsentBanner`, `SessionExpiredBanner`, the "Cape Originals" `FeaturedBanner`/`HeroBanner`)
  turned up in search. Worth confirming with the team whether this is dead/unused or meant to
  power something not yet wired up.

---

## File reference index

| Area | Files |
|---|---|
| Auth fetch wrapper | `lib/auth/fetch-with-auth.ts` |
| Service base URL resolvers | `lib/api/service-base.ts`, `lib/content/content-service.ts`, `lib/shared/constants.ts`, `lib/recommend/constants.ts` |
| Server proxy helper | `lib/api/content-service-server.ts` |
| Typed browser client | `lib/api/creator-hub-api.ts` (aliased `lib/api/client.ts`) |
| Shows routes | `app/api/shows/route.ts`, `app/api/shows/[id]/route.ts`, `app/api/shows/[id]/workflow.ts` (+ submit/publish/reject/archive), `app/api/admin/shows/route.ts` |
| Seasons routes | `app/api/seasons/route.ts` |
| Episodes routes | `app/api/episodes/route.ts`, `app/api/episodes/[id]/route.ts`, `app/api/episodes/[id]/workflow.ts`, `app/api/episodes/[id]/publish/route.ts`, `app/api/admin/episodes/route.ts` |
| Podcasts routes | `app/api/podcasts/route.ts`, `app/api/podcasts/[id]/route.ts` (+ workflow), `app/api/admin/podcasts/route.ts` |
| Podcast episodes | `app/api/podcast-episodes/route.ts`, `app/api/admin/podcast-episodes/route.ts` |
| Creator content | `app/api/creator-content/route.ts`, `[id]/route.ts` (+ workflow), `app/api/admin/creator-content/route.ts` |
| Reporter content | `app/api/reporter-content/**` (same pattern) |
| Featured slots | `app/api/content/featured-slots/route.ts`, `[id]/route.ts`, `lib/featured-slots/*` |
| Banners (shared) | `app/api/banners/active/route.ts` |
| Home page (server) | `app/page.tsx`, `lib/content/server-data.ts`, `lib/featured-slots/server-data.ts`, `components/home/HomeLibraryHydrator.tsx`, `components/home/HomeBrowseSurface.tsx`, `components/Hero.tsx` |
| Home page (alt/dashboard) | `app/dashboard/page.tsx`, `components/dashboard/ConsumerHomeExperience.tsx`, `stores/library-store.ts`, `lib/home/home-feed-client.ts`, `lib/content/unified-content-item.ts` |
| Recommendations | `app/api/recommendations/**`, `lib/api/recommendations-api.ts` |
| Watch-page loaders | `lib/content/load-episode-watch.ts`, `lib/content/load-podcast-episode-watch.ts`, `lib/content/load-show-page.ts`, `lib/content/load-seasons-page.ts` |
| Core types | `lib/shows/types.ts`, `lib/podcasts/types.ts`, `lib/content/types.ts`, `lib/creator-content/types.ts`, `lib/reporter-content/types.ts`, `lib/featured-slots/types.ts` |
