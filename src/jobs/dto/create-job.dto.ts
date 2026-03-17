import { IsString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateJobDto {
  @ApiProperty({ example: 2, description: 'Business user ID' })
  @IsNumber()
  userId: number;

  @ApiProperty({ example: 'Need Plumber', description: 'Job title' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Looking for experienced plumber for bathroom installation' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'Plumber', description: 'Required skill' })
  @IsString()
  skillRequired: string;

  @ApiProperty({ example: 'Ilorin South', description: 'Job location' })
  @IsString()
  location: string;

  @ApiProperty({ example: '₦50,000', required: false })
  @IsString()
  @IsOptional()
  salary?: string;

  @ApiProperty({ example: '08012345678' })
  @IsString()
  contactPhone: string;
}