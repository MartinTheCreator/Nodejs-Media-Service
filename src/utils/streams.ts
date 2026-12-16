import { Transform, type TransformCallback } from 'node:stream';

class SizeLimitTransform extends Transform {
    private written: number = 0;

    constructor(private readonly max: number) {
        super();
    }

    override _transform(
        chunk: any,
        encoding: BufferEncoding,
        callback: TransformCallback,
    ): void {
        this.written += chunk.length;

        if (this.written >= this.max) {
            callback(new Error('File is too large'));
            return;
        }

        callback(null, chunk);
    }
}

export { SizeLimitTransform };
