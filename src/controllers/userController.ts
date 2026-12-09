import type { Request, Response } from 'express';

import { createUserSchema, updateUserSchema } from '@/validations/user';
import { userService } from '@/services';
import { serializeUser } from '@/serializers/userSerializer';
import Errors from '@/utils/errors';

export default {
    index: async (req: Request, res: Response): Promise<void> => {
        if (!req.user?.id) {
            throw new Errors.UnauthorizedError('User id missing');
        }

        const tenantSku: string = req.tenant.sku;
        const user = await userService.findById({
            id: Number(req.user.id),
            tenantSku,
        });

        res.json(serializeUser(user));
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

        const tenantSku: string = req.tenant.sku;

        const user = await userService.createUser({
            name,
            username,
            password,
            tenantSku,
        });

        res.json(serializeUser(user));
    },
    updateUser: async (req: Request, res: Response): Promise<void> => {
        if (!req.user?.id) {
            throw new Errors.UnauthorizedError('User id missing');
        }

        const {
            name,
            password,
            status,
        }: {
            name?: string;
            password?: string;
            status?: string;
        } = updateUserSchema.parse(req.body);

        const user = await userService.updateUser({
            id: Number(req.user.id),
            name,
            password,
            status,
        });

        res.json(user);
    },
};
