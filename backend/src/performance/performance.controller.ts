import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { PerformanceService } from './performance.service';
import { CreateReviewDto, CreateGoalDto, UpdateGoalDto } from './dto/performance.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';

@Controller('performance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Post('review')
  @Roles(UserRole.HR, UserRole.ADMIN)
  createReview(
    @CurrentUser('employeeId') reviewerId: string,
    @Body() createDto: CreateReviewDto,
  ) {
    return this.performanceService.createReview(reviewerId, createDto);
  }

  @Get('team')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getTeamReviews() {
    return this.performanceService.getAllReviews();
  }

  @Get('me')
  getMyReviews(@CurrentUser('employeeId') employeeId: string) {
    return this.performanceService.getEmployeeReviews(employeeId);
  }

  @Get(':employeeId')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getEmployeeReviews(@Param('employeeId') employeeId: string) {
    return this.performanceService.getEmployeeReviews(employeeId);
  }

  @Post('goals')
  addGoal(
    @CurrentUser('employeeId') employeeId: string,
    @Body() createDto: CreateGoalDto,
  ) {
    return this.performanceService.addGoal(employeeId, createDto);
  }

  @Patch(':id/goals/:goalId')
  updateGoal(
    @Param('id') performanceId: string,
    @Param('goalId') goalId: string,
    @Body() updateDto: UpdateGoalDto,
  ) {
    return this.performanceService.updateGoalStatus(performanceId, goalId, updateDto);
  }
}
