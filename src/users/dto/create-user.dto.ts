import { IsEmail, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'John Doe', description: 'Full name of the user' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'john@example.com', description: 'Email address' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '08012345678', description: 'Phone number' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'password123', description: 'Password (min 6 characters)' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ 
    example: 'youth', 
    enum: ['youth', 'business', 'admin'],
    default: 'youth',
    required: false 
  })
  @IsEnum(['youth', 'business', 'admin'])
  @IsOptional()
  role?: string;
}