import type { IStorage } from '@/types/storage';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { type Readable, type Writable } from 'node:stream';
import {
    createWriteStream,
    createReadStream,
    promises as fsPromises,
} from 'node:fs';

import Errors from '@/utils/errors';
import { SizeLimitTransform } from '@/utils/streams';
import { MAX_FILE_SIZE_BYTES } from '@/constants/media';
import { fileExists } from '@/helpers';

export default class LocalStorage implements IStorage {
    private readonly storagePath: string;

    constructor() {
        this.storagePath = path.resolve(
            import.meta.dirname,
            '../../..',
            'storage',
        );
    }

    async get(): Promise<void> {
        throw new Errors.MethodNotSupported('Method not supported.');
    }

    async upload({
        readStream,
        storageUri,
    }: {
        readStream: Readable;
        storageUri: string;
    }): Promise<void> {
        await fsPromises.mkdir(
            path.resolve(this.storagePath, storageUri, '..'),
            {
                recursive: true,
            },
        );
        const writeStream = createWriteStream(
            path.resolve(this.storagePath, storageUri),
            {
                flags: 'wx',
            },
        );

        const sizeLimitTransform = new SizeLimitTransform(MAX_FILE_SIZE_BYTES);
        return pipeline(readStream, sizeLimitTransform, writeStream);
    }

    async stream({
        writeStream,
        mediaData,
    }: {
        writeStream: Writable;
        mediaData: {
            filename: string;
            storageUri: string;
            mimeType: string;
            size: number;
        };
    }): Promise<void> {
        const filepath = path.resolve(this.storagePath, mediaData.storageUri);

        if (!(await fileExists(filepath))) {
            throw new Error(`${mediaData.filename} not found`);
        }

        const readStream = createReadStream(
            path.resolve(this.storagePath, mediaData.storageUri),
            {
                highWaterMark: 64 * 1024,
            },
        );

        const sizeLimitTransform = new SizeLimitTransform(MAX_FILE_SIZE_BYTES);
        return pipeline(readStream, sizeLimitTransform, writeStream);
    }
}
