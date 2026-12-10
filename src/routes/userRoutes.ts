import { Router } from 'express';
import { userController } from '@/controllers';
import { catchAsync } from '@/utils';
import { verifyAuth } from '@/middlewares';

const router: Router = Router();

router.post('/', catchAsync(userController.createUser));

router.get('/me', verifyAuth, catchAsync(userController.index));
router.patch('/', verifyAuth, catchAsync(userController.updateUser));

export default router;
