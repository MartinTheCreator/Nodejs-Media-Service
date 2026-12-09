import { type Request, type Response } from 'express';
import { userService } from '@/services';
import { adminUpdateUserSchema } from '@/validations/user';
import Errors from '@/utils/errors';

const index = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.id) {
        throw new Errors.UnauthorizedError('User id missing');
    }

    const tenantSku: string = req.tenant.sku;
    const user = await userService.findById({
        id: Number(req.user.id),
        tenantSku,
    });

    res.json({ user });
};

const getOneUser = async (req: Request, res: Response): Promise<void> => {
    const { slug: id }: { slug?: string } = req.params;
    if (!id) {
        throw new Errors.NotFoundError('Not found');
    }

    const tenantSku: string = req.tenant.sku;

    const user = await userService.findById({
        id: Number(id),
        tenantSku,
    });
    res.json({ user });
};

const getAllUsers = async (req: Request, res: Response): Promise<void> => {
    const tenantSku: string = req.tenant.sku;
    const results = await userService.all(tenantSku);
    res.json({ users: results });
};

const updateUser = async (req: Request, res: Response): Promise<void> => {
    const { slug: id }: { slug?: string } = req.params;
    if (!id) {
        throw new Errors.NotFoundError('Not found');
    }

    const tenantSku: string = req.tenant.sku;

    const {
        name,
        password,
        status,
        role,
    }: {
        name?: string;
        password?: string;
        status?: string;
        role?: string;
    } = adminUpdateUserSchema.parse(req.body);

    const user = await userService.updateUser({
        id: Number(id),
        name,
        password,
        status,
        role,
    });
    res.json({
        user,
    });
};

export default { index, getOneUser, getAllUsers, updateUser };
