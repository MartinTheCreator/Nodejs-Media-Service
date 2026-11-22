import { Router } from 'express';
import { authController } from '@/controllers';
import { catchAsync } from '@/utils';

const router: Router = Router();

router.post('/login', catchAsync(authController.login));
router.post('/refresh', catchAsync(authController.refresh));
router.post('/logout', catchAsync(authController.logout));

export default router;
