"use client";

import { use, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import SeasonTabs from "@/components/SeasonTabs";
import TrailerButton from "@/components/TrailerModal";
import { Rail, SectionHeader, ShowCard } from "@/components/Row";
import { RailSkeleton, ShowDetailSkeleton } from "@/components/Skeleton";
import { useLibraryStore } from "@/stores/library-store";

export default function ShowPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const detail = useLibraryStore((s) => s.showDetails[id]);
  const allShows = useLibraryStore((s) => s.shows);
  const showsStatus = useLibraryStore((s) => s.showsStatus);
  const loadShowDetail = useLibraryStore((s) => s.loadShowDetail);
  const loadHome = useLibraryStore((s) => s.loadHome);

  useEffect(() => {
    loadShowDetail(id);
    if (showsStatus === "idle") loadHome();
  }, [id, loadShowDetail, showsStatus, loadHome]);

  if (!detail || detail.status === "loading" || detail.status === "idle") {
    return <ShowDetailSkeleton />;
  }

  if (detail.status === "error" || !detail.show) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-vibe">Show not found</p>
        {detail.error && <p className="max-w-md text-sm text-mist">{detail.error}</p>}
        <Link
          href="/"
          className="inline-block border-b-2 border-vibe pb-1 text-sm font-bold uppercase tracking-wider hover:text-vibe"
        >
          ← Back to home
        </Link>
      </main>
    );
  }

  const show = detail.show;
  const totalEpisodes = show.seasons.reduce((n, s) => n + s.episodes.length, 0);
  const related = allShows.filter((s) => s.id !== show.id).slice(0, 6);

  return (
    <main>
      {/* Backdrop hero */}
      <section className="relative min-h-[70vh] w-full">
        <Image src={show.backdrop} alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-ink/60" />
        <div className="relative mx-auto flex min-h-[70vh] max-w-[1400px] items-end px-4 pb-12 pt-32 sm:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-end">
            <div className="relative hidden aspect-[2/3] w-56 flex-shrink-0 border-2 border-white/20 md:block">
              <Image src={show.poster} alt={`${show.title} poster`} fill className="object-cover" sizes="224px" />
            </div>
            <div className="max-w-2xl border-l-8 border-vibe bg-ink p-6 sm:p-8">
              {show.original && (
                <p className="mb-3 inline-block bg-vibe px-2 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                  Cape Original
                </p>
              )}
              <h1 className="font-display text-4xl uppercase leading-[0.95] tracking-wide sm:text-6xl">
                {show.title}
              </h1>
              {show.tagline && (
                <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-vibe">
                  {show.tagline}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-white/60">
                {show.rating && (
                  <span className="border border-line px-1.5 py-0.5">{show.rating}</span>
                )}
                {show.genre && <span>{show.genre}</span>}
                <span aria-hidden>•</span>
                <span>{show.year}</span>
                <span aria-hidden>•</span>
                <span>
                  {show.seasons.length} season{show.seasons.length === 1 ? "" : "s"}
                </span>
                <span aria-hidden>•</span>
                <span>{totalEpisodes} episodes</span>
              </div>
              {show.synopsis && (
                <p className="mt-4 text-sm leading-relaxed text-white/75">{show.synopsis}</p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#episodes"
                  className="flex items-center gap-2 bg-vibe px-6 py-3 text-sm font-bold text-white hover:bg-vibedark"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Play S1 E1
                </a>
                {show.trailerUrl && (
                  <TrailerButton
                    trailerId={show.trailerId}
                    trailerUrl={show.trailerUrl}
                    title={show.title}
                  />
                )}
                <button className="border-2 border-white px-4 py-3 text-sm font-bold text-white hover:border-vibe hover:text-vibe">
                  + My list
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] space-y-20 px-4 py-16 sm:px-8">
        {/* Episodes */}
        {show.seasons.length > 0 && (
          <section id="episodes" className="scroll-mt-24">
            <SectionHeader kicker="Watch" title="Seasons & episodes" />
            <SeasonTabs seasons={show.seasons} showTitle={show.title} />
          </section>
        )}

        {/* More like this */}
        {(showsStatus === "loading" || showsStatus === "idle") && (
          <section>
            <SectionHeader kicker="Keep watching" title="More like this" />
            <RailSkeleton card="show" count={3} />
          </section>
        )}
        {showsStatus === "ready" && related.length > 0 && (
          <section>
            <SectionHeader kicker="Keep watching" title="More like this" href="/#shows" />
            <Rail ariaLabel="More shows like this">
              {related.map((s) => (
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

        <div className="text-center">
          <Link
            href="/"
            className="inline-block border-b-2 border-vibe pb-1 text-sm font-bold uppercase tracking-wider hover:text-vibe"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
