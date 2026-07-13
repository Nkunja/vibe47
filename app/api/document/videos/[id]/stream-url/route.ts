import { DOCUMENT_SERVICE_BASE_URL, VIDEO_STREAM_BASE_URL } from "@/lib/document/config";
import { handleRouteError } from "@/lib/api/route-helpers";

/**
 * Resolves a media_id into a playable manifest + DRM license URLs. This deployment's document
 * service allows anonymous stream-session creation (confirmed against the live API) — the
 * returned license URLs are session-scoped, short-lived tokens, not long-lived credentials, so
 * handing them to the browser is safe. See docs/video.md §8 for the full contract.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const res = await fetch(`${DOCUMENT_SERVICE_BASE_URL}/videos/${id}/stream`);
    const text = await res.text();

    if (!res.ok) {
      return Response.json(
        { error: `Stream resolution failed (${res.status}): ${text.slice(0, 300)}` },
        { status: res.status },
      );
    }

    const envelope = JSON.parse(text);
    const manifestUrl: string | null = envelope.manifest_url
      ? envelope.manifest_url.startsWith("http")
        ? envelope.manifest_url
        : `${VIDEO_STREAM_BASE_URL}${envelope.manifest_url}`
      : null;

    return Response.json({
      manifestUrl,
      widevineLicenseUrl: envelope.widevine_license_url ?? null,
      fairplayLicenseUrl: envelope.fairplay_license_url ?? null,
      fairplayManifestUrl: envelope.fairplay_manifest_url ?? null,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
