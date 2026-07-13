"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/#shows", label: "Shows" },
  { href: "/#podcasts", label: "Podcasts" },
  { href: "/shorts", label: "Shorts" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Shorts viewer is fullscreen — keep the bar solid there.
  const solid = scrolled || pathname.startsWith("/shorts");

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
        solid ? "bg-ink border-line" : "bg-transparent border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-4 sm:px-8">
        {/* Wordmark — crop the lockup to icon+name row, hide the baked-in tagline */}
        <Link
          href="/"
          className="relative h-9 w-[130px] flex-shrink-0 overflow-hidden sm:h-10 sm:w-[144px]"
          aria-label="Vibe47 home"
        >
          <Image
            src="/brand/vibe47-logo-dark-bg.png"
            alt="Vibe47"
            fill
            priority
            className="object-cover object-top"
            sizes="144px"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="ml-4 hidden items-center gap-6 text-sm font-medium text-white/80 md:flex">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className="hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden items-center gap-2 border border-line bg-panel px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/80 sm:flex">
            <span className="h-2 w-2 animate-pulse bg-vibe" aria-hidden />
            Live
          </span>
          <Link
            href="/#shows"
            className="hidden bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-white/85 sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/#shows"
            className="bg-vibe px-4 py-2 text-sm font-bold text-white hover:bg-vibedark"
          >
            Register
          </Link>
          {/* Mobile menu button */}
          <button
            className="flex h-10 w-10 items-center justify-center border border-line md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-white" fill="none" strokeWidth="2">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-ink px-4 py-4 md:hidden">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-line py-3 text-base font-medium text-white/90 last:border-0"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
