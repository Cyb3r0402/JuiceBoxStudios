import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/play/crown-of-ash", "/privacy"].map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
