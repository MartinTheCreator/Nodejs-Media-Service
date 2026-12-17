import { IUserContext } from './user';
import { ITenantContext } from './tenant';

declare global {
    namespace Express {
        interface Request {
            user: IUserContext;
            tenant: ITenantContext;
        }
    }
}

export {};
