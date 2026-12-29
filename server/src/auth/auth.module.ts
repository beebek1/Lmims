import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthCredentials } from './entity/auth-credentials.entity.js';
import { User } from '../users/entity/user.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([AuthCredentials, User])],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
