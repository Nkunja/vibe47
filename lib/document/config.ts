const DEFAULT_API_BASE_URL = "https://api.diginacape.co.ke";
const DEFAULT_DOCUMENTS_PATH = "/documents";
const DEFAULT_VIDEO_STREAM_BASE_URL = "https://videos.diginacape.co.ke";

function resolveDocumentServiceBaseUrl(): string {
  if (process.env.DOCUMENT_SERVICE_BASE_URL) return process.env.DOCUMENT_SERVICE_BASE_URL;
  const base = process.env.API_BASE_URL || DEFAULT_API_BASE_URL;
  const documentsPath = process.env.API_DOCUMENTS_PATH || DEFAULT_DOCUMENTS_PATH;
  return `${base}${documentsPath}/api/v1`;
}

export const DOCUMENT_SERVICE_BASE_URL = resolveDocumentServiceBaseUrl();
export const VIDEO_STREAM_BASE_URL =
  process.env.VIDEO_STREAM_BASE_URL || DEFAULT_VIDEO_STREAM_BASE_URL;
