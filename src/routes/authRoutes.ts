import { Router } from 'express';
import { authController } from '@/controllers';
import { catchAsync } from '@/utils';
import { verifyAuth, verifyRefreshAuth } from '@/middlewares';

const router: Router = Router();

router.post('/login', catchAsync(authController.login));
router.post('/refresh', verifyRefreshAuth, catchAsync(authController.refresh));
router.post('/logout', verifyAuth, catchAsync(authController.logout));

export default router;
