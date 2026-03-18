import { Controller, Post, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('checkin')
  checkIn(@CurrentUser('employeeId') employeeId: string) {
    return this.attendanceService.checkIn(employeeId);
  }

  @Post('checkout')
  checkOut(@CurrentUser('employeeId') employeeId: string) {
    return this.attendanceService.checkOut(employeeId);
  }

  @Get('me')
  getMyAttendance(
    @CurrentUser('employeeId') employeeId: string,
    @Query('month') month?: number,
    @Query('year') year?: number,
  ) {
    return this.attendanceService.getMyAttendance(employeeId, month, year);
  }

  @Get('today/status')
  getTodayStatus(@CurrentUser('employeeId') employeeId: string) {
    return this.attendanceService.getTodayStatus(employeeId);
  }

  @Get('today/count')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getTodayPresent() {
    return this.attendanceService.getTodayPresent();
  }

  @Get('report/monthly')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getMonthlyReport(@Query('month') month: number, @Query('year') year: number) {
    return this.attendanceService.getMonthlyReport(month, year);
  }

  @Get(':employeeId')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getEmployeeAttendance(@Param('employeeId') employeeId: string) {
    return this.attendanceService.getEmployeeAttendance(employeeId);
  }
}
