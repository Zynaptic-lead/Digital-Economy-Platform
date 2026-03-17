import { IsString, IsInt, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSkillProfileDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  userId: number;

  @ApiProperty({ example: 'Plumber' })
  @IsString()
  skillName: string;

  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(0)
  @Max(50)
  experienceYears: number;

  @ApiProperty({ example: 'Ilorin South' })
  @IsString()
  location: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  portfolioUrl?: string;
}