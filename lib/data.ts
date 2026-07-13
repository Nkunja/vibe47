export type Episode = {
  id: string;
  number: number;
  title: string;
  synopsis: string;
  duration: string;
  thumb: string;
  videoUrl: string;
};

export type Season = {
  number: number;
  year: number;
  episodes: Episode[];
};

export type Show = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  synopsis: string;
  genre: string;
  rating: string;
  year: number;
  poster: string; // portrait 2:3
  backdrop: string; // landscape 16:9
  trailerUrl: string;
  original: boolean;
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
  audioUrl: string;
};

export type Short = {
  id: string;
  title: string;
  creator: string;
  handle: string;
  views: string;
  likes: string;
  cover: string; // 9:16
  videoUrl: string;
  caption: string;
};

// Royalty-free sample videos (Google test bucket) — swap for real CDN URLs.
const V = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample";

const mkEpisodes = (
  showSlug: string,
  season: number,
  titles: string[],
): Episode[] =>
  titles.map((title, i) => ({
    id: `${showSlug}-s${season}-e${i + 1}`,
    number: i + 1,
    title,
    synopsis:
      "An original Vibe47 episode. Stories from the streets, homes and hustles of Kenya — told our way. #STORYNIYETU",
    duration: `${18 + ((i * 7) % 20)} min`,
    thumb: `/posters/ep-generic-${(i % 4) + 1}.svg`,
    videoUrl: `${V}/${["ForBiggerBlazes", "ForBiggerEscapes", "ForBiggerFun", "ForBiggerJoyrides"][i % 4]}.mp4`,
  }));

export const shows: Show[] = [
  {
    id: "1",
    slug: "nairobi-nights",
    title: "Nairobi Nights",
    tagline: "The city never sleeps. Neither do its secrets.",
    synopsis:
      "After dark, Nairobi becomes a different city. A rideshare driver, a club promoter and a night-shift nurse cross paths in a drama about ambition, survival and the deals we make when nobody is watching.",
    genre: "Drama",
    rating: "16",
    year: 2026,
    poster: "/posters/nairobi-nights.svg",
    backdrop: "/posters/hero-nairobi-nights.svg",
    trailerUrl: `${V}/BigBuckBunny.mp4`,
    original: true,
    seasons: [
      {
        number: 1,
        year: 2025,
        episodes: mkEpisodes("nairobi-nights", 1, [
          "Last Matatu Home",
          "River Road Rules",
          "The Promoter",
          "Night Shift",
          "Blackout",
          "Sunrise on Moi Avenue",
        ]),
      },
      {
        number: 2,
        year: 2026,
        episodes: mkEpisodes("nairobi-nights", 2, [
          "New Money",
          "The Debt",
          "Westlands After Midnight",
          "Cold Chips, Hot Trouble",
          "Exit Plan",
        ]),
      },
    ],
  },
  {
    id: "2",
    slug: "connect-inn",
    title: "Connect Inn",
    tagline: "Where every guest has a story.",
    synopsis:
      "A boutique guesthouse in Kilimani hosts an ever-changing cast of dreamers, hustlers and runaways. Lifestyle meets drama in this Cape Original about the strangers who become family.",
    genre: "Lifestyle",
    rating: "PG",
    year: 2026,
    poster: "/posters/connect-inn.svg",
    backdrop: "/posters/hero-connect-inn.svg",
    trailerUrl: `${V}/ElephantsDream.mp4`,
    original: true,
    seasons: [
      {
        number: 1,
        year: 2026,
        episodes: mkEpisodes("connect-inn", 1, [
          "Check In",
          "Room 7",
          "The Long Stay",
          "House Rules",
        ]),
      },
    ],
  },
  {
    id: "3",
    slug: "grannies",
    title: "Grannies",
    tagline: "Age is just a number. Mischief is forever.",
    synopsis:
      "Three grandmothers from Eastlands refuse to retire quietly. A comedy about family, chama politics and the wisdom nobody asked for but everybody needs.",
    genre: "Comedy",
    rating: "PG",
    year: 2026,
    poster: "/posters/grannies.svg",
    backdrop: "/posters/hero-grannies.svg",
    trailerUrl: `${V}/ForBiggerMeltdowns.mp4`,
    original: true,
    seasons: [
      {
        number: 1,
        year: 2026,
        episodes: mkEpisodes("grannies", 1, [
          "The Chama Heist",
          "Shosh Goes Digital",
          "Harambee Hustle",
        ]),
      },
    ],
  },
  {
    id: "4",
    slug: "house-number-9",
    title: "House Number 9",
    tagline: "Every plot has a plot.",
    synopsis:
      "In a busy Nairobi court, the tenants of House Number 9 navigate rent day, nosy neighbours and one landlord with too many opinions. Entertainment straight from the plot.",
    genre: "Entertainment",
    rating: "PG",
    year: 2025,
    poster: "/posters/house-number-9.svg",
    backdrop: "/posters/ep-generic-1.svg",
    trailerUrl: `${V}/ForBiggerFun.mp4`,
    original: true,
    seasons: [
      {
        number: 1,
        year: 2025,
        episodes: mkEpisodes("house-number-9", 1, [
          "Rent Day",
          "The New Tenant",
          "Water Wars",
          "Caretaker's Cut",
        ]),
      },
    ],
  },
  {
    id: "5",
    slug: "bedsitter-and-a-dream",
    title: "Bedsitter and a Dream",
    tagline: "Small room. Big ambitions.",
    synopsis:
      "A fresh graduate moves to the city with one suitcase and a five-year plan. A heartfelt drama about hustle culture, homesickness and finding your people.",
    genre: "Drama",
    rating: "PG",
    year: 2026,
    poster: "/posters/bedsitter-dream.svg",
    backdrop: "/posters/hero-bedsitter.svg",
    trailerUrl: `${V}/Sintel.mp4`,
    original: true,
    seasons: [
      {
        number: 1,
        year: 2026,
        episodes: mkEpisodes("bedsitter-and-a-dream", 1, [
          "One Suitcase",
          "The Interview",
          "Mama Told Me",
          "Side Hustle",
          "Rent Due",
        ]),
      },
    ],
  },
  {
    id: "6",
    slug: "link-up-tv",
    title: "Link Up TV",
    tagline: "The sound of the streets, amplified.",
    synopsis:
      "Live sessions, freestyles and interviews with the artists shaping Kenya's sound — from gengetone to arbantone and everything after.",
    genre: "Music",
    rating: "PG",
    year: 2025,
    poster: "/posters/link-up-tv.svg",
    backdrop: "/posters/ep-generic-2.svg",
    trailerUrl: `${V}/SubaruOutbackOnStreetAndDirt.mp4`,
    original: false,
    seasons: [
      {
        number: 1,
        year: 2025,
        episodes: mkEpisodes("link-up-tv", 1, [
          "Gengetone Cypher",
          "Studio Session 001",
          "The Producer's Chair",
        ]),
      },
    ],
  },
  {
    id: "7",
    slug: "mtaa-chronicles",
    title: "Mtaa Chronicles",
    tagline: "Stories from the hood, told by the hood.",
    synopsis:
      "Sketch comedy rooted in estate life — the barbershop debates, the mama mboga wisdom and the characters every Kenyan neighbourhood knows.",
    genre: "Comedy",
    rating: "PG",
    year: 2026,
    poster: "/posters/mtaa-chronicles.svg",
    backdrop: "/posters/ep-generic-3.svg",
    trailerUrl: `${V}/TearsOfSteel.mp4`,
    original: true,
    seasons: [
      {
        number: 1,
        year: 2026,
        episodes: mkEpisodes("mtaa-chronicles", 1, [
          "Barbershop Parliament",
          "Mama Mboga Knows",
          "The Estate DJ",
        ]),
      },
    ],
  },
  {
    id: "8",
    slug: "jua-kali-hustle",
    title: "Jua Kali Hustle",
    tagline: "Built by hand. Powered by heart.",
    synopsis:
      "A reality series following Kenya's most inventive jua kali artisans as they turn scrap into success, one weld at a time.",
    genre: "Reality",
    rating: "PG",
    year: 2026,
    poster: "/posters/jua-kali-hustle.svg",
    backdrop: "/posters/ep-generic-4.svg",
    trailerUrl: `${V}/ForBiggerJoyrides.mp4`,
    original: false,
    seasons: [
      {
        number: 1,
        year: 2026,
        episodes: mkEpisodes("jua-kali-hustle", 1, [
          "Scrap to Cash",
          "The Big Order",
          "Gikomba Run",
        ]),
      },
    ],
  },
];

export const podcasts: Podcast[] = [
  {
    id: "p1",
    title: "Dev's Corner",
    host: "Dev Mwangi",
    category: "Tech & Culture",
    cover: "/posters/pod-devs-corner.svg",
    episodesCount: 34,
    latestEpisode: "Ep 34 — Building for the Kenyan internet",
    audioUrl: `${V}/ForBiggerBlazes.mp4`,
  },
  {
    id: "p2",
    title: "Dr Okwenefe Podcast",
    host: "Dr Okwenefe",
    category: "Life & Wellness",
    cover: "/posters/pod-okwenefe.svg",
    episodesCount: 21,
    latestEpisode: "Ep 21 — Rest is not a reward",
    audioUrl: `${V}/ForBiggerEscapes.mp4`,
  },
  {
    id: "p3",
    title: "Street Talk 254",
    host: "Kevo & Shiko",
    category: "Society",
    cover: "/posters/pod-street-talk.svg",
    episodesCount: 58,
    latestEpisode: "Ep 58 — Nairobi rent: who is winning?",
    audioUrl: `${V}/ForBiggerFun.mp4`,
  },
  {
    id: "p4",
    title: "Biz na Vibe",
    host: "Achieng O.",
    category: "Business",
    cover: "/posters/pod-biz-na-vibe.svg",
    episodesCount: 12,
    latestEpisode: "Ep 12 — From mtumba stall to online store",
    audioUrl: `${V}/ForBiggerJoyrides.mp4`,
  },
];

export const shorts: Short[] = [
  {
    id: "s1",
    title: "Matatu Diaries",
    creator: "Brian Njoro",
    handle: "@njorothecreative",
    views: "214K",
    likes: "18K",
    cover: "/posters/short-1.svg",
    videoUrl: `${V}/ForBiggerBlazes.mp4`,
    caption: "POV: the matatu tout says 'beba beba' but the mat is full 😂 #Nairobi",
  },
  {
    id: "s2",
    title: "Chapati Speedrun",
    creator: "Chef Wambui",
    handle: "@chefwambui",
    views: "531K",
    likes: "47K",
    cover: "/posters/short-2.svg",
    videoUrl: `${V}/ForBiggerEscapes.mp4`,
    caption: "Soft chapo in under 60 seconds. Save this for Sunday! 🫓",
  },
  {
    id: "s3",
    title: "Nai Skyline",
    creator: "Lensa Visuals",
    handle: "@lensavisuals",
    views: "98K",
    likes: "9.2K",
    cover: "/posters/short-3.svg",
    videoUrl: `${V}/ForBiggerFun.mp4`,
    caption: "Nairobi at golden hour hits different 🌇 shot on a phone.",
  },
  {
    id: "s4",
    title: "Gikomba Finds",
    creator: "Thrift Queen KE",
    handle: "@thriftqueenke",
    views: "302K",
    likes: "27K",
    cover: "/posters/short-4.svg",
    videoUrl: `${V}/ForBiggerJoyrides.mp4`,
    caption: "Everything here was under 200 bob. Gikomba never misses 🔥",
  },
  {
    id: "s5",
    title: "Sheng 101",
    creator: "Mwalimu Rasta",
    handle: "@mwalimurasta",
    views: "156K",
    likes: "14K",
    cover: "/posters/short-5.svg",
    videoUrl: `${V}/ForBiggerMeltdowns.mp4`,
    caption: "Today's word: 'Kudunda'. Use it in a sentence 👇",
  },
  {
    id: "s6",
    title: "Boda Vlogs",
    creator: "Rider254",
    handle: "@rider254",
    views: "77K",
    likes: "6.1K",
    cover: "/posters/short-6.svg",
    videoUrl: `${V}/ForBiggerBlazes.mp4`,
    caption: "A day in the life of a Nairobi boda rider. Respect the hustle 🏍️",
  },
  {
    id: "s7",
    title: "Uji Power",
    creator: "Fit Mama Ke",
    handle: "@fitmamake",
    views: "189K",
    likes: "15K",
    cover: "/posters/short-7.svg",
    videoUrl: `${V}/ForBiggerEscapes.mp4`,
    caption: "Uji power smoothie — pre-workout the Kenyan way 💪",
  },
  {
    id: "s8",
    title: "Stage Kali",
    creator: "Comedy Plug",
    handle: "@comedyplugke",
    views: "412K",
    likes: "39K",
    cover: "/posters/short-8.svg",
    videoUrl: `${V}/ForBiggerFun.mp4`,
    caption: "Open mic night in Nai. This guy destroyed 😭 full set on Vibe47.",
  },
];

export const heroSlides = shows.slice(0, 4).map((s) => ({
  id: s.id,
  slug: s.slug,
  title: s.title,
  tagline: s.tagline,
  synopsis: s.synopsis,
  genre: s.genre,
  rating: s.rating,
  year: s.year,
  backdrop: s.backdrop,
  badge: s.original ? "Cape Original" : "Featured",
}));

export function getShow(slug: string): Show | undefined {
  return shows.find((s) => s.slug === slug);
}
