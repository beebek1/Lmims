import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Gabisa } from './entity/gabisa.entity.js';
import { Family } from './entity/family.entity.js';
import { Role } from './entity/role.entity.js';
import { Village } from './entity/village.entity.js';
import { User } from './entity/user.entity.js';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { AuthCredentials } from '../auth/entity/auth-credentials.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Gabisa,
      Family,
      Role,
      Village,
      User,
      AuthCredentials,
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
