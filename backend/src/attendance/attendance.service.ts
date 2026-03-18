import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Attendance, AttendanceStatus } from '../schemas/attendance.schema';

@Injectable()
export class AttendanceService {
  constructor(@InjectModel(Attendance.name) private attendanceModel: Model<Attendance>) {}

  async checkIn(employeeId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingRecord = await this.attendanceModel.findOne({
      employeeId: new Types.ObjectId(employeeId),
      date: { $gte: today, $lt: new Date(today.getTime() + 86400000) },
    });

    if (existingRecord?.checkIn) {
      throw new BadRequestException('Already checked in today');
    }

    const now = new Date();
    const nineAM = new Date(today);
    nineAM.setHours(9, 0, 0, 0);
    const status = now > nineAM ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

    if (existingRecord) {
      existingRecord.checkIn = now;
      existingRecord.status = status;
      return existingRecord.save();
    }

    return this.attendanceModel.create({
      employeeId: new Types.ObjectId(employeeId),
      date: today,
      checkIn: now,
      status,
    });
  }

  async checkOut(employeeId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const record = await this.attendanceModel.findOne({
      employeeId: new Types.ObjectId(employeeId),
      date: { $gte: today, $lt: new Date(today.getTime() + 86400000) },
    });

    if (!record || !record.checkIn) {
      throw new BadRequestException('Please check in first');
    }

    if (record.checkOut) {
      throw new BadRequestException('Already checked out today');
    }

    record.checkOut = new Date();
    record.hoursWorked = parseFloat(
      ((record.checkOut.getTime() - record.checkIn.getTime()) / 3600000).toFixed(2),
    );
    return record.save();
  }

  async getMyAttendance(employeeId: string, month?: number, year?: number) {
    const now = new Date();
    const m = month || now.getMonth() + 1;
    const y = year || now.getFullYear();

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    return this.attendanceModel
      .find({
        employeeId: new Types.ObjectId(employeeId),
        date: { $gte: startDate, $lte: endDate },
      })
      .sort({ date: 1 });
  }

  async getEmployeeAttendance(employeeId: string) {
    return this.attendanceModel
      .find({ employeeId: new Types.ObjectId(employeeId) })
      .sort({ date: -1 })
      .limit(30);
  }

  async getMonthlyReport(month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    return this.attendanceModel.aggregate([
      { $match: { date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: '$employeeId',
          totalPresent: { $sum: { $cond: [{ $eq: ['$status', 'PRESENT'] }, 1, 0] } },
          totalLate: { $sum: { $cond: [{ $eq: ['$status', 'LATE'] }, 1, 0] } },
          totalAbsent: { $sum: { $cond: [{ $eq: ['$status', 'ABSENT'] }, 1, 0] } },
          totalHoursWorked: { $sum: '$hoursWorked' },
        },
      },
      {
        $lookup: {
          from: 'employees',
          localField: '_id',
          foreignField: '_id',
          as: 'employee',
        },
      },
      { $unwind: '$employee' },
    ]);
  }

  async getTodayPresent() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.attendanceModel.countDocuments({
      date: { $gte: today, $lt: new Date(today.getTime() + 86400000) },
      checkIn: { $exists: true },
    });
  }

  async getTodayStatus(employeeId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.attendanceModel.findOne({
      employeeId: new Types.ObjectId(employeeId),
      date: { $gte: today, $lt: new Date(today.getTime() + 86400000) },
    });
  }
}
