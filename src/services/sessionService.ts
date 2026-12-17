import { type Response } from 'express';
import redisClient, { sessionKey } from '@/configs/redis';

import tokenService from './tokenService';
import Errors from '@/utils/errors';
import { type ISessionUserParam } from '@/types/session';

const setSession = async ({
    user,
    tenantSku,
    res,
}: {
    user: ISessionUserParam;
    tenantSku: string;
    res: Response;
}): Promise<{ accessToken: string; refreshToken: string }> => {
    const { accessToken, refreshToken } = tokenService.generatePair({
        sub: String(user.id),
        tenantSku,
        role: user.role,
        status: user.status,
    });

    res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: process.env.DEV === 'true' ? false : true,
        sameSite: 'strict',
        path: '/api/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 Days
    });

    const redisKey = sessionKey(tokenService.hashToken(refreshToken));
    const isOk = await redisClient
        .multi()
        .hSet(redisKey, {
            userId: user.id,
            role: user.role,
            status: user.status,
            tenantSku,
        })
        .expire(redisKey, 7 * 24 * 60 * 60) // 7 Days (seconds for Redis)
        .exec();

    if (!isOk) {
        throw new Errors.UnauthorizedError('Unauthorized');
    }

    return {
        accessToken,
        refreshToken,
    };
};

const refreshSession = async ({
    user,
    oldRefreshToken,
    tenantSku,
    res,
}: {
    user: ISessionUserParam;
    oldRefreshToken: string;
    tenantSku: string;
    res: Response;
}): Promise<{ accessToken: string; refreshToken: string }> => {
    if (
        !(await redisClient.exists(
            sessionKey(tokenService.hashToken(oldRefreshToken)),
        ))
    ) {
        throw new Errors.UnauthorizedError('Invalid token');
    }

    let decoded;

    try {
        decoded = tokenService.verifyRefreshToken(oldRefreshToken);
    } catch (e) {
        redisClient.del(sessionKey(tokenService.hashToken(oldRefreshToken)));
        throw new Errors.UnauthorizedError('');
    }

    const userId: string | undefined = decoded.sub as string | undefined;
    if (!userId) {
        throw new Errors.UnauthorizedError('Sub missing');
    }

    if (String(user.id) !== userId) {
        throw new Errors.UnauthorizedError("User id doesn't match");
    }

    redisClient.del(sessionKey(tokenService.hashToken(oldRefreshToken)));
    const { accessToken, refreshToken } = await setSession({
        user,
        tenantSku,
        res,
    });

    return {
        accessToken,
        refreshToken,
    };
};

const revokeSession = async ({
    refreshToken,
    res,
}: {
    refreshToken: string;
    res: Response;
}): Promise<void> => {
    if (
        !(await redisClient.exists(
            sessionKey(tokenService.hashToken(refreshToken)),
        ))
    ) {
        throw new Errors.UnauthorizedError('Invalid token');
    }

    await redisClient.del(sessionKey(tokenService.hashToken(refreshToken)));

    res.clearCookie('refresh_token', {
        httpOnly: true,
        secure: process.env.DEV === 'true' ? false : true,
        sameSite: 'strict',
        path: '/api/auth',
    });
};

export default { setSession, refreshSession, revokeSession };
