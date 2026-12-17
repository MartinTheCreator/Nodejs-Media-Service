import { type Request } from 'express';
import Errors from '@/utils/errors';

const isAuthorized = (req: Request, withError: boolean = true): boolean => {
    if (withError && req.user?.id === undefined) {
        throw new Errors.UnauthorizedError('Not authorized');
    }

    return !!req.user?.id;
};

export { isAuthorized };
