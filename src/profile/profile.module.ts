import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { ProfileController } from './profile.controller';
import { User, UserSchema } from 'src/auth/schemas/user.schema';
// import { User, UserSchema } from './schemas/user.schema';

@Module({
  controllers: [ProfileController],
})
export class ProfileModule {}
