import type { Request, Response, NextFunction } from 'express';
import tokenService from '@/services/tokenService';
import Errors from '@/utils/errors';
import type { IAccessToken } from '@/types/tokens';
import type { ISessionUserParam } from '@/types/session';
import redisClient, { sessionKey } from '@/configs/redis';

const verifyAuth = (req: Request, res: Response, next: NextFunction): void => {
    const {
        authorization: authHeader,
    }: { authorization?: string | undefined } = req.headers;

    if (!authHeader || !authHeader.startsWith('Bearer')) {
        throw new Errors.UnauthorizedError('Not authorized');
    }

    const accessToken: string | undefined = authHeader.split(' ')[1];
    if (!accessToken) {
        throw new Errors.UnauthorizedError('Missing token');
    }

    try {
        const decoded: IAccessToken =
            tokenService.verifyAccessToken(accessToken);

        if (!decoded.sub || req.tenant?.sku !== decoded.tenantSku) {
            const message: string = !decoded.sub
                ? 'Params missing from token'
                : 'Access denied for this workspace';
            throw new Errors.UnauthorizedError(message);
        }

        const userId = Number(decoded.sub);
        if (Number.isNaN(userId)) {
            throw new Errors.UnauthorizedError('Invalid token subject');
        }
        req.user = {
            id: userId,
            role: decoded.role,
            status: decoded.status,
        } as ISessionUserParam;
    } catch (err) {
        throw new Errors.UnauthorizedError('Invalid token');
    }

    next();
};

const verifyRefreshAuth = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    const refreshToken: string = req.cookies['refresh_token'];

    if (!refreshToken) {
        throw new Errors.UnauthorizedError('Missing refresh token');
    }

    try {
        tokenService.verifyRefreshToken(refreshToken); // Check if valid, otherwise throw error

        const redisKey = sessionKey(tokenService.hashToken(refreshToken));
        const cached = await redisClient.hGetAll(redisKey);

        if (!cached) {
            throw new Error('Invalid refresh token');
        }

        if (req.tenant?.sku !== cached.tenantSku) {
            throw new Errors.UnauthorizedError(
                'Access denied for this workspace',
            );
        }

        req.user = {
            id: Number(cached.userId),
            role: cached.role,
            status: cached.status,
        } as ISessionUserParam;
    } catch (err) {
        throw new Errors.UnauthorizedError('Invalid refresh token');
    }

    next();
};

export { verifyAuth, verifyRefreshAuth };
