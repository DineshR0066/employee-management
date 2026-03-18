import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Payroll, PayrollStatus } from '../schemas/payroll.schema';
import { Employee } from '../schemas/employee.schema';
import { Leave, LeaveType, LeaveStatus } from '../schemas/leave.schema';

@Injectable()
export class PayrollService {
  constructor(
    @InjectModel(Payroll.name) private payrollModel: Model<Payroll>,
    @InjectModel(Employee.name) private employeeModel: Model<Employee>,
    @InjectModel(Leave.name) private leaveModel: Model<Leave>,
  ) {}

  async generatePayroll(month: number, year: number) {
    const employees = await this.employeeModel.find({ status: 'ACTIVE' });
    const results = [];

    for (const emp of employees) {
      const existing = await this.payrollModel.findOne({
        employeeId: emp._id,
        month,
        year,
      });
      if (existing) continue;

      const unpaidDays = await this.getUnpaidLeaveDays(emp._id.toString(), month, year);
      const workingDays = 22;
      const basicSalary = emp.salary;
      const bonuses = 0;
      const unpaidDeduction = unpaidDays * (basicSalary / workingDays);
      const deductions = Math.round(unpaidDeduction);
      const taxDeduction = basicSalary > 50000 ? Math.round(basicSalary * 0.1) : 0;
      const netPay = basicSalary + bonuses - deductions - taxDeduction;

      const payroll = await this.payrollModel.create({
        employeeId: emp._id,
        month,
        year,
        basicSalary,
        bonuses,
        deductions,
        taxDeduction,
        netPay: Math.max(netPay, 0),
        unpaidLeaveDays: unpaidDays,
        workingDays,
        status: PayrollStatus.GENERATED,
      });

      results.push(payroll);
    }

    return { message: `Payroll generated for ${results.length} employees`, data: results };
  }

  async getEmployeePayroll(employeeId: string) {
    return this.payrollModel
      .find({ employeeId: new Types.ObjectId(employeeId) })
      .sort({ year: -1, month: -1 });
  }

  async getMonthlyReport(month: number, year: number) {
    return this.payrollModel
      .find({ month, year })
      .populate('employeeId')
      .sort({ createdAt: -1 });
  }

  async getPayrollDueCount() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const activeEmployees = await this.employeeModel.countDocuments({ status: 'ACTIVE' });
    const generated = await this.payrollModel.countDocuments({ month, year });
    return activeEmployees - generated;
  }

  private async getUnpaidLeaveDays(employeeId: string, month: number, year: number): Promise<number> {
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

  async markAsPaid(id: string) {
    const payroll = await this.payrollModel.findByIdAndUpdate(
      id,
      { status: PayrollStatus.PAID },
      { new: true },
    );
    if (!payroll) {
      throw new NotFoundException(`Payroll record with ID ${id} not found`);
    }
    return payroll;
  }

  // Auto-generate payroll on 1st of every month
  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async handleCronPayroll() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    console.log(`🕐 Auto-generating payroll for ${month}/${year}`);
    await this.generatePayroll(month, year);
  }
}
