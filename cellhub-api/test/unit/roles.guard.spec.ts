import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../../src/common/guards/roles.guard';
import { ROLES_KEY, PERMISSIONS_KEY } from '../../src/common/decorators/roles.decorator';
import { SystemRole, PermissionSlug } from '../../src/shared/constants/roles.constants';
import { ForbiddenException } from '@nestjs/common';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  const createMockContext = (user: any): any => ({
    getHandler: () => {},
    getClass: () => {},
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  });

  it('should allow access when no roles or permissions are required', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(null);
    const ctx = createMockContext({ userRoles: [] });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should grant unconditional access to SUPER_ADMIN', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: string) => {
      if (key === ROLES_KEY) return [SystemRole.ADMIN];
      return null;
    });
    const ctx = createMockContext({
      userRoles: [{ role: { name: SystemRole.SUPER_ADMIN } }],
    });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should allow user possessing the required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: string) => {
      if (key === ROLES_KEY) return [SystemRole.CELL_LEADER];
      return null;
    });
    const ctx = createMockContext({
      userRoles: [{ role: { name: SystemRole.CELL_LEADER } }],
    });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should throw ForbiddenException if user lacks the required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: string) => {
      if (key === ROLES_KEY) return [SystemRole.CELL_LEADER];
      return null;
    });
    const ctx = createMockContext({
      userRoles: [{ role: { name: SystemRole.USER } }],
    });
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
