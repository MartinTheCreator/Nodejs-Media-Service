import { Router } from 'express';
import { userController } from '@/controllers';
import { catchAsync } from '@/utils';
import { verifyAuth } from '@/middlewares/authMiddleware';

const router: Router = Router();

router.post('/', catchAsync(userController.createUser));
router.get('/me', verifyAuth, catchAsync(userController.index));

export default router;
