import type { MetadataRoute } from "next";
import { posts } from "@/lib/writing";
import { SITE } from "./site";

export const dynamic = "force-static";

// The fixed pages by hand, then every published post.
export default function sitemap(): MetadataRoute.Sitemap {
  const published = posts();
  return [
    { url: `${SITE}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/cv`, changeFrequency: "monthly", priority: 0.8 },
    ...(published.length > 0 ? [{ url: `${SITE}/writing`, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...published.map((p) => ({ url: `${SITE}/writing/${p.slug}`, lastModified: p.date })),
  ];
}
