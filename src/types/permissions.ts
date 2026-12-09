type MediaPermission =
    'media:read' | 'media:upload' | 'media:update' | 'media:delete';

type UsersPermission =
    'users:read' | 'users:create' | 'users:update' | 'users:delete';

type Permission = MediaPermission | UsersPermission;

export type { MediaPermission, UsersPermission, Permission };
