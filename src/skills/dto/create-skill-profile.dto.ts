import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSkillProfileDto {
  @ApiProperty({ example: 1, description: 'User ID' })
  @IsNumber()
  userId: number;

  @ApiProperty({ example: 'Plumber', description: 'Skill name' })
  @IsString()
  skillName: string;

  @ApiProperty({ example: 3, description: 'Years of experience' })
  @IsNumber()
  @Min(0)
  @Max(50)
  experienceYears: number;

  @ApiProperty({ example: 'Ilorin South', description: 'Location' })
  @IsString()
  location: string;

  @ApiProperty({ example: 'https://example.com/portfolio', required: false })
  @IsString()
  @IsOptional()
  portfolioUrl?: string;
}