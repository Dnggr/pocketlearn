import { courses } from ".";
import { interviewFor } from "./interviews";
import { labsFor } from "./labs";
import type { CatalogCourse } from "./types";

// Server side only: client components read this through useCatalog().
export const catalog: CatalogCourse[] = courses.map((c) => ({
  slug: c.slug,
  title: c.title,
  lang: c.lang,
  summary: c.summary,
  lessons: c.lessons.map((l) => ({ slug: l.slug, title: l.title })),
  labs: labsFor(c.slug).map((l) => ({ id: l.id, title: l.title })),
  interview: interviewFor(c.slug).map((q) => q.id),
}));
