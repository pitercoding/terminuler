import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Only the booking page is meant to be found: the admin dashboard needs a
// sign-in and the API routes only answer JSON.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
