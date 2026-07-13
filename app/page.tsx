"use client";

import { useEffect } from "react";
import Link from "next/link";
import HeroCarousel from "@/components/HeroCarousel";
import ShortsRail from "@/components/ShortsRail";
import { Rail, SectionHeader, ShowCard, PodcastCard } from "@/components/Row";
import { HeroSkeleton, RailSkeleton } from "@/components/Skeleton";
import { useLibraryStore } from "@/stores/library-store";

function SectionError({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-panel/60 px-6 py-8 text-sm text-mist">
      <span>Couldn&apos;t load this section{message ? `: ${message}` : "."}</span>
      <button
        onClick={onRetry}
        className="flex-shrink-0 rounded-full bg-vibe px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-vibedark"
      >
        Retry
      </button>
    </div>
  );
}

export default function Home() {
  const heroStatus = useLibraryStore((s) => s.heroStatus);
  const showsStatus = useLibraryStore((s) => s.showsStatus);
  const podcastsStatus = useLibraryStore((s) => s.podcastsStatus);
  const creatorContentStatus = useLibraryStore((s) => s.creatorContentStatus);
  const error = useLibraryStore((s) => s.error);
  const shows = useLibraryStore((s) => s.shows);
  const podcasts = useLibraryStore((s) => s.podcasts);
  const creatorContent = useLibraryStore((s) => s.creatorContent);
  const heroSlides = useLibraryStore((s) => s.heroSlides);
  const loadHome = useLibraryStore((s) => s.loadHome);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  const originals = shows.filter((s) => s.original);

  return (
    <main>
      {/* 1 — Sliding featured hero, driven by the Featured Slots endpoint */}
      {(heroStatus === "loading" || heroStatus === "idle") && <HeroSkeleton />}
      {heroStatus === "ready" && heroSlides.length > 0 && <HeroCarousel slides={heroSlides} />}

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
          {(showsStatus === "loading" || showsStatus === "idle") && <RailSkeleton card="show" />}
          {showsStatus === "error" && <SectionError message={error} onRetry={loadHome} />}
          {showsStatus === "ready" && (
            <Rail ariaLabel="Trending shows">
              {shows.map((s) => (
                <ShowCard
                  key={s.id}
                  id={s.id}
                  title={s.title}
                  poster={s.poster}
                  genre={s.genre}
                  rating={s.rating}
                  original={s.original}
                  seasonCount={s.seasonCount}
                />
              ))}
            </Rail>
          )}
        </section>

        {/* 3 — Originals */}
        {showsStatus === "ready" && originals.length > 0 && (
          <section>
            <SectionHeader kicker="Only on Vibe47" title="Cape Originals" />
            <Rail ariaLabel="Cape Originals">
              {originals.map((s) => (
                <ShowCard
                  key={s.id}
                  id={s.id}
                  title={s.title}
                  poster={s.poster}
                  genre={s.genre}
                  rating={s.rating}
                  original={s.original}
                  seasonCount={s.seasonCount}
                />
              ))}
            </Rail>
          </section>
        )}

        {/* 4 — Podcasts */}
        <section>
          <SectionHeader
            id="podcasts"
            kicker="Audio & video"
            title="Hot podcasts"
            href="/#podcasts"
          />
          {(podcastsStatus === "loading" || podcastsStatus === "idle") && (
            <RailSkeleton card="podcast" count={4} />
          )}
          {podcastsStatus === "error" && <SectionError message={error} onRetry={loadHome} />}
          {podcastsStatus === "ready" && (
            <Rail ariaLabel="Hot podcasts">
              {podcasts.map((p) => (
                <PodcastCard key={p.id} {...p} />
              ))}
            </Rail>
          )}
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
          {(creatorContentStatus === "loading" || creatorContentStatus === "idle") && (
            <RailSkeleton card="short" count={6} />
          )}
          {creatorContentStatus === "error" && <SectionError message={error} onRetry={loadHome} />}
          {creatorContentStatus === "ready" && (
            <>
              <ShortsRail items={creatorContent} />
              <div className="mt-6 sm:hidden">
                <Link
                  href="/shorts"
                  className="block bg-vibe px-6 py-3 text-center text-sm font-bold uppercase tracking-wider text-white"
                >
                  Open shorts feed
                </Link>
              </div>
            </>
          )}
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
            Join the movement streaming Kenya&apos;s best original shows, podcasts and creator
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
