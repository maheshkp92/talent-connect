import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { UserType } from '../../auth/schemas/user.schema';

@Injectable()
export class ProfilePayloadInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Populated by your JwtAuthGuard
    const body = request.body;

    if (!user) {
      return next.handle();
    }

    // Rule 1: A mentee cannot fill out mentor fields
    if (user.userType === UserType.MENTEE && body.mentorSkills) {
      throw new BadRequestException(
        'Mentees are not allowed to configure mentor skills.',
      );
    }

    // Rule 2: A mentor cannot fill out mentee fields
    if (user.userType === UserType.MENTOR && body.menteeInterests) {
      throw new BadRequestException(
        'Mentors are not allowed to configure mentee interests.',
      );
    }

    return next.handle();
  }
}
