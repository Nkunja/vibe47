"use client";

import { useEffect, useRef, useState } from "react";
import DashVideo from "@/components/DashVideo";

export default function TrailerButton({
  trailerId,
  trailerUrl,
  title,
  variant = "outline",
  label = "Watch trailer",
}: {
  trailerId?: string;
  trailerUrl: string;
  title: string;
  variant?: "outline" | "solid";
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={
          variant === "solid"
            ? "flex items-center gap-2 bg-white px-6 py-3 text-sm font-bold text-ink hover:bg-white/85"
            : "flex items-center gap-2 border-2 border-white px-6 py-3 text-sm font-bold text-white hover:border-vibe hover:text-vibe"
        }
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
          <path d="M8 5v14l11-7z" />
        </svg>
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} trailer`}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="w-full max-w-4xl border-2 border-line bg-ink">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-sm font-bold uppercase tracking-widest">
                <span className="mr-2 inline-block bg-vibe px-1.5 py-0.5 text-[10px]">Trailer</span>
                {title}
              </p>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close trailer"
                className="flex h-9 w-9 items-center justify-center border border-line hover:border-vibe hover:text-vibe"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-current" fill="none" strokeWidth="2">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <DashVideo
              ref={videoRef}
              mediaId={trailerId}
              src={trailerUrl}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full bg-black"
            />
          </div>
        </div>
      )}
    </>
  );
}
