import PocketBase, { ClientResponseError } from 'pocketbase';

export const POCKETBASE_URL =
  import.meta.env.VITE_POCKETBASE_URL || 'http://127.0.0.1:8090';

export const pb = new PocketBase(POCKETBASE_URL);

pb.autoCancellation(false);

/**
 * Resolves a PocketBase file URL or passes through local/data URLs.
 */
export function resolveMediaUrl(
  recordOrEmpty: { id?: string; collectionId?: string; collectionName?: string } | null | undefined,
  fileName: string | undefined,
): string {
  if (!fileName) return '';
  if (
    fileName.startsWith('http://') ||
    fileName.startsWith('https://') ||
    fileName.startsWith('data:') ||
    fileName.startsWith('blob:') ||
    fileName.startsWith('/')
  ) {
    return fileName;
  }

  if (recordOrEmpty && recordOrEmpty.id && (recordOrEmpty.collectionId || recordOrEmpty.collectionName)) {
    return pb.files.getURL(recordOrEmpty, fileName);
  }

  return fileName;
}

/**
 * Extracts a clean, user-friendly Indonesian error message from PocketBase SDK errors.
 */
export function extractPbError(error: unknown, fallbackMessage: string): string {
  if (error instanceof ClientResponseError) {
    if (error.status === 0) {
      return `Tidak dapat terhubung ke server PocketBase (${POCKETBASE_URL}). Pastikan server PocketBase sedang berjalan.`;
    }
    const dataErrors = error.response?.data as
      | Record<string, { message?: string }>
      | undefined;
    if (dataErrors && typeof dataErrors === 'object') {
      const firstKey = Object.keys(dataErrors)[0];
      const fieldMsg = firstKey ? dataErrors[firstKey]?.message : undefined;
      if (fieldMsg) {
        return `${firstKey}: ${fieldMsg}`;
      }
    }
    if (error.response?.message) {
      return error.response.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
}
