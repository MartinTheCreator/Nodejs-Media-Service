import type { Request, Response, NextFunction } from 'express';
import TokenService from '@/services/tokenService';
import Errors from '@/utils/errors';
import type { IAccessToken } from '@/types/tokens';

const verifyAuth = (req: Request, res: Response, next: NextFunction) => {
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
        const decoded: IAccessToken = TokenService.verifyToken(
            accessToken,
        ) as IAccessToken;

        if (!decoded.sub || req.tenant.sku !== decoded.tenantSku) {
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
        throw new Errors.UnauthorizedError('Invalid token');
    }

    next();
};

export { verifyAuth };
