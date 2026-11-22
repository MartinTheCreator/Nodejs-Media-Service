import type { Request, Response, NextFunction } from 'express';
import TokenService from '@/services/tokenService';
import Errors from '@/utils/errors';
import type { IAccessToken } from '@/types/tokens';

const verifyAuth = (req: Request, res: Response, next: NextFunction) => {
    const {
        authorization: authHeader,
    }: { authorization?: string | undefined } = req.headers;

    if (!authHeader || !authHeader.startsWith('Bearer')) {
        throw new Errors.UnauthorizedError('Not Authorized');
    }

    const accessToken: string | undefined = authHeader.split(' ')[1];

    if (!accessToken) {
        throw new Errors.UnauthorizedError('Missing Auth Token');
    }

    try {
        const decoded: IAccessToken = TokenService.verifyToken(
            accessToken,
        ) as IAccessToken;

        // Not needed
        if (!decoded.sub || !decoded.role) {
            throw new Errors.UnauthorizedError('Params missing from token');
        }

        req.user = {
            id: decoded.sub,
            role: decoded.role,
        } as {
            id: string;
            role: string;
        };
    } catch (err) {
        throw new Errors.UnauthorizedError('Token expired');
    }

    next();
};

export { verifyAuth };
