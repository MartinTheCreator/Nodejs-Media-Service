import { Router } from 'express';

import { adminController } from '@/controllers';
import { verifyAuth, hasPermissionMiddleware } from '@/middlewares';
import { catchAsync } from '@/utils';

const router: Router = Router();

router.get(
    '/me',
    [verifyAuth, hasPermissionMiddleware('users:read')],
    catchAsync(adminController.index),
);

router.get(
    '/users',
    [verifyAuth, hasPermissionMiddleware('users:read')],
    catchAsync(adminController.getAllUsers),
);

router.get(
    '/users/:slug',
    [verifyAuth, hasPermissionMiddleware('users:read')],
    catchAsync(adminController.getOneUser),
);

router.patch(
    '/users/:slug',
    [verifyAuth, hasPermissionMiddleware('users:update')],
    catchAsync(adminController.updateUser),
);

export default router;
