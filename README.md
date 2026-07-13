# Vibe47 — Stream. Watch. Feel the Vibe.

A Netflix × YouTube–style redesign of vibe47.co.ke built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS**.

Design system: **black `#0A0A0A` · white `#FFFFFF` · red `#E8232A`** — completely flat, **zero gradients**. Hard-edged panels, thick red bars, and the Anton display face give it a bold broadcast-poster look.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

## What's inside

| Route | What it does |
|---|---|
| `/` | Sliding hero carousel (auto-advances every 6s, dots + arrows), stats ticker, Trending Shows rail, Cape Originals split banner, Hot Podcasts rail, Creator Clips rail, register band |
| `/show/[slug]` | Show detail — backdrop hero, poster, **season tabs**, **episode list with inline player**, **trailer modal**, "More like this" rail |
| `/shorts` | **TikTok/Reels-style vertical feed** — full-screen scroll-snap, autoplay via IntersectionObserver, tap to pause, like / mute / share rail, clip counter. `?start=N` deep-links to a specific clip (the home rail passes this automatically) |

## Where things live

```
app/            pages (home, show/[slug], shorts, 404)
components/     Navbar, HeroCarousel, Row (rails + cards), SeasonTabs,
                TrailerModal, ShortsRail, ShortsFeed, Footer
lib/data.ts     all content — shows, seasons, episodes, podcasts, shorts
public/posters/ flat placeholder artwork (SVG)
```

## Swapping in real content

1. **Data** — everything renders from `lib/data.ts`. Replace the mock arrays with fetches to your API/CDN (the types are already defined: `Show`, `Season`, `Episode`, `Podcast`, `Short`).
2. **Images** — drop real posters into `public/posters/` or point `poster`/`backdrop`/`cover` fields at your CDN. `next.config.mjs` already allows `cdn.diginacape.co.ke` and `cdn.capedigital.co.ke`.
3. **Video** — trailer/episode/short URLs currently use Google's public sample MP4s. Point `videoUrl` / `trailerUrl` / `audioUrl` at your streams (any MP4/HLS URL the `<video>` tag can play).

## Design tokens (tailwind.config.ts)

- `ink` #0A0A0A — page background
- `panel` #141414 — cards
- `line` #262626 — borders
- `vibe` #E8232A / `vibedark` #B3131A — brand red
- `mist` #9A9A9A — muted text
- Fonts: **Anton** (display) + **Archivo** (body), loaded from Google Fonts

Accessibility: keyboard-visible focus rings, `prefers-reduced-motion` respected, ARIA roles on carousel/tabs/feeds.
