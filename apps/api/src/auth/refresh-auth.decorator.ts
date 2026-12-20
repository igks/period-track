import { SetMetadata } from '@nestjs/common';

export const IS_REFRESH_AUTH_KEY = 'isRefreshAuth';

/**
 * Marks a route as authenticated by the refresh token (httpOnly cookie) instead
 * of the access token. The global access-token guard skips it; the route must
 * still apply JwtRefreshGuard to validate the refresh token.
 */
export const RefreshAuth = () => SetMetadata(IS_REFRESH_AUTH_KEY, true);
