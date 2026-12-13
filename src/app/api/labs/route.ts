import { labs } from "@/content/labs";

// The list of labs, for anyone who wants to build on them.
export async function GET() {
  return Response.json(labs.map((l) => ({ id: l.id, course: l.course, title: l.title, level: l.level, file: l.file })));
}
