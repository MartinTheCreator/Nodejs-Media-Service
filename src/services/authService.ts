import type { Request, Response } from 'express';
import TokenService from './tokenService';
import redisClient, { sessionKey } from '@/configs/redis';
import Errors from '@/utils/errors';

const setCredentials = async (id: string, res: Response) => {
    const tokenService = new TokenService();
    const { accessToken, refreshToken } = tokenService.generatePair({
        sub: id,
        role: 'user',
    });

    res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: process.env.DEV === 'dev' ? false : true,
        sameSite: 'strict',
        path: '/api/auth/refresh',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 Days
    });

    const isOk = await redisClient.set(
        sessionKey(TokenService.hashToken(refreshToken)),
        id,
        {
            EX: 7 * 24 * 60 * 60 * 1000, // 7 Days
            NX: true,
        },
    );

    if (!isOk) {
        throw new Errors.UnauthorizedError('Unauthorized');
    }

    return accessToken;
};

const login = async (
    id: string,
    res: Response,
): Promise<{ accessToken: string }> => {
    const accessToken = await setCredentials(id, res);

    return {
        accessToken,
    };
};

const refresh = async (
    oldRefreshToken: string,
    res: Response,
): Promise<{
    accessToken: string;
}> => {
    if (
        !(await redisClient.exists(
            sessionKey(TokenService.hashToken(oldRefreshToken)),
        ))
    ) {
        throw new Errors.UnauthorizedError('Invalid token');
    }

    //  Check Reuse (Theft Detection): Inspect record.used. If true, someone is replaying an old token—immediately delete the entire family:<familyId> chain in Redis, clear the cookie, and return 403 Forbidden.
    let decoded;

    try {
        decoded = TokenService.verifyToken(oldRefreshToken);
    } catch (e) {
        redisClient.del(sessionKey(TokenService.hashToken(oldRefreshToken)));
        throw new Errors.UnauthorizedError('');
    }

    const userId: string | undefined = decoded.sub as string | undefined;
    if (!userId) {
        throw new Errors.UnauthorizedError('Sub missing');
    }

    redisClient.del(sessionKey(TokenService.hashToken(oldRefreshToken)));
    const accessToken = await setCredentials(userId, res);

    return {
        accessToken,
    };
};

export default {
    login,
    refresh,
};
