import { type Request, type Response } from 'express';
import { loginSchema } from '@/validations/auth';
import { User } from '@/models';
import { Errors } from '@/utils';
import authService from '@/services/authService';

export default {
    login: async (req: Request, res: Response) => {
        const { username, password }: { username: string; password: string } =
            loginSchema.parse(req.body);
        const tenantSku: string = req.tenant.sku;

        const user = await User.findOne({ username }).select('+password');
        if (!user) {
            throw new Errors.NotFoundError('User not found');
        }

        if (!(await user.comparePassword(password))) {
            throw new Errors.UnauthorizedError('Authentication failed');
        }

        const { accessToken } = await authService.login(
            user.id,
            tenantSku,
            res,
        );

        res.json({
            access_token: accessToken,
            user: user.toJSON(),
        });
    },
    refresh: async (req: Request, res: Response) => {
        const refreshToken = req.cookies['refresh_token'];
        const tenantSku: string = req.tenant.sku;

        if (!refreshToken) {
            throw new Errors.UnauthorizedError('Refresh token missing');
        }

        const { accessToken } = await authService.refresh(
            refreshToken,
            tenantSku,
            res,
        );

        res.json({
            access_token: accessToken,
        });
    },
    logout: (req: Request, res: Response) => {
        //  Read Refresh Cookie
        //  Look Up Session Family
        //  Wipe Entire Token Family
        //  Clear Browser Cookie
        res.end();
    },
};
