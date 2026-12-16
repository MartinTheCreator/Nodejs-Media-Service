import { Router } from 'express';
import { mediaController } from '@/controllers';
import { catchAsync } from '@/utils';
import { verifyAuth, hasPermissionMiddleware } from '@/middlewares';

const router: Router = Router();

router.get(
    '/files/*slug',
    [verifyAuth, hasPermissionMiddleware('media:read')],
    catchAsync(mediaController.get),
);
router.post(
    '/upload/meta',
    [verifyAuth, hasPermissionMiddleware('media:upload')],
    catchAsync(mediaController.meta),
);
router.post(
    '/upload/:slug',
    [verifyAuth, hasPermissionMiddleware('media:upload')],
    catchAsync(mediaController.upload),
);

export default router;
