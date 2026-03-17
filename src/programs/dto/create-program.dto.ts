import { IsString, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProgramDto {
  @ApiProperty({ example: 'Youth ICT Training 2026' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Free 3-month ICT training for youth' })
  @IsString()
  description: string;

  @ApiProperty({ example: '2026-04-30' })
  @IsDateString()
  deadline: string;

  @ApiProperty({ example: 'Certificate, Laptop, Startup Grant' })
  @IsString()
  benefits: string;

  @ApiProperty({ example: '18-35 years, Ilorin South resident' })
  @IsString()
  eligibility: string;
}