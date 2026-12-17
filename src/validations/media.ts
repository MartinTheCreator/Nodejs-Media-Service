import { z } from 'zod';
import { MIME_TYPE_MAP, MAX_FILE_SIZE_BYTES } from '@/constants/media';
import Errors from '@/utils/errors';

const metaSchema = z.object({
    filename: z.string().min(3),
    mimeType: z.string().min(4).max(14),
    size: z.number(),
});

const uploadSchema = z.object({});

const validateMimeType = (mimeType: string, withError?: boolean): boolean => {
    if (withError && !Object.hasOwn(MIME_TYPE_MAP, mimeType)) {
        throw new Errors.AppError('MIME type not supported');
    }

    return Object.hasOwn(MIME_TYPE_MAP, mimeType);
};

const validateSize = (size: number, withError?: boolean): boolean => {
    if (withError && size > MAX_FILE_SIZE_BYTES) {
        throw new Errors.AppError('File size is larger than the set max size');
    }

    return size <= MAX_FILE_SIZE_BYTES;
};

const validateFile = (
    mimeType: string,
    size: number,
    withError?: boolean,
): boolean =>
    validateMimeType(mimeType, withError) && validateSize(size, withError);

export {
    metaSchema,
    uploadSchema,
    validateMimeType,
    validateSize,
    validateFile,
};
