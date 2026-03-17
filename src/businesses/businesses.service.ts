import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Business } from './entities/business.entity';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto'
import { UsersService } from '../users/users.service';

@Injectable()
export class BusinessesService {
  constructor(
    @InjectRepository(Business)
    private businessRepository: Repository<Business>,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
  ) {}

  async create(createBusinessDto: CreateBusinessDto) {
    const userResponse = await this.usersService.findOne(createBusinessDto.userId);
    if (!userResponse?.data) {
      throw new NotFoundException(`User with ID ${createBusinessDto.userId} not found`);
    }
    
    const existing = await this.businessRepository.findOne({
      where: { userId: createBusinessDto.userId },
    });
    
    if (existing) {
      throw new BadRequestException('User already has a registered business');
    }
    
    const business = this.businessRepository.create(createBusinessDto);
    const saved = await this.businessRepository.save(business);
    
    return {
      success: true,
      message: 'Business registered successfully',
      data: saved,
    };
  }

  async findAll() {
    const businesses = await this.businessRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    
    return {
      success: true,
      message: 'Businesses retrieved successfully',
      data: businesses,
      count: businesses.length,
    };
  }

  async findOne(id: number) {
    const business = await this.businessRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    
    if (!business) {
      throw new NotFoundException(`Business with ID ${id} not found`);
    }
    
    return {
      success: true,
      message: 'Business retrieved successfully',
      data: business,
    };
  }

  async findByCategory(category: string) {
    const businesses = await this.businessRepository.find({
      where: { category },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    
    return {
      success: true,
      message: 'Businesses retrieved successfully',
      data: businesses,
      count: businesses.length,
    };
  }

  async findByLocation(location: string) {
    const businesses = await this.businessRepository.find({
      where: { location },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    
    return {
      success: true,
      message: 'Businesses retrieved successfully',
      data: businesses,
      count: businesses.length,
    };
  }

  async findByUser(userId: number) {
    const business = await this.businessRepository.findOne({
      where: { userId },
      relations: ['user'],
    });
    
    return {
      success: true,
      message: business ? 'Business retrieved successfully' : 'No business found',
      data: business || null,
    };
  }

  async update(id: number, updateBusinessDto: UpdateBusinessDto) {
    const business = await this.businessRepository.findOne({
      where: { id },
    });
    
    if (!business) {
      throw new NotFoundException(`Business with ID ${id} not found`);
    }
    
    Object.assign(business, updateBusinessDto);
    const updated = await this.businessRepository.save(business);
    
    return {
      success: true,
      message: 'Business updated successfully',
      data: updated,
    };
  }

  async remove(id: number) {
    const business = await this.businessRepository.findOne({
      where: { id },
    });
    
    if (!business) {
      throw new NotFoundException(`Business with ID ${id} not found`);
    }
    
    await this.businessRepository.remove(business);
    
    return {
      success: true,
      message: `Business with ID ${id} deleted successfully`,
    };
  }
}