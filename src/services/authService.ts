import userService from './userService';
import { PasswordUtil } from '@/utils';
import Errors from '@/utils/errors';
import { type IAuthenticatedUser } from '@/types/user';

const authenticate = async ({
    username,
    password,
    tenantSku,
}: {
    username: string;
    password: string;
    tenantSku: string;
}): Promise<IAuthenticatedUser> => {
    const user = await userService.findByUsername({
        username,
        tenantSku,
    });

    if (!user) {
        throw new Errors.NotFoundError('User not found');
    }

    if (!(await PasswordUtil.comparePassword(user.password, password))) {
        throw new Errors.UnauthorizedError('Authentication failed');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
};

export default {
    authenticate,
};
