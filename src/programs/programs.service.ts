import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { GovernmentProgram } from './entities/government-program.entity';
import { ProgramApplication } from './entities/program-application.entity';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ApplyProgramDto } from './dto/apply-program.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProgramsService {
  constructor(
    @InjectRepository(GovernmentProgram)
    private programRepository: Repository<GovernmentProgram>,
    @InjectRepository(ProgramApplication)
    private applicationRepository: Repository<ProgramApplication>,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
  ) {}

  // ============ ADMIN METHODS ============
  async create(createProgramDto: CreateProgramDto) {
    const program = this.programRepository.create({
      ...createProgramDto,
      deadline: new Date(createProgramDto.deadline),
    });
    
    const saved = await this.programRepository.save(program);
    return {
      success: true,
      message: 'Program created successfully',
      data: saved,
    };
  }

  async update(id: number, updateProgramDto: UpdateProgramDto) {
    const program = await this.findProgramById(id);
    
    if (updateProgramDto.deadline) {
      updateProgramDto.deadline = new Date(updateProgramDto.deadline) as any;
    }
    
    Object.assign(program, updateProgramDto);
    const updated = await this.programRepository.save(program);
    
    return {
      success: true,
      message: 'Program updated successfully',
      data: updated,
    };
  }

  async remove(id: number) {
    const program = await this.findProgramById(id);
    await this.applicationRepository.delete({ programId: id });
    await this.programRepository.remove(program);
    
    return {
      success: true,
      message: `Program with ID ${id} deleted successfully`,
    };
  }

  async getApplications(programId: number) {
    const applications = await this.applicationRepository.find({
      where: { programId },
      relations: ['user'],
      order: { appliedAt: 'DESC' },
    });
    
    return {
      success: true,
      message: 'Applications retrieved successfully',
      data: applications,
      count: applications.length,
    };
  }

  async updateApplicationStatus(id: number, status: string) {
    const application = await this.applicationRepository.findOne({
      where: { id },
    });
    
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }
    
    const validStatuses = ['pending', 'selected', 'rejected'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Status must be one of: ${validStatuses.join(', ')}`);
    }
    
    application.status = status;
    const updated = await this.applicationRepository.save(application);
    
    return {
      success: true,
      message: `Application ${status} successfully`,
      data: updated,
    };
  }

  // ============ PUBLIC METHODS ============
  async findAll() {
    const programs = await this.programRepository.find({
      order: { createdAt: 'DESC' },
    });
    
    return {
      success: true,
      message: 'Programs retrieved successfully',
      data: programs,
      count: programs.length,
    };
  }

  async findOpen() {
    const now = new Date();
    const programs = await this.programRepository.find({
      where: { deadline: LessThan(now) },
      order: { deadline: 'ASC' },
    });
    
    return {
      success: true,
      message: 'Open programs retrieved successfully',
      data: programs,
      count: programs.length,
    };
  }

  async findOne(id: number) {
    const program = await this.findProgramById(id);
    
    return {
      success: true,
      message: 'Program retrieved successfully',
      data: program,
    };
  }

  async apply(programId: number, applyDto: ApplyProgramDto) {
    const program = await this.findProgramById(programId);
    
    const userResponse = await this.usersService.findOne(applyDto.userId);
    if (!userResponse?.data) {
      throw new NotFoundException(`User with ID ${applyDto.userId} not found`);
    }
    
    const existing = await this.applicationRepository.findOne({
      where: {
        programId,
        userId: applyDto.userId,
      },
    });
    
    if (existing) {
      throw new BadRequestException('You have already applied for this program');
    }
    
    const application = this.applicationRepository.create({
      programId,
      userId: applyDto.userId,
      message: applyDto.message || '',
      status: 'pending',
    });
    
    const saved = await this.applicationRepository.save(application);
    
    return {
      success: true,
      message: 'Application submitted successfully',
      data: saved,
    };
  }

  async getUserApplications(userId: number) {
    const userResponse = await this.usersService.findOne(userId);
    if (!userResponse?.data) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    
    const applications = await this.applicationRepository.find({
      where: { userId },
      relations: ['program'],
      order: { appliedAt: 'DESC' },
    });
    
    return {
      success: true,
      message: 'Applications retrieved successfully',
      data: applications,
      count: applications.length,
    };
  }

  async withdrawApplication(id: number, userId: number) {
    const application = await this.applicationRepository.findOne({
      where: { id },
    });
    
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }
    
    if (application.userId !== userId) {
      throw new BadRequestException('You can only withdraw your own applications');
    }
    
    await this.applicationRepository.remove(application);
    
    return {
      success: true,
      message: 'Application withdrawn successfully',
    };
  }

  // ============ PRIVATE HELPERS ============
  private async findProgramById(id: number) {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['applications'],
    });
    
    if (!program) {
      throw new NotFoundException(`Program with ID ${id} not found`);
    }
    
    return program;
  }
}