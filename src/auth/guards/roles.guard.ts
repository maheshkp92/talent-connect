import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserType } from '../schemas/user.schema';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Retrieve the required roles metadata from the handler or controller class
    const requiredRoles = this.reflector.getAllAndOverride<UserType[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no roles are explicitly defined on the endpoint, allow unrestricted access
    if (!requiredRoles) {
      return true;
    }

    // 2. Extract the user object from the HTTP request context
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Populated by your JwtAuthGuard

    if (!user) {
      throw new ForbiddenException('User authentication context not found.');
    }

    // 3. Verify if the user's role matches any of the required route roles
    const hasRole = requiredRoles.includes(user.userType);
    if (!hasRole) {
      throw new ForbiddenException(
        `Access denied. Requires one of the following roles: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
