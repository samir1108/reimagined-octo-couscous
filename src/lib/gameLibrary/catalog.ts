export type GameSlot = {
  id: string;
  title: string;
  sanskrit: string;
  tagline: string;
  description: string;
  glyph: string;
  accent: string;
  chapters: number;
  minutes: number;
  status: "live" | "soon";
};

export const GAME_LIBRARY: GameSlot[] = [
  {
    id: "karma-yoga",
    title: "Karma Yoga",
    sanskrit: "कर्म योग",
    tagline: "Arjuna · Krishna · Kurukshetra",
    description:
      "You are Arjuna on the field of Kurukshetra. Six chapters of choice, verse and witness — where every decision shapes the mind you carry back to the bow.",
    glyph: "ॐ",
    accent: "#c9a24a",
    chapters: 6,
    minutes: 45,
    status: "live",
  },
];
