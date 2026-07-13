"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Short } from "@/lib/types";
import DashVideo from "@/components/DashVideo";

export default function ShortsFeed({ items, start = 0 }: { items: Short[]; start?: number }) {
  const feedRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [muted, setMuted] = useState(true);
  const [active, setActive] = useState(start);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  // Jump to the requested clip on load
  useEffect(() => {
    const feed = feedRef.current;
    if (feed && start > 0) {
      feed.scrollTo({ top: start * feed.clientHeight, behavior: "instant" as ScrollBehavior });
    }
  }, [start]);

  // Play whichever slide is in view; pause the rest
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;
    const slides = Array.from(feed.querySelectorAll<HTMLElement>("[data-slide]"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number((entry.target as HTMLElement).dataset.slide);
          const video = videoRefs.current[idx];
          if (!video) return;
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            setActive(idx);
            video.play().catch(() => {});
          } else {
            video.pause();
            video.currentTime = 0;
          }
        });
      },
      { root: feed, threshold: [0.6] },
    );
    slides.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items.length]);

  const scrollToSlide = (i: number) => {
    const feed = feedRef.current;
    if (!feed) return;
    const clamped = Math.max(0, Math.min(items.length - 1, i));
    feed.scrollTo({ top: clamped * feed.clientHeight, behavior: "smooth" });
  };

  const togglePlay = (i: number) => {
    const v = videoRefs.current[i];
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="relative h-[100dvh] bg-ink">
      {/* Feed */}
      <div ref={feedRef} className="shorts-feed h-full overflow-y-auto">
        {items.map((s, i) => (
          <section
            key={s.id}
            data-slide={i}
            className="shorts-slide relative flex h-[100dvh] items-center justify-center"
            aria-label={`${s.title} by ${s.creator}`}
          >
            {/* Phone-shaped stage on desktop, full-bleed on mobile */}
            <div className="relative h-full w-full overflow-hidden bg-black sm:h-[92%] sm:w-auto sm:aspect-[9/16] sm:rounded-2xl sm:border-2 sm:border-line">
              <DashVideo
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                mediaId={s.mediaId}
                src={s.videoUrl}
                poster={s.cover}
                loop
                muted={muted}
                playsInline
                preload={Math.abs(i - active) <= 1 ? "auto" : "none"}
                onClick={() => togglePlay(i)}
                className="h-full w-full cursor-pointer object-cover"
              />

              {/* Caption plate — flat solid block */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-20">
                <div className="pointer-events-auto inline-block max-w-full bg-ink/85 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold">
                    <span className="flex h-7 w-7 items-center justify-center bg-vibe text-xs font-black">
                      {s.creator[0]}
                    </span>
                    <span className="truncate">{s.creator}</span>
                  </p>
                  {s.caption && (
                    <p className="mt-2 line-clamp-2 text-sm text-white/85">{s.caption}</p>
                  )}
                  <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-vibe">
                    {s.title} · {s.views} views
                  </p>
                </div>
              </div>

              {/* Action rail */}
              <div className="absolute bottom-6 right-3 flex flex-col items-center gap-5">
                <button
                  onClick={() => setLiked((p) => ({ ...p, [s.id]: !p[s.id] }))}
                  aria-pressed={!!liked[s.id]}
                  aria-label={`Like ${s.title}`}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center border-2 ${
                      liked[s.id]
                        ? "border-vibe bg-vibe"
                        : "border-white/40 bg-ink/70 hover:border-vibe"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden>
                      <path d="M12 21s-7.5-4.7-10-9.3C.6 8.4 2.6 5 6 5c2 0 3.4 1.1 4 2.2C10.6 6.1 12 5 14 5c3.4 0 5.4 3.4 4 6.7C19.5 16.3 12 21 12 21z" />
                    </svg>
                  </span>
                  <span className="text-xs font-bold">{liked[s.id] ? "Liked" : s.likes}</span>
                </button>
                <button aria-label="Comments" className="flex flex-col items-center gap-1">
                  <span className="flex h-12 w-12 items-center justify-center border-2 border-white/40 bg-ink/70 hover:border-vibe">
                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden>
                      <path d="M4 4h16v12H7l-3 3z" />
                    </svg>
                  </span>
                  <span className="text-xs font-bold">Chat</span>
                </button>
                <button aria-label="Share" className="flex flex-col items-center gap-1">
                  <span className="flex h-12 w-12 items-center justify-center border-2 border-white/40 bg-ink/70 hover:border-vibe">
                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden>
                      <path d="M14 9V5l7 7-7 7v-4.1C7 14.9 4 17 2 20c1-5 4-10 12-11z" />
                    </svg>
                  </span>
                  <span className="text-xs font-bold">Share</span>
                </button>
                <button
                  onClick={() => setMuted((m) => !m)}
                  aria-pressed={muted}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="flex h-12 w-12 items-center justify-center border-2 border-white/40 bg-ink/70 hover:border-vibe">
                    {muted ? (
                      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden>
                        <path d="M3 9v6h4l5 5V4L7 9H3zm14.6 3 2.7 2.7-1.4 1.4-2.7-2.7-2.7 2.7-1.4-1.4 2.7-2.7-2.7-2.7 1.4-1.4 2.7 2.7 2.7-2.7 1.4 1.4z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden>
                        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z" />
                      </svg>
                    )}
                  </span>
                  <span className="text-xs font-bold">{muted ? "Muted" : "Sound"}</span>
                </button>
              </div>

              {/* Clip counter */}
              <div className="absolute left-3 top-20 bg-ink/85 px-2.5 py-1 text-xs font-bold uppercase tracking-widest sm:top-4">
                <span className="text-vibe">{i + 1}</span> / {items.length}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Desktop up/down controls */}
      <div className="fixed right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
        <button
          onClick={() => scrollToSlide(active - 1)}
          aria-label="Previous clip"
          className="flex h-12 w-12 items-center justify-center border border-line bg-panel hover:border-vibe hover:text-vibe"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
            <path d="m7.4 15.4 1.4 1.4 3.2-3.2 3.2 3.2 1.4-1.4L12 10.8z" />
          </svg>
        </button>
        <button
          onClick={() => scrollToSlide(active + 1)}
          aria-label="Next clip"
          className="flex h-12 w-12 items-center justify-center border border-line bg-panel hover:border-vibe hover:text-vibe"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
            <path d="m16.6 8.6-1.4-1.4-3.2 3.2-3.2-3.2-1.4 1.4L12 13.2z" />
          </svg>
        </button>
      </div>

      {/* Exit */}
      <Link
        href="/"
        className="fixed left-4 top-20 z-10 flex items-center gap-2 border border-line bg-ink px-3 py-2 text-xs font-bold uppercase tracking-widest hover:border-vibe hover:text-vibe"
      >
        ← Exit shorts
      </Link>
    </div>
  );
}
