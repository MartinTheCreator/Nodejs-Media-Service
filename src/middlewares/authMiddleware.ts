import type { Request, Response, NextFunction } from 'express';
import TokenService from '@/services/tokenService';
import Errors from '@/utils/errors';
import type { IAccessToken } from '@/types/tokens';
import type { ISessionUserParam } from '@/types/session';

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
        const tokenService = new TokenService();
        const decoded: IAccessToken = tokenService.verifyAccessToken(accessToken);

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

export { verifyAuth };
