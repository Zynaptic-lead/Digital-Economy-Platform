import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsersService } from '../users/users.service';
import { JobsService } from '../jobs/jobs.service';
import { SkillsService } from '../skills/skills.service';
import { ProgramsService } from '../programs/programs.service';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@ApiBearerAuth()
export class AdminController {
  constructor(
    private usersService: UsersService,
    private jobsService: JobsService,
    private skillsService: SkillsService,
    private programsService: ProgramsService,
  ) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard statistics' })
  async getDashboard() {
    const users = await this.usersService.getUserStatistics();
    const jobs = await this.jobsService.getJobStatistics();
    const skills = await this.skillsService.getStatistics();
    
    return {
      success: true,
      message: 'Dashboard data retrieved',
      data: {
        users: users.data,
        jobs: jobs,
        skills: skills,
      },
    };
  }

  @Get('recent-activities')
  @ApiOperation({ summary: 'Get recent platform activities' })
  async getRecentActivities() {
    const recentUsers = await this.usersService.findAll({ limit: 5 });
    const recentJobs = await this.jobsService.getRecentJobs(5);
    
    return {
      success: true,
      message: 'Recent activities retrieved',
      data: {
        recentUsers: recentUsers.data,
        recentJobs: recentJobs,
      },
    };
  }
}