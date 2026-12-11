import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// The booking page is the only public page.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, changeFrequency: "monthly", priority: 1 }];
}
