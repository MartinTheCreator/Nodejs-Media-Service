import { ROLE_PERMISSIONS, type Role } from '@/configs';
import { type Permission } from '@/types/permissions';

const hasPermission = (role: Role, permission: Permission): boolean => {
    return ROLE_PERMISSIONS[role].has(permission);
};

const hasAllPermissions = (role: Role, permissions: Permission[]): boolean => {
    return permissions.every((p) => hasPermission(role, p));
};

export default { hasPermission, hasAllPermissions };
