import type {
  ApiCreatorContent,
  ApiEpisode,
  ApiFeaturedSlot,
  ApiPodcast,
  ApiSeason,
  ApiShow,
  ApiShowDetail,
} from "./api/types";
import type { Episode, HeroSlide, Podcast, Season, Short, Show } from "./types";
import { compactNumber } from "./format";

function formatDuration(seconds: number): string {
  if (!seconds || seconds < 60) return `${seconds || 0} sec`;
  return `${Math.round(seconds / 60)} min`;
}

function showTypeName(showType: ApiShow["show_type"]): string {
  return typeof showType === "string" ? showType : showType?.name ?? "";
}

export function mapShow(show: ApiShow): Show {
  return {
    id: show.id,
    title: show.title,
    tagline: "",
    synopsis: show.description ?? "",
    genre: show.category_name || showTypeName(show.show_type),
    rating: show.content_rating ?? "",
    year: show.release_year,
    poster: show.thumbnail ?? "",
    backdrop: show.thumbnail ?? "",
    trailerId: show.trailer_id ?? "",
    trailerUrl: show.trailer ?? "",
    original: show.is_cape_studios,
    seasonCount: show.season_count,
    seasons: [],
  };
}

export function mapSeason(season: ApiSeason): Season {
  return {
    id: season.id,
    number: season.number,
    year: new Date(season.created_at).getFullYear(),
    episodeCount: season.episode_count,
    episodes: [],
  };
}

export function mapShowDetail(show: ApiShowDetail): Show {
  return {
    ...mapShow(show),
    seasons: (show.seasons ?? [])
      .slice()
      .sort((a, b) => a.number - b.number)
      .map(mapSeason),
  };
}

export function mapEpisode(episode: ApiEpisode): Episode {
  return {
    id: episode.id,
    number: episode.number,
    title: episode.title,
    synopsis: episode.description ?? "",
    duration: formatDuration(episode.duration_seconds),
    thumb: episode.thumbnail ?? "",
    mediaId: episode.media_id ?? "",
    videoUrl: episode.media ?? "",
  };
}

export function mapPodcast(podcast: ApiPodcast): Podcast {
  return {
    id: podcast.id,
    title: podcast.title,
    host: podcast.creator?.name ?? "",
    category: podcast.category_name,
    cover: podcast.thumbnail ?? "",
    episodesCount: podcast.episode_count,
    latestEpisode: "",
  };
}

export function mapCreatorContent(item: ApiCreatorContent): Short {
  return {
    id: item.id,
    title: item.title,
    creator: item.creator?.name ?? "",
    views: compactNumber(item.view_count),
    likes: compactNumber(item.like_count),
    cover: item.thumbnail ?? "",
    mediaId: item.media_id ?? "",
    videoUrl: item.media ?? "",
    caption: item.series_title ?? "",
  };
}

/**
 * Featured slots drive the home hero — they carry the tagline/CTA/cover image, but title,
 * genre/rating/year and synopsis are resolved from the linked show (when content_ref === SHOW
 * and it was present in the shows page we fetched). Slots with no resolvable image are dropped
 * by the caller.
 */
export function mapFeaturedSlotToHeroSlide(
  slot: ApiFeaturedSlot,
  showsById: Map<string, ApiShow>,
): HeroSlide | null {
  const show = slot.content_ref === "SHOW" ? showsById.get(slot.content_id) : undefined;
  const backdrop = slot.cover_image || show?.thumbnail || null;
  if (!backdrop) return null;

  return {
    id: slot.id,
    slug: slot.content_id,
    title: show?.title ?? slot.tagline ?? "Featured",
    tagline: slot.tagline ?? "",
    synopsis: show?.description ?? "",
    genre: show?.category_name ?? "",
    rating: show?.content_rating ?? "",
    year: show?.release_year ?? new Date().getFullYear(),
    backdrop,
    badge: show?.is_cape_studios ? "Cape Original" : slot.cta_label || "Featured",
  };
}
