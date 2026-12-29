import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

const SL_PHONE_REGEX = /^(?:\+94|94|0)?7[0-9]{8}$|^(?:\+94|94|0)?[1-9][0-9]{8}$/;

export class RegisterDto {
  @ApiProperty({ example: 'Kasun Perera' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName: string;

  @ApiProperty({ example: 'kasun@example.com' })
  @IsEmail()
  @MaxLength(160)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/[A-Za-z]/, { message: 'Password must include at least one letter' })
  @Matches(/[0-9]/, { message: 'Password must include at least one number' })
  password: string;

  @ApiPropertyOptional({ example: '0771234567' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value === '' ? undefined : typeof value === 'string' ? value.trim() : value))
  @Matches(SL_PHONE_REGEX, { message: 'Enter a valid Sri Lankan phone number' })
  phone?: string;

  @ApiProperty({ enum: ['SEEKER', 'OWNER'], default: 'SEEKER' })
  @IsIn(['SEEKER', 'OWNER'])
  role: 'SEEKER' | 'OWNER' = 'SEEKER';
}

export class LoginDto {
  @ApiProperty({ example: 'kasun@example.com' })
  @IsEmail()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'kasun@example.com' })
  @IsEmail()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty()
  @IsString()
  @MinLength(16)
  token: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/[A-Za-z]/, { message: 'Password must include at least one letter' })
  @Matches(/[0-9]/, { message: 'Password must include at least one number' })
  password: string;
}

export class VerifyEmailDto {
  @ApiProperty()
  @IsString()
  @MinLength(16)
  token: string;
}
