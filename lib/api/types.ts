// Raw upstream shapes from the Cape Digital content service, confirmed against live responses.
// Nullable fields below are genuinely null in production data — mappers must handle them.

export type ApiCreator = {
  id: string;
  name: string;
  employee_number?: string;
};

export type ApiShowType = { id: string; name: string; slug: string; created_at: string };

export type ApiShow = {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  thumbnail_id?: string;
  trailer_id?: string;
  trailer?: string;
  show_type: ApiShowType | string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "SCHEDULED";
  access_level: "FREE" | "PREMIUM" | "SUBSCRIPTION";
  category: string;
  category_name: string;
  target_audience?: string | null;
  content_rating?: string | null;
  primary_language?: string;
  tags?: string[];
  release_year: number;
  is_cape_studios: boolean;
  creator_id?: string;
  creator?: ApiCreator;
  view_count: number;
  like_count: number;
  season_count: number;
  created_at: string;
};

export type ApiShowDetail = ApiShow & {
  seasons: ApiSeason[];
};

export type ApiSeason = {
  id: string;
  show: string;
  number: number;
  title: string;
  description: string;
  trailer_id?: string;
  trailer?: string;
  episode_count: number;
  created_at: string;
  updated_at: string;
};

export type ApiEpisode = {
  id: string;
  season: string;
  number: number;
  title: string;
  description: string;
  media_id: string;
  media: string;
  media_type: string;
  duration_seconds: number;
  thumbnail_id: string;
  thumbnail: string;
  status: string;
  access_level?: string;
  view_count: number;
  like_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ApiPodcast = {
  id: string;
  title: string;
  thumbnail_id: string;
  thumbnail?: string;
  status: string;
  access_level: string;
  category: string;
  category_name: string;
  creator_id: string;
  creator?: ApiCreator;
  view_count: number;
  like_count: number;
  episode_count: number;
  created_at: string;
};

export type ApiPodcastEpisode = {
  id: string;
  podcast: string;
  number: number;
  title: string;
  description: string;
  media_id: string;
  media: string;
  media_type: string;
  duration_seconds: number;
  thumbnail_id: string;
  thumbnail: string;
  status: string;
  view_count: number;
  like_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ApiPodcastDetail = ApiPodcast & {
  description: string;
  tags: string[];
  episodes: ApiPodcastEpisode[];
};

export type ApiCreatorContent = {
  id: string;
  title: string;
  thumbnail_id: string;
  thumbnail: string;
  media_id: string;
  media: string;
  media_type: "VIDEO" | "AUDIO" | "IMAGE" | "DOCUMENT";
  status: string;
  access_level: string;
  category: string;
  category_name: string;
  series?: string | null;
  series_title?: string | null;
  series_order?: number | null;
  creator_id: string;
  creator?: ApiCreator;
  view_count: number;
  like_count: number;
  duration_seconds: number;
  published_at: string | null;
  created_at: string;
};

export type ApiFeaturedSlot = {
  id: string;
  surface: "HOME" | "BROWSE";
  slot_type: "BILLBOARD" | "FEATURED_ROW";
  content_ref: "SHOW" | "PODCAST" | "CREATOR_CONTENT" | "REPORTER_CONTENT";
  content_id: string;
  cover_image_id?: string | null;
  cover_image?: string | null;
  tagline?: string;
  cta_label?: string;
  position: number;
  is_active: boolean;
  start_at?: string;
  end_at?: string;
};

export type ApiListResponse<T> = { results: T[]; next: string | null; previous: string | null };
export type ApiDetailEnvelope<T> = { success: boolean; message: string; data: T };
