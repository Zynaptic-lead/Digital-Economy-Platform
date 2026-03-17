import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SkillsService } from './skills.service';
import { CreateSkillProfileDto } from './dto/create-skill-profile.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('skills')
@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create skill profile' })
  create(@Body() createSkillDto: CreateSkillProfileDto) {
    return this.skillsService.create(createSkillDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all skill profiles' })
  findAll() {
    return this.skillsService.findAll();
  }

  // ADD THIS MISSING ROUTE
  @Get('user/:userId')
  @ApiOperation({ summary: 'Get skills by user ID' })
  findByUser(@Param('userId') userId: string) {
    return this.skillsService.findByUser(parseInt(userId, 10));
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

  @Get('statistics')
  @ApiOperation({ summary: 'Get skill statistics' })
  getStatistics() {
    return this.skillsService.getStatistics();
  }

  @Get('top/:limit')
  @ApiOperation({ summary: 'Get top skills' })
  getTopSkills(@Param('limit') limit: string) {
    return this.skillsService.getTopSkills(parseInt(limit, 10));
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update skill profile' })
  update(@Param('id') id: string, @Body() updateData: Partial<CreateSkillProfileDto>) {
    return this.skillsService.update(parseInt(id, 10), updateData);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete skill profile' })
  remove(@Param('id') id: string) {
    return this.skillsService.remove(parseInt(id, 10));
  }
}