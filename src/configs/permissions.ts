import {
    type MediaPermission,
    type UsersPermission,
    type Permission,
} from '@/types/permissions';

const ROLES = {
    ADMIN: 'admin',
    EDITOR: 'editor',
    VIEWER: 'viewer',
} as const;

type Role = (typeof ROLES)[keyof typeof ROLES];

const viewerPermissions: MediaPermission[] = ['media:read'];
const editorPermissions: MediaPermission[] = [
    ...viewerPermissions,
    'media:upload',
    'media:update',
];
const usersPermissions: UsersPermission[] = [
    'users:read',
    'users:create',
    'users:update',
    'users:delete',
];

const adminPermissions: Permission[] = [
    ...editorPermissions,
    ...usersPermissions,
];

const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
    [ROLES.VIEWER]: new Set(viewerPermissions),
    [ROLES.EDITOR]: new Set(editorPermissions),
    [ROLES.ADMIN]: new Set(adminPermissions),
};

export { type Role, ROLES, ROLE_PERMISSIONS };
