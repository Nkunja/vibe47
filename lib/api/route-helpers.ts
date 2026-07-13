import { NextResponse } from "next/server";
import { ContentServiceError } from "./content-service";

/** Builds outgoing query params from the incoming request, applying defaults for any unset key. */
export function buildQuery(request: Request, defaults: Record<string, string>): URLSearchParams {
  const incoming = new URL(request.url).searchParams;
  const params = new URLSearchParams(incoming);
  for (const [key, value] of Object.entries(defaults)) {
    if (!params.has(key)) params.set(key, value);
  }
  return params;
}

export function handleRouteError(error: unknown) {
  if (error instanceof ContentServiceError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  const message = error instanceof Error ? error.message : "Unknown error";
  return NextResponse.json({ error: message }, { status: 502 });
}
