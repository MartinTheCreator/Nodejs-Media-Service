type ViewerPermission = 'media:read' | 'users:read:self' | 'users:update:self' | 'tenant:read:self';

type MediaPermission =
    'media:read' | 'media:upload' | 'media:update' | 'media:delete';

type UsersPermission =
    'users:read' | 'users:create' | 'users:update' | 'users:delete';

type TenantPermission =
    'tenant:read' | 'tenant:create' | 'tenant:update' | 'tenant:delete' | 'tenant:read:self';

type Permission = MediaPermission | UsersPermission | ViewerPermission | TenantPermission;

export type { MediaPermission, UsersPermission, TenantPermission, Permission, ViewerPermission };
