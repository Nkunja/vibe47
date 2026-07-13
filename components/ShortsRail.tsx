import Image from "next/image";
import Link from "next/link";
import type { Short } from "@/lib/types";

export default function ShortsRail({ items }: { items: Short[] }) {
  return (
    <div className="rail flex gap-4 overflow-x-auto pb-2" role="list" aria-label="Creator clips">
      {items.map((s, i) => (
        <Link
          key={s.id}
          href={`/shorts?start=${i}`}
          role="listitem"
          className="group relative aspect-[9/16] w-[40vw] flex-shrink-0 overflow-hidden rounded-2xl bg-panel shadow-lg shadow-black/30 transition-transform hover:-translate-y-1 sm:w-[180px]"
        >
          <Image
            src={s.cover}
            alt={s.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 40vw, 180px"
          />
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white backdrop-blur-sm">
            <svg viewBox="0 0 24 24" className="h-3 w-3 fill-vibe" aria-hidden>
              <path d="M17.77 10.32 9.9 5.87a2 2 0 0 0-3 1.73v8.8a2 2 0 0 0 3 1.73l7.87-4.45a1.85 1.85 0 0 0 0-3.36z" />
            </svg>
            Clip
          </span>
          <span className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-ink/85 p-3">
            <span className="block truncate text-sm font-bold text-white">{s.title}</span>
            <span className="mt-0.5 block truncate text-xs text-mist">
              {s.creator} · {s.views} views
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
