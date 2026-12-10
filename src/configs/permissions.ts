import type {
    MediaPermission,
    UsersPermission,
    TenantPermission,
    Permission,
    ViewerPermission,
} from '@/types/permissions';

const ROLES = {
    ADMIN: 'admin',
    EDITOR: 'editor',
    VIEWER: 'viewer',
} as const;

type Role = (typeof ROLES)[keyof typeof ROLES];

const viewerPermissions: ViewerPermission[] = [
    'media:read',
    'users:read:self',
    'users:update:self',
    'tenant:read:self',
];

const editorPermissions: (ViewerPermission | MediaPermission)[] = [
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

const tenantPermissions: TenantPermission[] = [
    'tenant:read',
    'tenant:create',
    'tenant:update',
    'tenant:delete',
];

const adminPermissions: Permission[] = [
    ...editorPermissions,
    ...usersPermissions,
    ...tenantPermissions,
];

const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
    [ROLES.VIEWER]: new Set(viewerPermissions),
    [ROLES.EDITOR]: new Set(editorPermissions),
    [ROLES.ADMIN]: new Set(adminPermissions),
};

export { type Role, ROLES, ROLE_PERMISSIONS };
