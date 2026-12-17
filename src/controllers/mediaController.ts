import { type Request, type Response, type NextFunction } from 'express';
import { mediaService } from '@/services';
import { metaSchema } from '@/validations/media';
import { isAuthorized } from '@/helpers';
import Errors from '@/utils/errors';

const meta = async (req: Request, res: Response, next: NextFunction) => {
    isAuthorized(req); // Throws exception if not authorized

    const data = metaSchema.parse(req.body);
    const result = await mediaService.metaFile({
        meta: data,
        user: req.user,
        tenant: req.tenant,
    });

    res.json(result);
};

const upload = async (req: Request, res: Response, next: NextFunction) => {
    isAuthorized(req); // Throws exception if not authorized

    const { slug } = req.params as { slug: string };

    if (!slug) {
        throw new Errors.NotFoundError('File not found');
    }

    const result = await mediaService.uploadFile({
        req,
        slug,
        user: req.user,
        tenant: req.tenant,
    });

    res.json(result);
};

const get = async (req: Request, res: Response, next: NextFunction) => {
    const { slug } = req.params as { slug: string | string[] };

    if (!slug) {
        throw new Errors.NotFoundError('File not found');
    }

    let filePath: string = slug instanceof Array ? slug.join('/') : slug;
    filePath = `tenants/${req.tenant.sku}/${filePath}`;

    await mediaService.streamFile({
        res,
        storageUri: filePath,
        tenant: req.tenant,
    });
};

export default {
    meta,
    upload,
    get,
};
