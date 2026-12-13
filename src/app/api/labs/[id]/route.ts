import { getLab, labs } from "@/content/labs";
import { labForApp } from "@/lib/labJson";

// What PocketCode downloads when a lab is opened: GET /api/labs/<id>. Built once, at deploy time.
export const generateStaticParams = () => labs.map((l) => ({ id: l.id }));

export async function GET(_request: Request, { params }: RouteContext<"/api/labs/[id]">) {
  const lab = getLab((await params).id);
  if (!lab) return Response.json({ error: "No such lab." }, { status: 404 });
  return Response.json(labForApp(lab));
}
