import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { ApplyJobDto } from './dto/apply-job.dto';
import { Job } from './entities/job.entity';
import { JobApplication } from './entities/job-application.entity';

@ApiTags('jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Post a new job' })
  @ApiResponse({ status: 201, description: 'Job posted', type: Job })
  create(@Body() createJobDto: CreateJobDto) {
    return this.jobsService.create(createJobDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all jobs' })
  @ApiResponse({ status: 200, description: 'Return all jobs', type: [Job] })
  findAll() {
    return this.jobsService.findAll();
  }

  @Get('open')
  @ApiOperation({ summary: 'Get all open jobs' })
  getOpenJobs() {
    return this.jobsService.findOpenJobs();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get job by ID' })
  @ApiResponse({ status: 200, description: 'Return job', type: Job })
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(+id);
  }

  @Post(':id/apply')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Apply for a job' })
  @ApiResponse({ status: 201, description: 'Application submitted', type: JobApplication })
  apply(@Param('id') id: string, @Body() applyDto: ApplyJobDto) {
    return this.jobsService.apply(+id, applyDto);
  }

  @Get(':id/applications')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all applications for a job' })
  getApplications(@Param('id') id: string) {
    return this.jobsService.getApplications(+id);
  }

  @Patch('applications/:id/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update application status' })
  updateApplicationStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.jobsService.updateApplicationStatus(+id, status);
  }
}