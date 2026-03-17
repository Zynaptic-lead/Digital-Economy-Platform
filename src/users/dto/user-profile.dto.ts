import { ApiProperty } from '@nestjs/swagger';

export class UserSkillDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  skillName: string;

  @ApiProperty()
  experienceYears: number;

  @ApiProperty()
  location: string;

  @ApiProperty({ nullable: true })
  portfolioUrl: string;

  @ApiProperty()
  createdAt: Date;
}

export class UserJobDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  skillRequired: string;

  @ApiProperty()
  location: string;

  @ApiProperty({ nullable: true })
  salary: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  applicationsCount: number;
}

export class UserApplicationDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  jobId: number;

  @ApiProperty()
  jobTitle: string;

  @ApiProperty()
  businessName: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  appliedAt: Date;
}

export class UserProfileResponseDto {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty()
  data: {
    user: {
      id: number;
      name: string;
      email: string;
      phone: string;
      role: string;
      isActive: boolean;
      createdAt: Date;
    };
    stats: {
      totalSkills: number;
      totalJobsPosted: number;
      totalApplications: number;
      pendingApplications: number;
      acceptedApplications: number;
    };
    skills?: UserSkillDto[];
    jobs?: UserJobDto[];
    applications?: UserApplicationDto[];
  };
}