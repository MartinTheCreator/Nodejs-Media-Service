import { type Request, type Response } from 'express';

import { loginSchema } from '@/validations/auth';
import { authService, sessionService } from '@/services';
import type { ISessionUserParam } from '@/types/session';
import { serializeUser } from '@/serializers/userSerializer';
import { isAuthorized } from '@/helpers';
import { Errors } from '@/utils';

export default {
    login: async (req: Request, res: Response): Promise<void> => {
        const { username, password }: { username: string; password: string } =
            loginSchema.parse(req.body);
        const tenantSku: string = req.tenant.sku;

        const user: any = await authService.authenticate({
            username,
            password,
            tenantSku,
        });

        const { accessToken } = await sessionService.setSession({
            user,
            tenantSku,
            res,
        });

        res.json({
            access_token: accessToken,
            user: serializeUser(user),
        });
    },
    refresh: async (req: Request, res: Response): Promise<void> => {
        isAuthorized(req); // Throws exception if not authorized

        const refreshToken = req.cookies['refresh_token'];
        const tenantSku: string = req.tenant.sku;

        if (!refreshToken) {
            throw new Errors.UnauthorizedError('Refresh token missing');
        }

        const { accessToken, refreshToken: newRefreshToken } =
            await sessionService.refreshSession({
                user: req.user as ISessionUserParam,
                oldRefreshToken: refreshToken,
                tenantSku,
                res,
            });

        res.json({
            access_token: accessToken,
        });
    },
    logout: async (req: Request, res: Response): Promise<void> => {
        isAuthorized(req); // Throws exception if not authorized

        const refreshToken = req.cookies['refresh_token'];

        if (!refreshToken) {
            throw new Errors.UnauthorizedError('Refresh token missing');
        }

        await sessionService.revokeSession({ refreshToken, res });
        logger.info(`User with ID: ${req.user.id} successfully logged out`);

        res.status(204).json();
    },
};
