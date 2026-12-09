import { type Request, type Response, type NextFunction } from 'express';
import { type Role } from '@/configs';
import { type Permission } from '@/types/permissions';
import { permissionService } from '@/services';
import { Errors } from '@/utils';

const hasPermissionMiddleware =
    (permission: Permission) =>
    (req: Request, res: Response, next: NextFunction) => {
        if (!req.user?.role) {
            throw new Errors.UnauthorizedError('Role missing');
        }

        const role: Role = req.user.role as Role;

        if (!permissionService.hasPermission(role, permission)) {
            throw new Errors.UnauthorizedError('Incorrect permissions');
        }

        next();
    };

const hasAllPermissionsMiddleware =
    (...permissions: Permission[]) =>
    (req: Request, res: Response, next: NextFunction) => {
        if (!req.user?.role) {
            throw new Errors.UnauthorizedError('Role missing');
        }

        const role: Role = req.user.role as Role;

        if (!permissionService.hasAllPermissions(role, permissions)) {
            throw new Errors.UnauthorizedError('Incorrect permissions');
        }

        next();
    };

export { hasPermissionMiddleware, hasAllPermissionsMiddleware };
