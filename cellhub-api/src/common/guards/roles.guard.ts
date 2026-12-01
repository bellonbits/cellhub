import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, PERMISSIONS_KEY } from '../decorators/roles.decorator';
import { SystemRole, PermissionSlug, ROLE_PERMISSIONS } from '../../shared/constants/roles.constants';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<SystemRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const requiredPermissions = this.reflector.getAllAndOverride<PermissionSlug[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles && !requiredPermissions) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      throw new ForbiddenException('Access denied. Authentication required.');
    }

    // Extract user roles
    const userRoleNames: string[] = user.userRoles?.map((ur: any) => ur.role?.name) || [];

    // SUPER_ADMIN has unconditional access
    if (userRoleNames.includes(SystemRole.SUPER_ADMIN)) {
      return true;
    }

    // Check required roles
    if (requiredRoles && requiredRoles.length > 0) {
      const hasRole = requiredRoles.some((role) => userRoleNames.includes(role));
      if (!hasRole) {
        throw new ForbiddenException(
          `Insufficient permissions. Required one of roles: [${requiredRoles.join(', ')}]`,
        );
      }
    }

    // Check required permissions
    if (requiredPermissions && requiredPermissions.length > 0) {
      // Collect all permissions assigned through user roles
      const userPermissions = new Set<string>();

      for (const roleName of userRoleNames) {
        const defaultPerms = ROLE_PERMISSIONS[roleName as SystemRole] || [];
        defaultPerms.forEach((p) => userPermissions.add(p));
      }

      // Also add explicit DB-assigned permissions
      user.userRoles?.forEach((ur: any) => {
        ur.role?.rolePerms?.forEach((rp: any) => {
          if (rp.permission?.slug) {
            userPermissions.add(rp.permission.slug);
          }
        });
      });

      const hasAllPermissions = requiredPermissions.every((perm) => userPermissions.has(perm));
      if (!hasAllPermissions) {
        throw new ForbiddenException(
          `Insufficient permissions. Missing required permissions: [${requiredPermissions.join(', ')}]`,
        );
      }
    }

    return true;
  }
}
