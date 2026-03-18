import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { PayrollService } from './payroll.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';

@Controller('payroll')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PayrollController {
  constructor(private readonly payrollService: PayrollService) {}

  @Post('generate')
  @Roles(UserRole.ADMIN)
  generate(@Query('month') month: number, @Query('year') year: number) {
    const now = new Date();
    return this.payrollService.generatePayroll(
      month || now.getMonth() + 1,
      year || now.getFullYear(),
    );
  }

  @Get('me')
  getMyPayroll(@CurrentUser('employeeId') employeeId: string) {
    return this.payrollService.getEmployeePayroll(employeeId);
  }

  @Get('due/count')
  @Roles(UserRole.ADMIN)
  getDueCount() {
    return this.payrollService.getPayrollDueCount();
  }

  @Get('report/:month/:year')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getMonthlyReport(@Param('month') month: number, @Param('year') year: number) {
    return this.payrollService.getMonthlyReport(month, year);
  }

  @Post(':id/pay')
  @Roles(UserRole.ADMIN)
  markAsPaid(@Param('id') id: string) {
    return this.payrollService.markAsPaid(id);
  }

  @Get(':employeeId')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getEmployeePayroll(@Param('employeeId') employeeId: string) {
    return this.payrollService.getEmployeePayroll(employeeId);
  }
}
