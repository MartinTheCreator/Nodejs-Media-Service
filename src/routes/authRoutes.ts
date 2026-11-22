import { Router } from 'express';
import { authController } from '@/controllers';
import { catchAsync } from '@/utils';
import { verifyAuth } from '@/middlewares/authMiddleware';

const router: Router = Router();

router.post('/login', catchAsync(authController.login));
router.post('/refresh', verifyAuth, catchAsync(authController.refresh));
router.post('/logout', verifyAuth, catchAsync(authController.logout));

export default router;
