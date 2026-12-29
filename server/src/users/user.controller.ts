import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Search,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  registerUser(@Body() createUserDto: CreateUserDto) {
    return {
      data: this.userService.registerUser(createUserDto),
      message: 'Member Registered Successfully',
    };
  }

  @Get('dashboard')
  getDashboardStats() {
    return this.userService.getDashboardStats();
  }

  @Get('registration-options')
  getRegistrationOptions() {
    return this.userService.getRegistrationOptions();
  }

  @Get('user')
  getUser(@Query('memberId') memberId: string) {
    return this.userService.getUser(memberId);
  }

  @Get('find-users')
  findUsers(@Query('search') search: string) {
    return this.userService.findUsers(search);
  }

  @Patch(':memberId')
  updateUser(
    @Param('memberId') memberId: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return {
      data: this.userService.updateUser(memberId, updateUserDto),
      message: 'Member Profile Updated Successfully',
    };
  }

  @Put('update-role')
  updateRole(
    @Query('memberId') memberId: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.userService.updateRole(memberId, updateRoleDto.roleId);
  }
}
