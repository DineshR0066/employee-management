import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { LeavesService } from './leaves.service';
import { ApplyLeaveDto } from './dto/leave.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';

@Controller('leaves')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeavesController {
  constructor(private readonly leavesService: LeavesService) {}

  @Post('apply')
  apply(@CurrentUser('employeeId') employeeId: string, @Body() applyDto: ApplyLeaveDto) {
    return this.leavesService.apply(employeeId, applyDto);
  }

  @Get('me')
  getMyLeaves(@CurrentUser('employeeId') employeeId: string) {
    return this.leavesService.getMyLeaves(employeeId);
  }

  @Get('balance')
  getBalance(@CurrentUser('employeeId') employeeId: string) {
    return this.leavesService.getLeaveBalance(employeeId);
  }

  @Get('pending/count')
  @Roles(UserRole.HR, UserRole.ADMIN)
  getPendingCount() {
    return this.leavesService.getPendingCount();
  }

  @Get()
  @Roles(UserRole.HR, UserRole.ADMIN)
  getAllLeaves(@Query('status') status?: string) {
    return this.leavesService.getAllLeaves(status);
  }

  @Patch(':id/approve')
  @Roles(UserRole.HR, UserRole.ADMIN)
  approve(@Param('id') id: string) {
    return this.leavesService.approve(id);
  }

  @Patch(':id/reject')
  @Roles(UserRole.HR, UserRole.ADMIN)
  reject(@Param('id') id: string, @Body('reason') reason?: string) {
    return this.leavesService.reject(id, reason);
  }
}
