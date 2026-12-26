import type { MetadataRoute } from "next";
import { courses } from "@/content";
import { interviewFor } from "@/content/interviews";
import { labs } from "@/content/labs";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${SITE.url}${path}`, changeFrequency: "monthly", priority });
  return [
    page("", 1),
    page("/courses", 0.9),
    page("/labs", 0.9),
    page("/play", 0.8),
    page("/quiz", 0.7),
    page("/pocketcode", 0.7),
    page("/privacy", 0.3),
    page("/path", 0.8),
    page("/progress", 0.3),
    ...courses.flatMap((c) => [page(`/learn/${c.slug}`, 0.8), ...c.lessons.map((l) => page(`/learn/${c.slug}/${l.slug}`, 0.7)), page(`/learn/${c.slug}/quiz`, 0.5), ...(interviewFor(c.slug).length ? [page(`/learn/${c.slug}/interview`, 0.6)] : [])]),
    ...labs.map((l) => page(`/labs/${l.id}`, 0.6)),
  ];
}
