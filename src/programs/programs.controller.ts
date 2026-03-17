import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProgramsService } from './programs.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ApplyProgramDto } from './dto/apply-program.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('programs')
@Controller('programs')
export class ProgramsController {
  constructor(private readonly programsService: ProgramsService) {}

  // ============ ADMIN ONLY ============
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new program (Admin only)' })
  create(@Body() createProgramDto: CreateProgramDto) {
    return this.programsService.create(createProgramDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update program (Admin only)' })
  update(@Param('id') id: string, @Body() updateProgramDto: UpdateProgramDto) {
    return this.programsService.update(+id, updateProgramDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete program (Admin only)' })
  remove(@Param('id') id: string) {
    return this.programsService.remove(+id);
  }

  @Get(':id/applications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all applications for a program (Admin only)' })
  getApplications(@Param('id') id: string) {
    return this.programsService.getApplications(+id);
  }

  @Patch('applications/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update application status (Admin only)' })
  updateApplicationStatus(
    @Param('id') id: string,
    @Body('status') status: string
  ) {
    return this.programsService.updateApplicationStatus(+id, status);
  }

  // ============ PUBLIC (with auth for apply) ============
  @Get()
  @ApiOperation({ summary: 'Get all programs' })
  findAll() {
    return this.programsService.findAll();
  }

  @Get('open')
  @ApiOperation({ summary: 'Get open programs (not expired)' })
  findOpen() {
    return this.programsService.findOpen();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get program by ID' })
  findOne(@Param('id') id: string) {
    return this.programsService.findOne(+id);
  }

  @Post(':id/apply')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Apply for a program' })
  apply(@Param('id') id: string, @Body() applyDto: ApplyProgramDto) {
    return this.programsService.apply(+id, applyDto);
  }

  @Get('applications/user/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user program applications' })
  getUserApplications(@Param('userId') userId: string) {
    return this.programsService.getUserApplications(+userId);
  }

  @Delete('applications/:id/withdraw')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Withdraw application' })
  withdrawApplication(
    @Param('id') id: string,
    @Query('userId') userId: string
  ) {
    return this.programsService.withdrawApplication(+id, +userId);
  }
}