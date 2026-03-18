import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Leave, LeaveStatus, LeaveType } from '../schemas/leave.schema';
import { Employee } from '../schemas/employee.schema';
import { ApplyLeaveDto } from './dto/leave.dto';

@Injectable()
export class LeavesService {
  constructor(
    @InjectModel(Leave.name) private leaveModel: Model<Leave>,
    @InjectModel(Employee.name) private employeeModel: Model<Employee>,
  ) {}

  async apply(employeeId: string, applyDto: ApplyLeaveDto) {
    const employee = await this.employeeModel.findById(employeeId);
    if (!employee) throw new NotFoundException('Employee not found');

    const start = new Date(applyDto.startDate);
    const end = new Date(applyDto.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1;

    if (applyDto.type !== LeaveType.UNPAID) {
      const balanceField = `${applyDto.type.toLowerCase()}LeaveBalance`;
      if (employee[balanceField] < days) {
        throw new BadRequestException(`Insufficient ${applyDto.type.toLowerCase()} leave balance. Available: ${employee[balanceField]} days`);
      }
    }

    return this.leaveModel.create({
      employeeId: new Types.ObjectId(employeeId),
      ...applyDto,
    });
  }

  async getMyLeaves(employeeId: string) {
    return this.leaveModel
      .find({ employeeId: new Types.ObjectId(employeeId) })
      .sort({ createdAt: -1 });
  }

  async getAllLeaves(status?: string) {
    const filter: any = {};
    if (status) filter.status = status;
    return this.leaveModel.find(filter).populate('employeeId').sort({ createdAt: -1 });
  }

  async approve(id: string) {
    const leave = await this.leaveModel.findById(id);
    if (!leave) throw new NotFoundException('Leave request not found');
    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Leave request is not pending');
    }

    leave.status = LeaveStatus.APPROVED;
    await leave.save();

    // Deduct leave balance
    if (leave.type !== LeaveType.UNPAID) {
      const days = Math.ceil(
        (new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / 86400000,
      ) + 1;
      const balanceField = `${leave.type.toLowerCase()}LeaveBalance`;
      await this.employeeModel.findByIdAndUpdate(leave.employeeId, {
        $inc: { [balanceField]: -days },
      });
    }

    return leave;
  }

  async reject(id: string, reason?: string) {
    const leave = await this.leaveModel.findById(id);
    if (!leave) throw new NotFoundException('Leave request not found');
    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Leave request is not pending');
    }

    leave.status = LeaveStatus.REJECTED;
    if (reason) leave.rejectionReason = reason;
    return leave.save();
  }

  async getPendingCount() {
    return this.leaveModel.countDocuments({ status: LeaveStatus.PENDING });
  }

  async getLeaveBalance(employeeId: string) {
    const employee = await this.employeeModel.findById(employeeId).select(
      'earnedLeaveBalance sickLeaveBalance casualLeaveBalance',
    );
    if (!employee) throw new NotFoundException('Employee not found');
    return {
      earned: employee.earnedLeaveBalance,
      sick: employee.sickLeaveBalance,
      casual: employee.casualLeaveBalance,
    };
  }

  async getUnpaidLeaveDays(employeeId: string, month: number, year: number): Promise<number> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const unpaidLeaves = await this.leaveModel.find({
      employeeId: new Types.ObjectId(employeeId),
      type: LeaveType.UNPAID,
      status: LeaveStatus.APPROVED,
      startDate: { $lte: endDate },
      endDate: { $gte: startDate },
    });

    let totalDays = 0;
    for (const leave of unpaidLeaves) {
      const leaveStart = new Date(Math.max(new Date(leave.startDate).getTime(), startDate.getTime()));
      const leaveEnd = new Date(Math.min(new Date(leave.endDate).getTime(), endDate.getTime()));
      totalDays += Math.ceil((leaveEnd.getTime() - leaveStart.getTime()) / 86400000) + 1;
    }

    return totalDays;
  }
}
