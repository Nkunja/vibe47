// UI-facing shapes. These intentionally mirror the old lib/data.ts mock shapes so that
// components/Row.tsx, SeasonTabs.tsx, ShortsFeed.tsx, ShortsRail.tsx, HeroCarousel.tsx can
// keep consuming the same props — only lib/mappers.ts changes what populates them.

export type Episode = {
  id: string;
  number: number;
  title: string;
  synopsis: string;
  duration: string;
  thumb: string;
  mediaId: string;
  videoUrl: string;
};

export type Season = {
  id: string;
  number: number;
  year: number;
  episodeCount: number;
  episodes: Episode[];
};

export type Show = {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genre: string;
  rating: string;
  year: number;
  poster: string;
  backdrop: string;
  trailerId: string;
  trailerUrl: string;
  original: boolean;
  seasonCount: number;
  seasons: Season[];
};

export type Podcast = {
  id: string;
  title: string;
  host: string;
  category: string;
  cover: string;
  episodesCount: number;
  latestEpisode: string;
};

export type Short = {
  id: string;
  title: string;
  creator: string;
  views: string;
  likes: string;
  cover: string;
  mediaId: string;
  videoUrl: string;
  caption: string;
};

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
