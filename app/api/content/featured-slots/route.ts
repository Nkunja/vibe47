import { fetchContentJson } from "@/lib/api/content-service";
import { buildQuery, handleRouteError } from "@/lib/api/route-helpers";

export async function GET(request: Request) {
  try {
    const query = buildQuery(request, {
      surface: "HOME",
      is_active: "true",
      page_size: "20",
    });
    const data = await fetchContentJson("/featured-slots", query);
    return Response.json({ featured_slots: data.results, next: data.next, previous: data.previous });
  } catch (error) {
    return handleRouteError(error);
  }
}
