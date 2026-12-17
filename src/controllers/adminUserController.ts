import { type Request, type Response } from 'express';
import { userService } from '@/services';
import {
    adminUpdateUserSchema,
    adminCreateUserSchema,
} from '@/validations/user';
import { isAuthorized } from '@/helpers';
import Errors from '@/utils/errors';

const index = async (req: Request, res: Response): Promise<void> => {
    isAuthorized(req); // Throws exception if not authorized

    const tenantSku: string = req.tenant.sku;
    const user = await userService.findById({
        id: Number(req.user.id),
        tenantSku,
    });

    if (!user) {
        throw new Errors.NotFoundError('User not found');
    }

    res.json({ user });
};

const getOneUser = async (req: Request, res: Response): Promise<void> => {
    const { slug: id }: { slug?: string } = req.params;
    const tenantSku: string = req.tenant.sku;

    const user = await userService.findById({
        id: Number(id),
        tenantSku,
    });

    if (!user) {
        throw new Errors.NotFoundError('User not found');
    }

    res.json({ user });
};

const getAllUsers = async (req: Request, res: Response): Promise<void> => {
    const tenantSku: string = req.tenant.sku;
    const users = await userService.all(tenantSku);
    res.json({ users });
};

const createUser = async (req: Request, res: Response): Promise<void> => {
    const { name, username, password, status, role } =
        adminCreateUserSchema.parse(req.body);
    const tenantSku: string = req.tenant.sku;

    const user = await userService.createUser({
        name,
        username,
        password,
        status,
        role,
        tenantSku,
    });

    res.json({ user });
};

const updateUser = async (req: Request, res: Response): Promise<void> => {
    isAuthorized(req); // Throws exception if not authorized

    const { slug: id } = req.params;
    const tenantSku: string = req.tenant.sku;

    const { name, password, status, role } = adminUpdateUserSchema.parse(
        req.body,
    );

    const user = await userService.updateUser({
        id: Number(id),
        name,
        password,
        status,
        role,
        tenantSku,
    });
    res.json({ user });
};

const deleteUser = async (req: Request, res: Response): Promise<void> => {
    const { slug: id } = req.params;
    const tenantSku: string = req.tenant.sku;

    const deletedUser = await userService.deleteUser({
        id: Number(id),
        tenantSku,
    });

    if (!deletedUser) {
        throw new Errors.NotFoundError('User not found');
    }

    res.status(204).json();
};

export default {
    index,
    getOneUser,
    getAllUsers,
    updateUser,
    createUser,
    deleteUser,
};
