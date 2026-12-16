import type { Request, Response } from 'express';

import { updateUserSchema } from '@/validations/user';
import { userService } from '@/services';
import { serializeUser } from '@/serializers/userSerializer';

export default {
    index: async (req: Request, res: Response): Promise<void> => {
        const tenantSku: string = req.tenant.sku;
        const user = await userService.findById({
            id: Number(req.user.id),
            tenantSku,
        });

        res.json({ user: serializeUser(user) });
    },
    updateUser: async (req: Request, res: Response): Promise<void> => {
        const { name, password, status } = updateUserSchema.parse(req.body);

        const tenantSku: string = req.tenant.sku;

        const user = await userService.updateUser({
            id: Number(req.user.id),
            name,
            password,
            status,
            tenantSku,
        });

        res.json({ user });
    },
};
