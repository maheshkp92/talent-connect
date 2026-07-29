// auth/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { UserType } from '../schemas/user.schema';

// This key identifies our role metadata inside the reflector
export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserType[]) => SetMetadata(ROLES_KEY, roles);
