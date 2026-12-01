export enum SystemRole {
  USER = 'USER',
  COMMUNITY_LEADER = 'COMMUNITY_LEADER',
  CELL_LEADER = 'CELL_LEADER',
  MODERATOR = 'MODERATOR',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum PermissionSlug {
  // Posts & Content
  POST_CREATE = 'post:create',
  POST_EDIT_OWN = 'post:edit_own',
  POST_DELETE_OWN = 'post:delete_own',
  POST_DELETE_ANY = 'post:delete_any',

  // Comments
  COMMENT_CREATE = 'comment:create',
  COMMENT_DELETE_ANY = 'comment:delete_any',

  // Prayer
  PRAYER_CREATE = 'prayer:create',
  PRAYER_SUPPORT = 'prayer:support',

  // Communities
  COMMUNITY_CREATE = 'community:create',
  COMMUNITY_MANAGE = 'community:manage',
  COMMUNITY_MODERATE = 'community:moderate',

  // Cells
  CELL_CREATE = 'cell:create',
  CELL_MANAGE = 'cell:manage',
  CELL_ATTENDANCE = 'cell:attendance',

  // Moderation
  MODERATION_REVIEW = 'moderation:review',
  MODERATION_APPLY = 'moderation:apply',

  // Administration
  ADMIN_CONFIG = 'admin:config',
  ADMIN_AUDIT = 'admin:audit',
  ADMIN_USERS = 'admin:users',
  SUPERADMIN_ALL = 'superadmin:all',
}

export const ROLE_PERMISSIONS: Record<SystemRole, PermissionSlug[]> = {
  [SystemRole.USER]: [
    PermissionSlug.POST_CREATE,
    PermissionSlug.POST_EDIT_OWN,
    PermissionSlug.POST_DELETE_OWN,
    PermissionSlug.COMMENT_CREATE,
    PermissionSlug.PRAYER_CREATE,
    PermissionSlug.PRAYER_SUPPORT,
  ],
  [SystemRole.COMMUNITY_LEADER]: [
    PermissionSlug.POST_CREATE,
    PermissionSlug.POST_EDIT_OWN,
    PermissionSlug.POST_DELETE_OWN,
    PermissionSlug.COMMENT_CREATE,
    PermissionSlug.PRAYER_CREATE,
    PermissionSlug.PRAYER_SUPPORT,
    PermissionSlug.COMMUNITY_CREATE,
    PermissionSlug.COMMUNITY_MANAGE,
    PermissionSlug.COMMUNITY_MODERATE,
  ],
  [SystemRole.CELL_LEADER]: [
    PermissionSlug.POST_CREATE,
    PermissionSlug.POST_EDIT_OWN,
    PermissionSlug.POST_DELETE_OWN,
    PermissionSlug.COMMENT_CREATE,
    PermissionSlug.PRAYER_CREATE,
    PermissionSlug.PRAYER_SUPPORT,
    PermissionSlug.CELL_MANAGE,
    PermissionSlug.CELL_ATTENDANCE,
  ],
  [SystemRole.MODERATOR]: [
    PermissionSlug.POST_CREATE,
    PermissionSlug.POST_DELETE_ANY,
    PermissionSlug.COMMENT_DELETE_ANY,
    PermissionSlug.MODERATION_REVIEW,
    PermissionSlug.MODERATION_APPLY,
  ],
  [SystemRole.ADMIN]: [
    PermissionSlug.POST_CREATE,
    PermissionSlug.POST_DELETE_ANY,
    PermissionSlug.COMMENT_DELETE_ANY,
    PermissionSlug.COMMUNITY_MANAGE,
    PermissionSlug.CELL_MANAGE,
    PermissionSlug.MODERATION_REVIEW,
    PermissionSlug.MODERATION_APPLY,
    PermissionSlug.ADMIN_CONFIG,
    PermissionSlug.ADMIN_AUDIT,
    PermissionSlug.ADMIN_USERS,
  ],
  [SystemRole.SUPER_ADMIN]: Object.values(PermissionSlug),
};
