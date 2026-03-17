import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SkillsService } from './skills.service';
import { CreateSkillProfileDto } from './dto/create-skill-profile.dto';
import { SkillProfile } from './entities/skill-profile.entity';

@ApiTags('skills')
@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create skill profile' })
  @ApiResponse({ status: 201, description: 'Skill profile created', type: SkillProfile })
  create(@Body() createSkillDto: CreateSkillProfileDto) {
    return this.skillsService.create(createSkillDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all skill profiles' })
  @ApiResponse({ status: 200, description: 'Return all skills', type: [SkillProfile] })
  findAll() {
    return this.skillsService.findAll();
  }

  @Get('skill/:skillName')
  @ApiOperation({ summary: 'Get profiles by skill name' })
  findBySkill(@Param('skillName') skillName: string) {
    return this.skillsService.findBySkill(skillName);
  }

  @Get('location/:location')
  @ApiOperation({ summary: 'Get profiles by location' })
  findByLocation(@Param('location') location: string) {
    return this.skillsService.findByLocation(location);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete skill profile' })
  remove(@Param('id') id: string) {
    return this.skillsService.remove(+id);
  }
}