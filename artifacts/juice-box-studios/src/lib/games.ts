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
  { id: "crown-of-ash", title: "Crown of Ash", status: "Now Forging", description: "A brutal action RPG where a fallen knight battles through a crumbling empire. Master heavy combat, gather the ashes of fallen lords, and reclaim your lost humanity in a dying world.", image: "/images/game-1.png", videoUrl: "", gameUrl: "/play/crown-of-ash", accent: "primary", cta: "Enter the Citadel" },
  { id: "verdant-covenant", title: "Verdant Covenant", status: "The Seed is Planted", description: "A lush open-world adventure set in an ancient, living forest. Walk the path of the Druid, commune with nature spirits, solve environmental mysteries, and heal the blight that corrupts the deep woods.", image: "/images/game-2.png", videoUrl: "", gameUrl: "", accent: "secondary", cta: "Pledge to the Grove" },
  { id: "hollow-throne", title: "The Hollow Throne", status: "Prophecies Spoken", description: "A gothic strategy game where you must rebuild a shattered kingdom from absolute ruin. Command skeleton legions, manage dark resources, and defend your obsidian throne against encroaching holy orders.", image: "/images/game-3.png", videoUrl: "", gameUrl: "", accent: "accent", cta: "Summon the Council" },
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
