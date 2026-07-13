"use client";

import Image from "next/image";
import { useState } from "react";
import type { Season, Episode } from "@/lib/types";
import DashVideo from "@/components/DashVideo";

export default function SeasonTabs({ seasons, showTitle }: { seasons: Season[]; showTitle: string }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<Episode | null>(null);
  const season = seasons[active];

  return (
    <section aria-label={`${showTitle} episodes`}>
      {/* Season selector */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Seasons">
        {seasons.map((s, i) => (
          <button
            key={s.number}
            role="tab"
            aria-selected={i === active}
            onClick={() => {
              setActive(i);
              setPlaying(null);
            }}
            className={`px-5 py-2.5 text-sm font-bold uppercase tracking-wider ${
              i === active
                ? "bg-vibe text-white"
                : "border border-line bg-panel text-white/70 hover:border-vibe hover:text-white"
            }`}
          >
            Season {s.number}
            <span className="ml-2 text-xs font-normal opacity-70">{s.year}</span>
          </button>
        ))}
      </div>

      {/* Inline player */}
      {playing && (
        <div className="mb-8 border-2 border-vibe bg-ink">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="truncate text-sm font-bold uppercase tracking-widest">
              <span className="mr-2 inline-block bg-vibe px-1.5 py-0.5 text-[10px]">
                Now playing
              </span>
              S{season.number} E{playing.number} — {playing.title}
            </p>
            <button
              onClick={() => setPlaying(null)}
              aria-label="Close player"
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center border border-line hover:border-vibe hover:text-vibe"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-current" fill="none" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <DashVideo
            key={playing.id}
            mediaId={playing.mediaId}
            src={playing.videoUrl}
            controls
            autoPlay
            playsInline
            className="aspect-video w-full bg-black"
          />
        </div>
      )}

      {/* Episode list */}
      <ol className="divide-y divide-line border border-line">
        {season.episodes.map((ep) => (
          <li key={ep.id}>
            <button
              onClick={() => setPlaying(ep)}
              className="group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-panel sm:gap-6"
            >
              <span className="w-8 flex-shrink-0 text-center font-display text-2xl text-white/40 group-hover:text-vibe">
                {ep.number}
              </span>
              <span className="relative aspect-video w-32 flex-shrink-0 overflow-hidden border border-line sm:w-44">
                <Image src={ep.thumb} alt="" fill className="object-cover" sizes="176px" />
                <span className="absolute inset-0 flex items-center justify-center bg-ink/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="flex h-10 w-10 items-center justify-center bg-vibe">
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden>
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-4">
                  <span className="truncate font-bold">{ep.title}</span>
                  <span className="flex-shrink-0 text-xs text-mist">{ep.duration}</span>
                </span>
                <span className="mt-1 hidden text-sm leading-relaxed text-white/60 sm:line-clamp-2 sm:block">
                  {ep.synopsis}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
