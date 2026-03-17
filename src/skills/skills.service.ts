import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SkillProfile } from './entities/skill-profile.entity';
import { CreateSkillProfileDto } from './dto/create-skill-profile.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class SkillsService {
  constructor(
    @InjectRepository(SkillProfile)
    private skillRepository: Repository<SkillProfile>,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
  ) {}

  async create(createSkillDto: CreateSkillProfileDto): Promise<SkillProfile> {
    // Check if user exists
    const userResponse = await this.usersService.findOne(createSkillDto.userId);
    if (!userResponse || !userResponse.data) {
      throw new NotFoundException(`User with ID ${createSkillDto.userId} not found`);
    }

    // Check if user already has this skill
    const existingSkill = await this.skillRepository.findOne({
      where: {
        userId: createSkillDto.userId,
        skillName: createSkillDto.skillName,
      },
    });

    if (existingSkill) {
      throw new BadRequestException('You already have this skill registered');
    }

    // Create new skill profile
    const skillProfile = this.skillRepository.create({
      userId: createSkillDto.userId,
      skillName: createSkillDto.skillName,
      experienceYears: createSkillDto.experienceYears,
      location: createSkillDto.location,
      portfolioUrl: createSkillDto.portfolioUrl,
    });

    return this.skillRepository.save(skillProfile);
  }

  async findAll(): Promise<SkillProfile[]> {
    return this.skillRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<SkillProfile> {
    const skill = await this.skillRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!skill) {
      throw new NotFoundException(`Skill profile with ID ${id} not found`);
    }

    return skill;
  }

  async findByUser(userId: number): Promise<SkillProfile[]> {
    const userResponse = await this.usersService.findOne(userId);
    if (!userResponse || !userResponse.data) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return this.skillRepository.find({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findBySkill(skillName: string): Promise<SkillProfile[]> {
    return this.skillRepository
      .createQueryBuilder('skill')
      .leftJoinAndSelect('skill.user', 'user')
      .where('LOWER(skill.skillName) LIKE LOWER(:skillName)', { 
        skillName: `%${skillName}%` 
      })
      .orderBy('skill.experienceYears', 'DESC')
      .getMany();
  }

  async findByLocation(location: string): Promise<SkillProfile[]> {
    return this.skillRepository
      .createQueryBuilder('skill')
      .leftJoinAndSelect('skill.user', 'user')
      .where('LOWER(skill.location) LIKE LOWER(:location)', { 
        location: `%${location}%` 
      })
      .orderBy('skill.createdAt', 'DESC')
      .getMany();
  }

  async findBySkillAndLocation(skillName: string, location: string): Promise<SkillProfile[]> {
    return this.skillRepository
      .createQueryBuilder('skill')
      .leftJoinAndSelect('skill.user', 'user')
      .where('LOWER(skill.skillName) LIKE LOWER(:skillName)', { skillName: `%${skillName}%` })
      .andWhere('LOWER(skill.location) LIKE LOWER(:location)', { location: `%${location}%` })
      .orderBy('skill.experienceYears', 'DESC')
      .getMany();
  }

  async getTopSkills(limit: number = 10): Promise<any[]> {
    return this.skillRepository
      .createQueryBuilder('skill')
      .select('skill.skillName', 'name')
      .addSelect('COUNT(skill.id)', 'count')
      .groupBy('skill.skillName')
      .orderBy('count', 'DESC')
      .limit(limit)
      .getRawMany();
  }

  async update(id: number, updateData: Partial<CreateSkillProfileDto>): Promise<SkillProfile> {
    const skill = await this.findOne(id);

    if (updateData.userId && updateData.userId !== skill.userId) {
      const userResponse = await this.usersService.findOne(updateData.userId);
      if (!userResponse || !userResponse.data) {
        throw new NotFoundException(`User with ID ${updateData.userId} not found`);
      }
    }

    Object.assign(skill, updateData);
    return this.skillRepository.save(skill);
  }

  async remove(id: number): Promise<{ message: string }> {
    const skill = await this.findOne(id);
    await this.skillRepository.remove(skill);
    return { message: `Skill profile with ID ${id} deleted successfully` };
  }

  async getStatistics(): Promise<any> {
    const totalSkills = await this.skillRepository.count();
    const uniqueSkills = await this.skillRepository
      .createQueryBuilder('skill')
      .select('COUNT(DISTINCT skill.skillName)', 'count')
      .getRawOne();
    
    const topLocations = await this.skillRepository
      .createQueryBuilder('skill')
      .select('skill.location', 'location')
      .addSelect('COUNT(skill.id)', 'count')
      .groupBy('skill.location')
      .orderBy('count', 'DESC')
      .limit(5)
      .getRawMany();

    return {
      totalSkills,
      uniqueSkills: parseInt(uniqueSkills.count) || 0,
      topLocations,
    };
  }
}