import { Router } from 'express';

import { tenantController } from '@/controllers';
import { verifyAuth, hasPermissionMiddleware } from '@/middlewares';
import { catchAsync } from '@/utils';

const router: Router = Router();

router.get(
    '/me',
    [verifyAuth, hasPermissionMiddleware('tenant:read:self')],
    catchAsync(tenantController.index),
);

router.post(
    '/',
    [verifyAuth, hasPermissionMiddleware('tenant:create')],
    catchAsync(tenantController.createTenant),
);

router.get(
    '/',
    [verifyAuth, hasPermissionMiddleware('tenant:read')],
    catchAsync(tenantController.getAllTenants),
);

router.patch(
    '/:id',
    [verifyAuth, hasPermissionMiddleware('tenant:update')],
    catchAsync(tenantController.updateTenant),
);

router.delete(
    '/:id',
    [verifyAuth, hasPermissionMiddleware('tenant:delete')],
    catchAsync(tenantController.deleteTenant),
);

export default router;
