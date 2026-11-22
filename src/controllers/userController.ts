import type { Request, Response } from 'express';
import { User } from '@/models';
import { createUserSchema } from '@/validations/user';
import Errors from '@/utils/errors';

export default {
    index: async (req: Request, res: Response): Promise<void> => {
        if (!req.user?.id) {
            throw new Errors.UnauthorizedError('User id missing');
        }
        const user = await User.findById(req.user.id);

        res.json(user);
    },
    createUser: async (req: Request, res: Response): Promise<void> => {
        const {
            name,
            username,
            password,
        }: {
            name: string;
            username: string;
            password: string;
        } = createUserSchema.parse(req.body);

        const user = await User.create({
            name,
            username,
            password,
        });

        res.json(user);
    },
};
