// On Vercel this follows the main domain, so adding a custom domain needs no change here.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "juice-box-studios.vercel.app";

export const siteUrl = `https://${productionHost}`;
export const contactEmail = "juiceboxstudios999@gmail.com";

/** Only links with a url are shown. Use a Discord invite that never expires. */
export const socialLinks = [
  { label: "Discord", url: "" },
  { label: "YouTube", url: "" },
  { label: "X", url: "" },
  { label: "TikTok", url: "" },
  { label: "Steam", url: "" },
].filter((link) => link.url);
