import { CONTENT_SERVICE_BASE_URL } from "./config";

export class ContentServiceError extends Error {
  status: number;
  body: string;

  constructor(status: number, body: string) {
    super(`Content service request failed (${status}): ${body.slice(0, 300)}`);
    this.status = status;
    this.body = body;
  }
}

/** Server-only. Proxies a GET to the upstream content service and returns parsed JSON. */
export async function fetchContentJson(path: string, searchParams?: URLSearchParams) {
  const qs = searchParams?.toString();
  const url = `${CONTENT_SERVICE_BASE_URL}/api/v1/content${path}${qs ? `?${qs}` : ""}`;

  const res = await fetch(url, { next: { revalidate: 60 } });
  const text = await res.text();

  if (!res.ok) throw new ContentServiceError(res.status, text);
  return text ? JSON.parse(text) : null;
}
