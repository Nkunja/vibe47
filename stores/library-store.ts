import { create } from "zustand";
import type { Episode, HeroSlide, Podcast, Short, Show } from "@/lib/types";
import type { ApiFeaturedSlot, ApiShow } from "@/lib/api/types";
import {
  mapCreatorContent,
  mapEpisode,
  mapFeaturedSlotToHeroSlide,
  mapPodcast,
  mapShow,
  mapShowDetail,
} from "@/lib/mappers";

type Status = "idle" | "loading" | "ready" | "error";

type ShowDetailState = {
  status: Status;
  error?: string;
  show?: Show;
};

type LibraryState = {
  status: Status;
  error?: string;
  shows: Show[];
  podcasts: Podcast[];
  creatorContent: Short[];
  heroSlides: HeroSlide[];
  showDetails: Record<string, ShowDetailState>;
  loadHome: () => Promise<void>;
  loadShowDetail: (id: string) => Promise<void>;
};

// Module-level in-flight guards so concurrent mounts (e.g. StrictMode double-effects) share
// one request instead of firing duplicates.
let homeInFlight: Promise<void> | null = null;
const showDetailInFlight: Record<string, Promise<void> | undefined> = {};

async function getJson(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${url} (${res.status})`);
  return res.json();
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  status: "idle",
  error: undefined,
  shows: [],
  podcasts: [],
  creatorContent: [],
  heroSlides: [],
  showDetails: {},

  loadHome: async () => {
    if (get().status === "ready") return;
    if (homeInFlight) return homeInFlight;

    set({ status: "loading", error: undefined });
    homeInFlight = (async () => {
      try {
        const [showsRes, podcastsRes, ccRes, slotsRes] = await Promise.all([
          getJson("/api/shows?status=PUBLISHED&page_size=24"),
          getJson("/api/podcasts?status=PUBLISHED&page_size=24"),
          getJson("/api/creator-content?status=PUBLISHED&page_size=24"),
          getJson("/api/content/featured-slots?surface=HOME&is_active=true&page_size=20"),
        ]);

        const apiShows: ApiShow[] = showsRes.shows ?? [];
        const showsById = new Map(apiShows.map((s) => [s.id, s]));

        const heroSlides: HeroSlide[] = (slotsRes.featured_slots ?? [])
          .slice()
          .sort((a: ApiFeaturedSlot, b: ApiFeaturedSlot) => a.position - b.position)
          .map((slot: ApiFeaturedSlot) => mapFeaturedSlotToHeroSlide(slot, showsById))
          .filter((s: HeroSlide | null): s is HeroSlide => s !== null);

        set({
          status: "ready",
          shows: apiShows.map(mapShow),
          podcasts: (podcastsRes.podcasts ?? []).map(mapPodcast),
          creatorContent: (ccRes.content ?? []).map(mapCreatorContent),
          heroSlides,
        });
      } catch (err) {
        set({ status: "error", error: err instanceof Error ? err.message : "Failed to load" });
      } finally {
        homeInFlight = null;
      }
    })();
    return homeInFlight;
  },

  loadShowDetail: async (id: string) => {
    const existing = get().showDetails[id];
    if (existing?.status === "ready") return;
    if (showDetailInFlight[id]) return showDetailInFlight[id];

    set((state) => ({ showDetails: { ...state.showDetails, [id]: { status: "loading" } } }));
    showDetailInFlight[id] = (async () => {
      try {
        const data = await getJson(`/api/shows/${id}`);
        const show = mapShowDetail(data.show);

        // Show detail nests seasons but not episodes — fetch each season's episodes in
        // parallel (server-side filtered) so the stored Show already has fully populated
        // seasons/episodes, matching the shape components/SeasonTabs.tsx expects.
        const episodesBySeasonIndex = await Promise.all(
          show.seasons.map((season) =>
            getJson(`/api/episodes?season=${season.id}&status=PUBLISHED&page_size=50`)
              .then((d) =>
                (d.episodes ?? [])
                  .map(mapEpisode)
                  .sort((a: Episode, b: Episode) => a.number - b.number),
              )
              .catch(() => [] as Episode[]),
          ),
        );
        show.seasons = show.seasons.map((season, i) => ({
          ...season,
          episodes: episodesBySeasonIndex[i],
        }));

        set((state) => ({
          showDetails: { ...state.showDetails, [id]: { status: "ready", show } },
        }));
      } catch (err) {
        set((state) => ({
          showDetails: {
            ...state.showDetails,
            [id]: { status: "error", error: err instanceof Error ? err.message : "Failed to load" },
          },
        }));
      } finally {
        showDetailInFlight[id] = undefined;
      }
    })();
    return showDetailInFlight[id];
  },
}));
