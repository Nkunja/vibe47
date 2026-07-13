"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

export function SectionHeader({
  kicker,
  title,
  href,
  linkLabel = "View all",
  id,
}: {
  kicker: string;
  title: string;
  href?: string;
  linkLabel?: string;
  id?: string;
}) {
  return (
    <div id={id} className="mb-6 flex items-end justify-between scroll-mt-24">
      <div>
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.25em] text-vibe">
          {kicker}
        </p>
        <h2 className="font-display text-3xl uppercase tracking-wide sm:text-4xl">
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className="hidden border-b-2 border-vibe pb-1 text-sm font-bold uppercase tracking-wider text-white hover:text-vibe sm:block"
        >
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export function Rail({ children, ariaLabel }: { children: React.ReactNode; ariaLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="group/rail relative">
      <div
        ref={ref}
        className="rail flex gap-4 overflow-x-auto pb-2"
        role="list"
        aria-label={ariaLabel}
      >
        {children}
      </div>
      <button
        onClick={() => scrollBy(-1)}
        aria-label="Scroll left"
        className="absolute -left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink shadow-lg shadow-black/30 text-white hover:border-vibe hover:text-vibe md:flex"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
          <path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z" />
        </svg>
      </button>
      <button
        onClick={() => scrollBy(1)}
        aria-label="Scroll right"
        className="absolute -right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink shadow-lg shadow-black/30 text-white hover:border-vibe hover:text-vibe md:flex"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
          <path d="m8.6 16.6 1.4 1.4 6-6-6-6-1.4 1.4 4.6 4.6z" />
        </svg>
      </button>
    </div>
  );
}

export function ShowCard({
  id,
  title,
  poster,
  genre,
  rating,
  original,
  seasonCount,
}: {
  id: string;
  title: string;
  poster: string;
  genre: string;
  rating: string;
  original: boolean;
  seasonCount: number;
}) {
  const meta = [genre, rating, `${seasonCount} season${seasonCount === 1 ? "" : "s"}`].filter(
    Boolean,
  );
  return (
    <Link
      href={`/show/${id}`}
      role="listitem"
      className="group w-[70vw] flex-shrink-0 sm:w-[280px]"
    >
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-panel shadow-lg shadow-black/30">
        <Image
          src={poster}
          alt={`${title} poster`}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 70vw, 280px"
        />
        <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white backdrop-blur-sm">
          Show
        </span>
        {original && (
          <span className="absolute right-3 top-3 rounded-full bg-vibe px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
            Original
          </span>
        )}
        {/* Hover play plate */}
        <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center gap-2 rounded-b-2xl bg-vibe px-3 py-2 text-xs font-bold uppercase tracking-wider text-white transition-transform duration-200 group-hover:translate-y-0">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-white" aria-hidden>
            <path d="M8 5v14l11-7z" />
          </svg>
          Watch now
        </span>
      </div>
      <div className="px-1 pt-3">
        <h3 className="truncate text-sm font-bold">{title}</h3>
        {meta.length > 0 && <p className="mt-1 text-xs text-mist">{meta.join(" · ")}</p>}
      </div>
    </Link>
  );
}

export function PodcastCard({
  title,
  host,
  category,
  cover,
  episodesCount,
  latestEpisode,
}: {
  title: string;
  host: string;
  category: string;
  cover: string;
  episodesCount: number;
  latestEpisode: string;
}) {
  return (
    <article
      role="listitem"
      className="group w-[70vw] flex-shrink-0 rounded-2xl bg-panel shadow-lg shadow-black/30 transition-colors hover:bg-panel/80 sm:w-[320px]"
    >
      <div className="flex gap-4 p-4">
        <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl">
          <Image src={cover} alt={`${title} cover`} fill className="object-cover" sizes="96px" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-vibe">{category}</p>
          <h3 className="mt-1 truncate font-bold">{title}</h3>
          {host && <p className="truncate text-xs text-mist">with {host}</p>}
          <p className="mt-2 text-xs text-white/60">
            {episodesCount} episode{episodesCount === 1 ? "" : "s"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-line/60 px-4 py-3">
        <button
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-vibe hover:bg-vibedark"
          aria-label={`Play latest episode of ${title}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden>
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
        {latestEpisode && <p className="truncate text-xs text-white/70">{latestEpisode}</p>}
      </div>
    </article>
  );
}
