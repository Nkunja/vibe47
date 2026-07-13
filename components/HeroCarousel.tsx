"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type HeroSlide = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  synopsis: string;
  genre: string;
  rating: string;
  year: number;
  backdrop: string;
  badge: string;
};

const INTERVAL = 6000;

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback(
    (i: number) => setIndex((i + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    timer.current = setInterval(() => go(index + 1), INTERVAL);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [index, go]);

  const slide = slides[index];

  return (
    <section
      className="relative h-[86vh] min-h-[560px] w-full overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Featured on Vibe47"
    >
      {/* Slides */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === index ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-hidden={i !== index}
        >
          <Image
            src={s.backdrop}
            alt=""
            fill
            priority={i === 0}
            className="object-cover"
            sizes="100vw"
          />
          {/* Flat scrim — a single solid translucent layer, no gradient */}
          <div className="absolute inset-0 bg-ink/55" />
        </div>
      ))}

      {/* Caption plate: hard-edged solid panel, the signature "broadcast card" */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-8">
          <div className="max-w-xl border-l-8 border-vibe bg-ink p-6 sm:p-8">
            <p className="mb-3 inline-block bg-vibe px-2 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              {slide.badge}
            </p>
            <h1 className="font-display text-4xl uppercase leading-[0.95] tracking-wide sm:text-6xl">
              {slide.title}
            </h1>
            <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-vibe">
              {slide.tagline}
            </p>
            <p className="mt-3 hidden text-sm leading-relaxed text-white/75 sm:block">
              {slide.synopsis}
            </p>
            <div className="mt-4 flex items-center gap-3 text-xs font-semibold text-white/60">
              {slide.rating && (
                <span className="border border-line px-1.5 py-0.5">{slide.rating}</span>
              )}
              {slide.genre && <span>{slide.genre}</span>}
              <span aria-hidden>•</span>
              <span>{slide.year}</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/show/${slide.slug}`}
                className="flex items-center gap-2 bg-white px-6 py-3 text-sm font-bold text-ink hover:bg-white/85"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-ink" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
                Watch now
              </Link>
              <Link
                href={`/show/${slide.slug}`}
                className="border-2 border-white px-6 py-3 text-sm font-bold text-white hover:border-vibe hover:text-vibe"
              >
                More info
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-6 left-0 right-0">
        <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 sm:px-8">
          <div className="flex gap-2" role="tablist" aria-label="Featured slides">
            {slides.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide: ${s.title}`}
                onClick={() => go(i)}
                className={`h-1.5 transition-all ${
                  i === index ? "w-10 bg-vibe" : "w-5 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center border border-white/30 bg-ink/60 hover:border-vibe hover:text-vibe"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
                <path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z" />
              </svg>
            </button>
            <button
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center border border-white/30 bg-ink/60 hover:border-vibe hover:text-vibe"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
                <path d="m8.6 16.6 1.4 1.4 6-6-6-6-1.4 1.4 4.6 4.6z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
