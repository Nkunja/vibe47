export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-panel ${className}`} />;
}

export function ShowCardSkeleton() {
  return (
    <div className="w-[70vw] flex-shrink-0 sm:w-[280px]">
      <Skeleton className="aspect-video w-full rounded-2xl" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  );
}

export function PodcastCardSkeleton() {
  return (
    <div className="w-[70vw] flex-shrink-0 rounded-2xl bg-panel/60 sm:w-[320px]">
      <div className="flex gap-4 p-4">
        <Skeleton className="h-24 w-24 flex-shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="mt-2 h-4 w-4/5" />
          <Skeleton className="mt-2 h-3 w-2/5" />
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-line/60 px-4 py-3">
        <Skeleton className="h-9 w-9 flex-shrink-0 rounded-full" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function ShortCardSkeleton() {
  return <Skeleton className="aspect-[9/16] w-[40vw] flex-shrink-0 rounded-2xl sm:w-[180px]" />;
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[86vh] min-h-[560px] w-full overflow-hidden bg-panel/60">
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-8">
          <div className="max-w-xl border-l-8 border-line bg-ink p-6 sm:p-8">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="mt-4 h-10 w-4/5" />
            <Skeleton className="mt-3 h-4 w-2/5" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-1 h-4 w-3/4" />
            <div className="mt-6 flex gap-3">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-32" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShowDetailSkeleton() {
  return (
    <main>
      <section className="relative min-h-[70vh] w-full overflow-hidden bg-panel/60">
        <div className="relative mx-auto flex min-h-[70vh] max-w-[1400px] items-end px-4 pb-12 pt-32 sm:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-end">
            <Skeleton className="hidden aspect-[2/3] w-56 flex-shrink-0 md:block" />
            <div className="max-w-2xl border-l-8 border-line bg-ink p-6 sm:p-8">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="mt-3 h-4 w-1/3" />
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-1 h-4 w-4/5" />
              <div className="mt-6 flex gap-3">
                <Skeleton className="h-12 w-36" />
                <Skeleton className="h-12 w-36" />
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-8 w-64" />
        <RailSkeleton card="show" count={3} />
      </div>
    </main>
  );
}

export function ShortsFeedSkeleton() {
  return (
    <div className="relative flex h-[100dvh] items-center justify-center bg-ink">
      <div className="relative h-full w-full overflow-hidden bg-panel/60 sm:h-[92%] sm:w-auto sm:aspect-[9/16] sm:rounded-2xl">
        <div className="absolute inset-x-0 bottom-0 p-4 pr-20">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-1 h-4 w-1/2" />
        </div>
        <div className="absolute bottom-6 right-3 flex flex-col items-center gap-5">
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-12 w-12 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function RailSkeleton({
  count = 6,
  card = "show",
}: {
  count?: number;
  card?: "show" | "podcast" | "short";
}) {
  const Card = card === "podcast" ? PodcastCardSkeleton : card === "short" ? ShortCardSkeleton : ShowCardSkeleton;
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} />
      ))}
    </div>
  );
}
