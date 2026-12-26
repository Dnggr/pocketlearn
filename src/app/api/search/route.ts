import { buildIndex } from "@/lib/searchIndex";

// What the course search looks through (src/components/CourseSearch.tsx). Built once, at deploy time.
export const GET = () => Response.json(buildIndex());
