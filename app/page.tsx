import Link from "next/link";
import HeroCarousel from "@/components/HeroCarousel";
import ShortsRail from "@/components/ShortsRail";
import { Rail, SectionHeader, ShowCard, PodcastCard } from "@/components/Row";
import { heroSlides, podcasts, shorts, shows } from "@/lib/data";

export default function Home() {
  const originals = shows.filter((s) => s.original);

  return (
    <main>
      {/* 1 — Sliding featured hero */}
      <HeroCarousel slides={heroSlides} />

      {/* Ticker strip — flat red band */}
      <div className="border-y border-line bg-vibe">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white sm:px-8">
          <span>500+ shows &amp; clips</span>
          <span aria-hidden>▪</span>
          <span>1.2M+ viewers</span>
          <span aria-hidden>▪</span>
          <span>200+ podcasts</span>
          <span aria-hidden>▪</span>
          <span>#STORYNIYETU</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] space-y-20 px-4 py-16 sm:px-8">
        {/* 2 — Shows */}
        <section>
          <SectionHeader
            id="shows"
            kicker="Browse"
            title="Trending shows"
            href="/#shows"
            linkLabel="Explore all"
          />
          <Rail ariaLabel="Trending shows">
            {shows.map((s) => (
              <ShowCard
                key={s.id}
                slug={s.slug}
                title={s.title}
                poster={s.poster}
                genre={s.genre}
                rating={s.rating}
                original={s.original}
                episodes={s.seasons.reduce((n, se) => n + se.episodes.length, 0)}
              />
            ))}
          </Rail>
        </section>

        {/* 3 — Originals: black/white/red split banner */}
        <section>
          <SectionHeader kicker="Only on Vibe47" title="Cape Originals" />
          <div className="grid gap-4 md:grid-cols-3">
            {originals.slice(0, 3).map((s, i) => (
              <Link
                key={s.id}
                href={`/show/${s.slug}`}
                className={`group flex flex-col justify-between p-8 transition-transform hover:-translate-y-1 ${
                  i === 0
                    ? "bg-vibe text-white"
                    : i === 1
                      ? "bg-white text-ink"
                      : "border border-line bg-panel text-white"
                }`}
              >
                <div>
                  <p
                    className={`text-[11px] font-bold uppercase tracking-[0.25em] ${
                      i === 1 ? "text-vibe" : "text-white/70"
                    }`}
                  >
                    {s.genre} · {s.rating}
                  </p>
                  <h3 className="mt-3 font-display text-3xl uppercase leading-none tracking-wide">
                    {s.title}
                  </h3>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      i === 0 ? "text-white/85" : i === 1 ? "text-ink/70" : "text-mist"
                    }`}
                  >
                    {s.tagline}
                  </p>
                </div>
                <span
                  className={`mt-8 inline-flex w-fit items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider ${
                    i === 0
                      ? "bg-ink text-white"
                      : i === 1
                        ? "bg-vibe text-white"
                        : "bg-white text-ink"
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Watch now
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4 — Podcasts */}
        <section>
          <SectionHeader
            id="podcasts"
            kicker="Audio & video"
            title="Hot podcasts"
            href="/#podcasts"
          />
          <Rail ariaLabel="Hot podcasts">
            {podcasts.map((p) => (
              <PodcastCard key={p.id} {...p} />
            ))}
          </Rail>
        </section>

        {/* 5 — Creator clips / shorts */}
        <section>
          <SectionHeader
            id="clips"
            kicker="Fast content"
            title="Creator clips"
            href="/shorts"
            linkLabel="Open shorts"
          />
          <ShortsRail items={shorts} />
          <div className="mt-6 sm:hidden">
            <Link
              href="/shorts"
              className="block bg-vibe px-6 py-3 text-center text-sm font-bold uppercase tracking-wider text-white"
            >
              Open shorts feed
            </Link>
          </div>
        </section>

        {/* 6 — Register band */}
        <section className="border-4 border-vibe p-8 text-center sm:p-14">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-vibe">
            The future of African storytelling
          </p>
          <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-wide sm:text-6xl">
            More stories. More culture. <span className="text-vibe">More us.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Join 1.2M+ viewers streaming Kenya&apos;s best original shows, podcasts and creator
            clips — free to start, made at home.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="#"
              className="bg-vibe px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-vibedark"
            >
              Register free
            </Link>
            <Link
              href="#"
              className="border-2 border-white px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:border-vibe hover:text-vibe"
            >
              Watch TV live
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
