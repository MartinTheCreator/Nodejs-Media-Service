import { Router } from 'express';
import { userController } from '@/controllers';
import { catchAsync } from '@/utils';
import { verifyAuth, hasPermissionMiddleware } from '@/middlewares';

const router: Router = Router();

router.get(
    '/me',
    [verifyAuth, hasPermissionMiddleware('users:read:self')],
    catchAsync(userController.index),
);
router.patch(
    '/',
    [verifyAuth, hasPermissionMiddleware('users:update:self')],
    catchAsync(userController.updateUser),
);

export default router;
