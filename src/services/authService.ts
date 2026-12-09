import userService from './userService';
import { PasswordUtil } from '@/utils';
import Errors from '@/utils/errors';

const authenticate = async ({
    username,
    password,
    tenantSku,
}: {
    username: string;
    password: string;
    tenantSku: string;
}): Promise<any> => {
    const user: any | null = await userService.findByUsername({
        username,
        tenantSku,
    });

    if (!user) {
        throw new Errors.NotFoundError('User not found');
    }

    if (!(await PasswordUtil.comparePassword(user.password, password))) {
        throw new Errors.UnauthorizedError('Authentication failed');
    }

    return user;
};

export default {
    authenticate,
};
