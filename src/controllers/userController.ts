import { type Request, type Response } from 'express';
import { User } from '@/models';
import { createUserSchema } from '@/validations/user';

export default {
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
