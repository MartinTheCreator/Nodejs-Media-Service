const MIME_TYPE_MAP: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
} as const;

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export { MIME_TYPE_MAP, MAX_FILE_SIZE_BYTES };
