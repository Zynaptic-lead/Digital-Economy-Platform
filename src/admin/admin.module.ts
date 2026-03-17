import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { UsersModule } from '../users/users.module';
import { JobsModule } from '../jobs/jobs.module';
import { SkillsModule } from '../skills/skills.module';
import { ProgramsModule } from '../programs/programs.module';

@Module({
  imports: [
    UsersModule,
    JobsModule,
    SkillsModule,
    ProgramsModule,
  ],
  controllers: [AdminController],
})
export class AdminModule {}