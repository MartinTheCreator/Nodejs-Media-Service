import { ROLE_PERMISSIONS, ROLES, type Role } from '@/configs';
import { type Permission } from '@/types/permissions';

const VALID_ROLES = new Set(Object.values(ROLES));

const validateRole = (role: string): role is Role => {
    return VALID_ROLES.has(role as Role);
};

const hasPermission = (role: Role, permission: Permission): boolean => {
    if (!validateRole(role)) {
        throw new Error(`Invalid role: ${role}`);
    }
    return ROLE_PERMISSIONS[role].has(permission);
};

const hasAllPermissions = (role: Role, permissions: Permission[]): boolean => {
    if (!validateRole(role)) {
        throw new Error(`Invalid role: ${role}`);
    }
    return permissions.every((p) => hasPermission(role, p));
};

export default { hasPermission, hasAllPermissions };
