import { IsString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBusinessDto {
  @ApiProperty({ example: 2 })
  @IsNumber()
  userId: number;

  @ApiProperty({ example: 'ABC Construction' })
  @IsString()
  businessName: string;

  @ApiProperty({ example: 'Construction' })
  @IsString()
  category: string;

  @ApiProperty({ example: 'Ilorin South' })
  @IsString()
  location: string;

  @ApiProperty({ example: '08012345678' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'We build houses and do renovations' })
  @IsString()
  description: string;

  @ApiProperty({ required: false, example: 'https://example.com/logo.jpg' })
  @IsString()
  @IsOptional()
  image?: string;
}