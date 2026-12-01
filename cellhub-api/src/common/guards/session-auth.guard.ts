import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SessionService } from '../../modules/sessions/session.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionService: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const sessionToken = request.cookies?.cellhub_session;

    if (!sessionToken) {
      if (isPublic) return true;
      throw new UnauthorizedException('Authentication required. Session cookie missing.');
    }

    try {
      const { session, user } = await this.sessionService.validateSession(sessionToken);
      request.user = user;
      request.session = session;
      request.rawSessionToken = sessionToken;
      return true;
    } catch (error) {
      if (isPublic) return true;
      throw error;
    }
  }
}
