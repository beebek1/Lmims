import { Optional } from '@nestjs/common';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsDateString,
  IsInt,
  IsEnum,
} from 'class-validator';
import { USState } from '../../common/enum/us-state.enum.js';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @Optional()
  profilePicture: string;

  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsDateString()
  dob: Date;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsEnum(USState)
  @IsNotEmpty()
  usState: USState;

  @IsString()
  @IsNotEmpty()
  usStreetAddress: string;

  @IsOptional()
  @IsString()
  @Optional()
  apartment?: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  zip: string;

  @IsString()
  @IsNotEmpty()
  villageName: string;

  @IsInt()
  gabisaId: number;

  @IsOptional()
  @IsInt()
  familyId?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  familyName?: string;
}
