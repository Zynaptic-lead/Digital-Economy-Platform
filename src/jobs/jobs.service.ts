import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Job } from './entities/job.entity';
import { JobApplication } from './entities/job-application.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { ApplyJobDto } from './dto/apply-job.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class JobsService {
  constructor(
    @InjectRepository(Job)
    private jobRepository: Repository<Job>,
    @InjectRepository(JobApplication)
    private applicationRepository: Repository<JobApplication>,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
  ) {}

  async create(createJobDto: CreateJobDto): Promise<Job> {
    const userResponse = await this.usersService.findOne(createJobDto.userId);
    if (!userResponse || !userResponse.data) {
      throw new NotFoundException(`User with ID ${createJobDto.userId} not found`);
    }

    const user = userResponse.data;

    if (user.role !== 'business' && user.role !== 'admin') {
      throw new BadRequestException('Only businesses can post jobs');
    }

    const job = this.jobRepository.create({
      userId: createJobDto.userId,
      title: createJobDto.title,
      description: createJobDto.description,
      skillRequired: createJobDto.skillRequired,
      location: createJobDto.location,
      salary: createJobDto.salary,
      contactPhone: createJobDto.contactPhone,
      status: 'open',
    });

    return this.jobRepository.save(job);
  }

  async findAll(): Promise<Job[]> {
    return this.jobRepository.find({
      relations: ['user', 'applications'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Job> {
    const job = await this.jobRepository.findOne({
      where: { id },
      relations: ['user', 'applications', 'applications.user'],
    });

    if (!job) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }

    return job;
  }

  async findByBusiness(userId: number): Promise<Job[]> {
    const userResponse = await this.usersService.findOne(userId);
    if (!userResponse || !userResponse.data) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return this.jobRepository.find({
      where: { userId },
      relations: ['applications'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOpenJobs(): Promise<Job[]> {
    return this.jobRepository.find({
      where: { status: 'open' },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findBySkill(skillRequired: string): Promise<Job[]> {
    return this.jobRepository
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.user', 'user')
      .leftJoinAndSelect('job.applications', 'applications')
      .where('LOWER(job.skillRequired) LIKE LOWER(:skill)', { 
        skill: `%${skillRequired}%` 
      })
      .andWhere('job.status = :status', { status: 'open' })
      .orderBy('job.createdAt', 'DESC')
      .getMany();
  }

  async findByLocation(location: string): Promise<Job[]> {
    return this.jobRepository
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.user', 'user')
      .where('LOWER(job.location) LIKE LOWER(:location)', { 
        location: `%${location}%` 
      })
      .andWhere('job.status = :status', { status: 'open' })
      .orderBy('job.createdAt', 'DESC')
      .getMany();
  }

  async searchJobs(searchTerm: string): Promise<Job[]> {
    return this.jobRepository
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.user', 'user')
      .where('LOWER(job.title) LIKE LOWER(:term)', { term: `%${searchTerm}%` })
      .orWhere('LOWER(job.description) LIKE LOWER(:term)', { term: `%${searchTerm}%` })
      .orWhere('LOWER(job.skillRequired) LIKE LOWER(:term)', { term: `%${searchTerm}%` })
      .andWhere('job.status = :status', { status: 'open' })
      .orderBy('job.createdAt', 'DESC')
      .getMany();
  }

  async updateJob(id: number, updateData: Partial<CreateJobDto>): Promise<Job> {
    const job = await this.findOne(id);
    
    if (updateData.userId && updateData.userId !== job.userId) {
      const userResponse = await this.usersService.findOne(updateData.userId);
      if (!userResponse || !userResponse.data) {
        throw new NotFoundException(`User with ID ${updateData.userId} not found`);
      }
    }

    Object.assign(job, updateData);
    return this.jobRepository.save(job);
  }

  async closeJob(id: number): Promise<Job> {
    const job = await this.findOne(id);
    job.status = 'closed';
    return this.jobRepository.save(job);
  }

  async deleteJob(id: number): Promise<{ message: string }> {
    const job = await this.findOne(id);
    
    await this.applicationRepository.delete({ jobId: id });
    await this.jobRepository.remove(job);
    return { message: `Job with ID ${id} deleted successfully` };
  }

  async apply(jobId: number, applyDto: ApplyJobDto): Promise<JobApplication> {
    const job = await this.findOne(jobId);
    if (job.status !== 'open') {
      throw new BadRequestException('This job is no longer accepting applications');
    }

    const userResponse = await this.usersService.findOne(applyDto.userId);
    if (!userResponse || !userResponse.data) {
      throw new NotFoundException(`User with ID ${applyDto.userId} not found`);
    }

    const user = userResponse.data;

    if (user.role !== 'youth') {
      throw new BadRequestException('Only youth can apply for jobs');
    }

    const existingApplication = await this.applicationRepository.findOne({
      where: {
        jobId,
        userId: applyDto.userId,
      },
    });

    if (existingApplication) {
      throw new BadRequestException('You have already applied for this job');
    }

    const application = this.applicationRepository.create({
      jobId,
      userId: applyDto.userId,
      message: applyDto.message || '',
      status: 'pending',
    });

    return this.applicationRepository.save(application);
  }

  async getApplications(jobId: number): Promise<JobApplication[]> {
    const job = await this.findOne(jobId);
    
    return this.applicationRepository.find({
      where: { jobId },
      relations: ['user'],
      order: { appliedAt: 'DESC' },
    });
  }

  async getUserApplications(userId: number): Promise<JobApplication[]> {
    const userResponse = await this.usersService.findOne(userId);
    if (!userResponse || !userResponse.data) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return this.applicationRepository.find({
      where: { userId },
      relations: ['job', 'job.user'],
      order: { appliedAt: 'DESC' },
    });
  }

  async getApplicationById(id: number): Promise<JobApplication> {
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['job', 'user'],
    });

    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    return application;
  }

  async updateApplicationStatus(id: number, status: string): Promise<JobApplication> {
    const application = await this.getApplicationById(id);
    
    const validStatuses = ['pending', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Status must be one of: ${validStatuses.join(', ')}`);
    }

    application.status = status;
    return this.applicationRepository.save(application);
  }

  async withdrawApplication(id: number, userId: number): Promise<{ message: string }> {
    const application = await this.getApplicationById(id);
    
    if (application.userId !== userId) {
      throw new BadRequestException('You can only withdraw your own applications');
    }

    await this.applicationRepository.remove(application);
    return { message: 'Application withdrawn successfully' };
  }

  async getJobStatistics(): Promise<any> {
    const totalJobs = await this.jobRepository.count();
    const openJobs = await this.jobRepository.count({ where: { status: 'open' } });
    const closedJobs = await this.jobRepository.count({ where: { status: 'closed' } });
    
    const totalApplications = await this.applicationRepository.count();
    const pendingApplications = await this.applicationRepository.count({ 
      where: { status: 'pending' } 
    });
    const acceptedApplications = await this.applicationRepository.count({ 
      where: { status: 'accepted' } 
    });

    const jobsBySkill = await this.jobRepository
      .createQueryBuilder('job')
      .select('job.skillRequired', 'skill')
      .addSelect('COUNT(job.id)', 'count')
      .where('job.status = :status', { status: 'open' })
      .groupBy('job.skillRequired')
      .orderBy('count', 'DESC')
      .limit(5)
      .getRawMany();

    return {
      jobs: {
        total: totalJobs,
        open: openJobs,
        closed: closedJobs,
      },
      applications: {
        total: totalApplications,
        pending: pendingApplications,
        accepted: acceptedApplications,
      },
      topSkills: jobsBySkill,
    };
  }

  async getRecentJobs(limit: number = 10): Promise<Job[]> {
    return this.jobRepository.find({
      where: { status: 'open' },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getJobsPostedBetween(startDate: Date, endDate: Date): Promise<Job[]> {
    return this.jobRepository.find({
      where: {
        createdAt: Between(startDate, endDate),
      },
      order: { createdAt: 'DESC' },
    });
  }
}