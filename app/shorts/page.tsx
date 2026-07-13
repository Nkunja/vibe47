"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import ShortsFeed from "@/components/ShortsFeed";
import { useLibraryStore } from "@/stores/library-store";

function ShortsPageInner() {
  const searchParams = useSearchParams();
  const status = useLibraryStore((s) => s.status);
  const error = useLibraryStore((s) => s.error);
  const creatorContent = useLibraryStore((s) => s.creatorContent);
  const loadHome = useLibraryStore((s) => s.loadHome);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  if (status === "loading" || status === "idle") {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-ink">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-mist">Loading clips…</p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-ink px-4 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-vibe">
          Couldn&apos;t load clips
        </p>
        <p className="max-w-md text-sm text-mist">{error}</p>
        <button
          onClick={() => loadHome()}
          className="bg-vibe px-6 py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-vibedark"
        >
          Retry
        </button>
      </main>
    );
  }

  const startIndex = Math.max(
    0,
    Math.min(creatorContent.length - 1, Number.parseInt(searchParams.get("start") ?? "0", 10) || 0),
  );

  return (
    <main>
      <ShortsFeed items={creatorContent} start={startIndex} />
    </main>
  );
}

export default function ShortsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[100dvh] items-center justify-center bg-ink">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-mist">Loading clips…</p>
        </main>
      }
    >
      <ShortsPageInner />
    </Suspense>
  );
}
