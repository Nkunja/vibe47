import { fetchContentJson } from "@/lib/api/content-service";
import { buildQuery, handleRouteError } from "@/lib/api/route-helpers";

export async function GET(request: Request) {
  try {
    const query = buildQuery(request, { status: "PUBLISHED" });
    const data = await fetchContentJson("/shows", query);
    return Response.json({ shows: data.results, next: data.next, previous: data.previous });
  } catch (error) {
    return handleRouteError(error);
  }
}
