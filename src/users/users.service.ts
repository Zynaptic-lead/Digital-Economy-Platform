import { Injectable, NotFoundException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SkillsService } from '../skills/skills.service';
import { JobsService } from '../jobs/jobs.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(forwardRef(() => SkillsService))
    private skillsService: SkillsService,
    @Inject(forwardRef(() => JobsService))
    private jobsService: JobsService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    await this.checkIfUserExists(createUserDto.email);

    const hashedPassword = await this.hashPassword(createUserDto.password);
    
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });
    
    const savedUser = await this.userRepository.save(user);
    
    return {
      success: true,
      message: 'Account created successfully. Please login to continue.',
      data: this.excludePassword(savedUser)
    };
  }

  async findAll(options?: { role?: string; page?: number; limit?: number }) {
    const query = this.userRepository.createQueryBuilder('user');
    
    if (options?.role) {
      query.where('user.role = :role', { role: options.role });
    }
    
    if (options?.page && options?.limit) {
      const skip = (options.page - 1) * options.limit;
      query.skip(skip).take(options.limit);
    }
    
    query.orderBy('user.createdAt', 'DESC');
    
    const users = await query.getMany();
    const usersWithoutPassword = users.map(user => this.excludePassword(user));
    
    return {
      success: true,
      message: usersWithoutPassword.length > 0 ? 'Users retrieved successfully' : 'No users found',
      data: usersWithoutPassword,
      count: usersWithoutPassword.length
    };
  }

  async findOne(id: number) {
    const user = await this.findUserById(id);
    
    return {
      success: true,
      message: 'User retrieved successfully',
      data: this.excludePassword(user)
    };
  }

  async update(id: number, updateData: UpdateUserDto) {
    const user = await this.findUserById(id);

    if (updateData.password) {
      updateData.password = await this.hashPassword(updateData.password);
    }

    if (updateData.email && updateData.email !== user.email) {
      await this.checkIfUserExists(updateData.email);
    }

    Object.assign(user, updateData);
    const updatedUser = await this.userRepository.save(user);
    
    return {
      success: true,
      message: 'User updated successfully',
      data: this.excludePassword(updatedUser)
    };
  }

  async remove(id: number) {
    const user = await this.findUserById(id);
    await this.userRepository.remove(user);
    
    return { 
      success: true,
      message: `User with ID ${id} deleted successfully`,
      data: null
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findByRole(role: string) {
    const users = await this.userRepository.find({
      where: { role },
      order: { createdAt: 'DESC' },
    });
    
    const usersWithoutPassword = users.map(user => this.excludePassword(user));
    
    return {
      success: true,
      message: usersWithoutPassword.length > 0 
        ? `Users with role '${role}' retrieved successfully` 
        : `No users found with role '${role}'`,
      data: usersWithoutPassword,
      count: usersWithoutPassword.length
    };
  }

  async activateUser(id: number) {
    const user = await this.findUserById(id);
    user.isActive = true;
    const updatedUser = await this.userRepository.save(user);
    
    return {
      success: true,
      message: 'User activated successfully',
      data: this.excludePassword(updatedUser)
    };
  }

  async deactivateUser(id: number) {
    const user = await this.findUserById(id);
    user.isActive = false;
    const updatedUser = await this.userRepository.save(user);
    
    return {
      success: true,
      message: 'User deactivated successfully',
      data: this.excludePassword(updatedUser)
    };
  }

  async getUserStatistics() {
    const totalUsers = await this.userRepository.count();
    const totalYouth = await this.userRepository.count({ where: { role: 'youth' } });
    const totalBusiness = await this.userRepository.count({ where: { role: 'business' } });
    const totalAdmin = await this.userRepository.count({ where: { role: 'admin' } });
    const activeUsers = await this.userRepository.count({ where: { isActive: true } });
    
    return {
      success: true,
      message: 'User statistics retrieved successfully',
      data: {
        total: totalUsers,
        byRole: {
          youth: totalYouth,
          business: totalBusiness,
          admin: totalAdmin
        },
        active: activeUsers,
        inactive: totalUsers - activeUsers
      }
    };
  }

  async getUserProfile(userId: number) {
    const user = await this.findUserById(userId);
    const userData = this.excludePassword(user);

    let skills: any[] = [];
    let jobs: any[] = [];
    let applications: any[] = [];
    
    const stats = {
      totalSkills: 0,
      totalJobsPosted: 0,
      totalApplications: 0,
      pendingApplications: 0,
      acceptedApplications: 0,
    };

    if (user.role === 'youth') {
      try {
        const skillsData = await this.skillsService.findByUser(userId);
        skills = skillsData || [];
        stats.totalSkills = skills.length;
      } catch (error) {
        skills = [];
      }

      try {
        const appsData = await this.jobsService.getUserApplications(userId);
        applications = appsData || [];
        stats.totalApplications = applications.length;
        stats.pendingApplications = applications.filter(a => a.status === 'pending').length;
        stats.acceptedApplications = applications.filter(a => a.status === 'accepted').length;
      } catch (error) {
        applications = [];
      }

    } else if (user.role === 'business') {
      try {
        const jobsData = await this.jobsService.findByBusiness(userId);
        jobs = jobsData || [];
        stats.totalJobsPosted = jobs.length;
      } catch (error) {
        jobs = [];
      }

      let totalApps = 0;
      let pendingApps = 0;
      let acceptedApps = 0;

      for (const job of jobs) {
        if (job?.id) {
          try {
            const appsData = await this.jobsService.getApplications(job.id);
            const jobApps = appsData || [];
            totalApps += jobApps.length;
            pendingApps += jobApps.filter(a => a.status === 'pending').length;
            acceptedApps += jobApps.filter(a => a.status === 'accepted').length;
          } catch (error) {}
        }
      }

      stats.totalApplications = totalApps;
      stats.pendingApplications = pendingApps;
      stats.acceptedApplications = acceptedApps;

    } else if (user.role === 'admin') {
      try {
        const allSkills = await this.skillsService.findAll();
        const allJobs = await this.jobsService.findAll();
        
        stats.totalSkills = allSkills?.length || 0;
        stats.totalJobsPosted = allJobs?.length || 0;
      } catch (error) {}
    }

    const profileData: any = {
      user: userData,
      stats
    };

    if (skills.length > 0) profileData.skills = skills;
    if (jobs.length > 0) profileData.jobs = jobs;
    if (applications.length > 0) profileData.applications = applications;

    return {
      success: true,
      message: 'User profile retrieved successfully',
      data: profileData
    };
  }

  private async findUserById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  private async checkIfUserExists(email: string): Promise<void> {
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  private excludePassword(user: User): Omit<User, 'password'> {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}