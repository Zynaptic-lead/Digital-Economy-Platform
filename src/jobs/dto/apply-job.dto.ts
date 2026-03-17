import { IsNumber, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyJobDto {
  @ApiProperty({ example: 1, description: 'Youth user ID' })
  @IsNumber()
  userId: number;

  @ApiProperty({ example: 'I have 5 years experience', required: false })
  @IsString()
  @IsOptional()
  message?: string;
}