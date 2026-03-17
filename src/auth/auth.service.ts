import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from '../users/dto/login.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    try {
      const user = await this.usersService.findByEmailWithPassword(email);
      
      if (!user) {
        return null;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        return null;
      }

      const { password: _, ...result } = user;
      return result;
      
    } catch (error) {
      return null;
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account is deactivated. Please contact admin.');
    }

    const payload = { 
      sub: user.id, 
      email: user.email,
      role: user.role 
    };

    const access_token = this.jwtService.sign(payload);

    return {
      success: true,
      message: 'Login successful',
      data: {
        access_token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
        },
      },
    };
  }

  async getProfile(userId: number) {
    return this.usersService.getUserProfile(userId);
  }

  async refreshToken(userId: number) {
    const userResponse = await this.usersService.findOne(userId);
    
    if (!userResponse?.data) {
      throw new UnauthorizedException('User not found');
    }

    const payload = { 
      sub: userResponse.data.id, 
      email: userResponse.data.email,
      role: userResponse.data.role 
    };

    const access_token = this.jwtService.sign(payload);

    return {
      success: true,
      message: 'Token refreshed successfully',
      data: {
        access_token,
      },
    };
  }

  async logout() {
    return {
      success: true,
      message: 'Logged out successfully',
    };
  }
}