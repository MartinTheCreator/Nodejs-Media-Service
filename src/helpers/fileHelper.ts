import path from 'node:path';
import { MIME_TYPE_MAP } from '@/constants/media';
import fs from 'node:fs/promises';
const createFileUriPath = (
    {
        filename,
        mimeType,
    }: {
        filename: string;
        mimeType: string;
    },
    tenantSku: string,
): string => {
    const now = new Date();
    const year = String(now.getUTCFullYear());
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');

    return path.join(
        'tenants',
        tenantSku,
        year,
        month,
        filenameWithMime(filename, mimeType),
    );
};

const filenameWithMime = (filename: string, mimeType: string): string => {
    const ext = MIME_TYPE_MAP[mimeType] as string;
    return `${filename}${ext}`;
};

const fileExists = async (filepath: string): Promise<boolean> => {
    try {
        await fs.access(filepath);
        return true;
    } catch (e) {
        return false;
    }
};

export { createFileUriPath, filenameWithMime, fileExists };
