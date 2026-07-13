const DEFAULT_API_BASE_URL = "https://api.diginacape.co.ke";
const DEFAULT_CONTENT_PATH = "/content";

function resolveContentServiceBaseUrl(): string {
  if (process.env.CONTENT_SERVICE_BASE_URL) return process.env.CONTENT_SERVICE_BASE_URL;
  const base = process.env.API_BASE_URL || DEFAULT_API_BASE_URL;
  const contentPath = process.env.API_CONTENT_PATH || DEFAULT_CONTENT_PATH;
  return `${base}${contentPath}`;
}

export const CONTENT_SERVICE_BASE_URL = resolveContentServiceBaseUrl();
