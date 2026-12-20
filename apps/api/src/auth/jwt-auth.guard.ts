import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../public.decorator.js';
import { IS_REFRESH_AUTH_KEY } from './refresh-auth.decorator.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const isPublic =
      Reflect.getMetadata(IS_PUBLIC_KEY, context.getHandler()) ||
      Reflect.getMetadata(IS_PUBLIC_KEY, context.getClass());
    if (isPublic) {
      return true;
    }

    // Routes authenticated by the refresh token are handled by JwtRefreshGuard.
    const isRefreshAuth =
      Reflect.getMetadata(IS_REFRESH_AUTH_KEY, context.getHandler()) ||
      Reflect.getMetadata(IS_REFRESH_AUTH_KEY, context.getClass());
    if (isRefreshAuth) {
      return true;
    }

    return super.canActivate(context);
  }
}
