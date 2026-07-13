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
  // Each home-page resource tracks its own status so a section can render the moment its own
  // data lands instead of the whole page waiting on the slowest fetch.
  heroStatus: Status;
  showsStatus: Status;
  podcastsStatus: Status;
  creatorContentStatus: Status;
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
  heroStatus: "idle",
  showsStatus: "idle",
  podcastsStatus: "idle",
  creatorContentStatus: "idle",
  error: undefined,
  shows: [],
  podcasts: [],
  creatorContent: [],
  heroSlides: [],
  showDetails: {},

  loadHome: async () => {
    const allReady =
      get().showsStatus === "ready" &&
      get().podcastsStatus === "ready" &&
      get().creatorContentStatus === "ready" &&
      get().heroStatus === "ready";
    if (allReady) return;
    if (homeInFlight) return homeInFlight;

    set({
      heroStatus: "loading",
      showsStatus: "loading",
      podcastsStatus: "loading",
      creatorContentStatus: "loading",
      error: undefined,
    });

    // Shows + featured-slots resolve together (hero slides join against the shows list for
    // their cover-image fallback); podcasts and creator-content are independent and reveal
    // their own rail the moment they land, without waiting on each other.
    const showsAndHero = (async () => {
      try {
        const [showsRes, slotsRes] = await Promise.all([
          getJson("/api/shows?status=PUBLISHED&page_size=24"),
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
          shows: apiShows.map(mapShow),
          showsStatus: "ready",
          heroSlides,
          heroStatus: "ready",
        });
      } catch (err) {
        set({
          showsStatus: "error",
          heroStatus: "error",
          error: err instanceof Error ? err.message : "Failed to load",
        });
      }
    })();

    const podcastsPromise = (async () => {
      try {
        const podcastsRes = await getJson("/api/podcasts?status=PUBLISHED&page_size=24");
        set({ podcasts: (podcastsRes.podcasts ?? []).map(mapPodcast), podcastsStatus: "ready" });
      } catch (err) {
        set({ podcastsStatus: "error", error: err instanceof Error ? err.message : "Failed to load" });
      }
    })();

    const creatorContentPromise = (async () => {
      try {
        const ccRes = await getJson("/api/creator-content?status=PUBLISHED&page_size=24");
        set({
          creatorContent: (ccRes.content ?? []).map(mapCreatorContent),
          creatorContentStatus: "ready",
        });
      } catch (err) {
        set({
          creatorContentStatus: "error",
          error: err instanceof Error ? err.message : "Failed to load",
        });
      }
    })();

    homeInFlight = Promise.all([showsAndHero, podcastsPromise, creatorContentPromise]).then(
      () => undefined,
    );
    try {
      await homeInFlight;
    } finally {
      homeInFlight = null;
    }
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
