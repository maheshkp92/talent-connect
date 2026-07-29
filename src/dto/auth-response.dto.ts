import { UserDocument } from 'src/auth/schemas/user.schema';

export class AuthResponseDto {
  user!: UserDocument;
  token!: string;
}
