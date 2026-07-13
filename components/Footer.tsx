import Image from "next/image";
import Link from "next/link";

const columns = [
  {
    title: "Watch",
    links: ["Shows", "Movies", "Podcasts", "Creator clips", "Live TV"],
  },
  {
    title: "Vibe47",
    links: ["About us", "Creator fund", "Careers", "Advertise"],
  },
  {
    title: "Support",
    links: ["Help center", "Privacy", "Terms", "Cookies"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t-8 border-vibe bg-ink">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="relative h-10 w-[144px] overflow-hidden">
              <Image
                src="/brand/vibe47-logo-dark-bg.png"
                alt="Vibe47"
                fill
                className="object-cover object-top"
                sizes="144px"
              />
            </div>
            <p className="mt-3 text-sm font-bold uppercase tracking-[0.2em] text-white/70">
              Stream. Watch. <span className="text-vibe">Feel the vibe.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">
              Kenya&apos;s home for 100% original digital content. From podcasts to shows, we
              celebrate African creativity and storytelling. #STORYNIYETU
            </p>
            <div className="mt-6 flex gap-3">
              {["Facebook", "X", "YouTube", "Instagram", "TikTok"].map((s) => (
                <Link
                  key={s}
                  href="#"
                  aria-label={s}
                  className="flex h-10 w-10 items-center justify-center border border-line text-xs font-bold hover:border-vibe hover:text-vibe"
                >
                  {s[0]}
                </Link>
              ))}
            </div>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="mb-4 border-b-2 border-vibe pb-2 text-sm font-bold uppercase tracking-widest">
                {col.title}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <Link href="#" className="text-sm text-mist hover:text-white">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 text-xs text-mist sm:flex-row sm:items-center">
          <p>© 2026 Vibe47. Powered by Cape Media. All rights reserved.</p>
          <p className="font-bold uppercase tracking-widest">
            One audience. One platform. <span className="text-vibe">Endless vibes.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
