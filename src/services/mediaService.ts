import { type Request, type Response } from 'express';
import crypto from 'crypto';
import { and, eq } from 'drizzle-orm';

import { db, redisClient, mediaKey } from '@/configs';
import storageService from './storage';
import { mediaSchema } from '@/db/schema';
import { createFileUriPath, filenameWithMime } from '@/helpers';
import { validateFile } from '@/validations/media';
import Errors from '@/utils/errors';

const metaFile = async ({
    meta,
    user,
    tenant,
}: {
    meta: { filename: string; mimeType: string; size: number };
    user: { id: number };
    tenant: { sku: string };
}): Promise<{
    mediaId: string;
    filename: string;
    mimeType: string;
    size: number;
    storageUri: string;
}> => {
    // Throw error if invalid
    validateFile(meta.mimeType, meta.size, true);

    const storageUri: string = createFileUriPath(
        {
            filename: meta.filename,
            mimeType: meta.mimeType,
        },
        tenant.sku,
    );

    const mediaId = crypto.randomUUID();
    const redisKey: string = mediaKey(`${tenant.sku}:${user.id}:${mediaId}`);
    await redisClient
        .multi()
        .hSet(redisKey, {
            filename: meta.filename,
            mimeType: meta.mimeType,
            size: meta.size,
            storageUri,
        })
        .expire(redisKey, 15 * 60)
        .exec();

    return {
        mediaId: mediaId,
        filename: meta.filename,
        mimeType: meta.mimeType,
        size: meta.size,
        storageUri: storageUri,
    };
};

const uploadFile = async ({
    req,
    slug,
    user,
    tenant,
}: {
    req: Request;
    slug: string;
    user: { id: number };
    tenant: { id: number; sku: string };
}): Promise<{
    mediaId: string;
    filename: string;
    mimeType: string;
    size: number;
    storageUri: string;
}> => {
    const redisKey: string = mediaKey(`${tenant.sku}:${user.id}:${slug}`);
    const cached = (await redisClient.hGetAll(redisKey)) as {
        filename: string;
        mimeType: string;
        size: string;
        storageUri: string;
    };

    if (!cached || !Object.keys(cached).length) {
        throw new Errors.NotFoundError('Media meta not found');
    }

    const {
        filename,
        mimeType,
        size,
        storageUri,
    }: {
        filename: string;
        mimeType: string;
        size: string;
        storageUri: string;
    } = cached;

    let data;

    try {
        await storageService.upload({ readStream: req, storageUri });

        data = (
            await db
                .insert(mediaSchema)
                .values({
                    filename: filenameWithMime(filename, mimeType),
                    mimeType: mimeType,
                    size: Number(size),
                    storageUri: storageUri,
                    userId: user.id,
                    tenantId: tenant.id,
                })
                .returning()
        )[0];

        await redisClient.del(redisKey);
    } catch (e) {
        const err = e instanceof Error ? new Errors.AppError(e.message) : e;
        throw err;
    }

    if (!data) {
        throw new Errors.AppError(
            "File record couldn't be created in the database.",
        );
    }

    return {
        mediaId: slug,
        filename: data.filename,
        mimeType: data.mimeType,
        size: data.size,
        storageUri: data.storageUri,
    };
};
const streamFile = async ({
    res,
    storageUri,
    user,
    tenant,
}: {
    res: Response;
    storageUri: string;
    user?: { id: number };
    tenant: { id: number; sku: string };
}): Promise<void> => {
    const condition = user
        ? and(
              eq(mediaSchema.storageUri, storageUri),
              eq(mediaSchema.userId, user.id),
              eq(mediaSchema.tenantId, tenant.id),
          )
        : and(
              eq(mediaSchema.storageUri, storageUri),
              eq(mediaSchema.tenantId, tenant.id),
          );

    const [mediafile] = await db
        .select({
            filename: mediaSchema.filename,
            storageUri: mediaSchema.storageUri,
            mimeType: mediaSchema.mimeType,
            size: mediaSchema.size,
        })
        .from(mediaSchema)
        .where(condition)
        .limit(1);

    if (!mediafile) {
        throw new Errors.NotFoundError(`${storageUri} not found`);
    }

    try {
        res.contentType(mediafile.mimeType);
        await storageService.stream({
            writeStream: res,
            mediaData: mediafile,
        });
    } catch (e) {
        const err = e instanceof Error ? new Errors.AppError(e.message) : e;
        throw err;
    }
};

export default { metaFile, uploadFile, streamFile };
