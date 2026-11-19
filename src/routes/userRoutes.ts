import { Router } from 'express';
import { userController } from '@/controllers';
import { catchAsync } from '@/utils';

const router: Router = Router();

router.post('/user', catchAsync(userController.createUser));

export default router;
