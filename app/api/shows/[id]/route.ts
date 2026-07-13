import { fetchContentJson } from "@/lib/api/content-service";
import { handleRouteError } from "@/lib/api/route-helpers";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const envelope = await fetchContentJson(`/shows/${id}`);
    return Response.json({ show: envelope.data });
  } catch (error) {
    return handleRouteError(error);
  }
}
