import ShortsFeed from "@/components/ShortsFeed";
import { shorts } from "@/lib/data";

export const metadata = {
  title: "Shorts — Vibe47",
  description: "Fast content from Kenyan creators. Swipe through creator clips on Vibe47.",
};

export default async function ShortsPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string }>;
}) {
  const { start } = await searchParams;
  const startIndex = Math.max(
    0,
    Math.min(shorts.length - 1, Number.parseInt(start ?? "0", 10) || 0),
  );

  return (
    <main>
      <ShortsFeed items={shorts} start={startIndex} />
    </main>
  );
}
