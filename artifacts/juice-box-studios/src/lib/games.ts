export type Game = {
  id: string;
  title: string;
  status: string;
  description: string;
  image: string;
  videoUrl: string;
  gameUrl?: string;
  accent: "primary" | "secondary" | "accent";
  cta: string;
};

/** Shown until the studio is set up, then copied into the database so they can be edited. */
export const defaultGames: Game[] = [
  { id: "crown-of-ash", title: "Crown of Ash", status: "Playable now", description: "A fallen knight, three fallen lords and one burning rampart. Time your strikes, roll through theirs, and take back your humanity. It runs in your browser, on a computer or a phone, with nothing to install.", image: "/images/crown-of-ash.webp", videoUrl: "", gameUrl: "/play/crown-of-ash", accent: "primary", cta: "Play free" },
  { id: "verdant-covenant", title: "Verdant Covenant", status: "Early idea", description: "An adventure in an ancient, living forest. Walk the path of the druid, speak with nature spirits, and heal the blight in the deep woods.", image: "/images/game-2.webp", videoUrl: "", gameUrl: "", accent: "secondary", cta: "Play now" },
  { id: "hollow-throne", title: "The Hollow Throne", status: "Early idea", description: "A gothic strategy game about rebuilding a ruined kingdom. Command skeleton legions and hold your obsidian throne against the holy orders.", image: "/images/game-3.webp", videoUrl: "", gameUrl: "", accent: "accent", cta: "Play now" },
];

/** Returns a safe link (http, https or a path on this site), or "" if the value is not one. */
export function safeLink(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (/^\/(?![/\\])/.test(text)) return text;
  try {
    const url = new URL(text);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

/** Like safeLink, but also keeps artwork that older versions stored inline. */
export function safeImage(value: unknown): string {
  if (typeof value === "string" && /^data:image\/(png|jpeg|webp|gif);base64,/.test(value)) return value;
  return safeLink(value);
}
