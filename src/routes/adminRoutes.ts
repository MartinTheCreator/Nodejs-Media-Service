import { Router } from 'express';
import { adminUserController } from '@/controllers';
import { verifyAuth, hasPermissionMiddleware } from '@/middlewares';
import { catchAsync } from '@/utils';

const router: Router = Router();

router.get(
    '/me',
    [verifyAuth, hasPermissionMiddleware('users:read:self')],
    catchAsync(adminUserController.index),
);

router.get(
    '/users',
    [verifyAuth, hasPermissionMiddleware('users:read')],
    catchAsync(adminUserController.getAllUsers),
);

router.get(
    '/users/:slug',
    [verifyAuth, hasPermissionMiddleware('users:read')],
    catchAsync(adminUserController.getOneUser),
);

router.patch(
    '/users/:slug',
    [verifyAuth, hasPermissionMiddleware('users:update')],
    catchAsync(adminUserController.updateUser),
);

router.post(
    '/users',
    [verifyAuth, hasPermissionMiddleware('users:create')],
    catchAsync(adminUserController.createUser),
);

router.delete(
    '/users/:slug',
    [verifyAuth, hasPermissionMiddleware('users:delete')],
    catchAsync(adminUserController.deleteUser),
);

export default router;
