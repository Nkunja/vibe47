import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 pt-16 text-center">
      <p className="bg-vibe px-3 py-1 text-xs font-bold uppercase tracking-[0.3em] text-white">
        404
      </p>
      <h1 className="font-display text-5xl uppercase tracking-wide">
        Nothing playing here
      </h1>
      <p className="max-w-md text-sm text-mist">
        The page you are looking for has left the building. Head back home and keep the vibe going.
      </p>
      <Link
        href="/"
        className="bg-vibe px-8 py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-vibedark"
      >
        Back to home
      </Link>
    </main>
  );
}
