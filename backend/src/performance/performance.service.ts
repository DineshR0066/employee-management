import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Performance } from '../schemas/performance.schema';
import { Employee } from '../schemas/employee.schema';
import { CreateReviewDto, CreateGoalDto, UpdateGoalDto } from './dto/performance.dto';

@Injectable()
export class PerformanceService {
  constructor(
    @InjectModel(Performance.name) private performanceModel: Model<Performance>,
    @InjectModel(Employee.name) private employeeModel: Model<Employee>,
  ) {}

  async createReview(reviewerId: string, createDto: CreateReviewDto) {
    const score =
      (createDto.ratings.punctuality +
        createDto.ratings.productivity +
        createDto.ratings.teamwork +
        createDto.ratings.communication) /
      20; // Max score is 20 (4 x 5)

    return this.performanceModel.create({
      reviewerId: new Types.ObjectId(reviewerId),
      employeeId: new Types.ObjectId(createDto.employeeId),
      period: createDto.period,
      ratings: createDto.ratings,
      feedback: createDto.feedback,
      score: Math.round(score * 100), // percentage
    });
  }

  async getEmployeeReviews(employeeId: string) {
    return this.performanceModel
      .find({ employeeId: new Types.ObjectId(employeeId) })
      .populate('reviewerId', 'firstName lastName avatar')
      .sort({ createdAt: -1 });
  }

  async getAllReviews() {
    return this.performanceModel
      .find()
      .populate('employeeId', 'firstName lastName department avatar')
      .populate('reviewerId', 'firstName lastName')
      .sort({ createdAt: -1 });
  }

  // Goals
  async addGoal(employeeId: string, createDto: CreateGoalDto) {
    const performance = await this.performanceModel.findOne({
      employeeId: new Types.ObjectId(employeeId),
    }).sort({ createdAt: -1 });

    if (!performance) throw new NotFoundException('No active performance period found');

    performance.goals.push({
      ...createDto,
      status: 'OPEN',
      deadline: createDto.deadline ? new Date(createDto.deadline) : null,
    });
    return performance.save();
  }

  async updateGoalStatus(performanceId: string, goalId: string, updateDto: UpdateGoalDto) {
    const performance = await this.performanceModel.findById(performanceId);
    if (!performance) throw new NotFoundException('Performance record not found');

    const goal = performance.goals.find((g: any) => g._id.toString() === goalId);
    if (!goal) throw new NotFoundException('Goal not found');

    if (updateDto.status) goal.status = updateDto.status;
    if (updateDto.description) goal.description = updateDto.description;

    return performance.save();
  }
}
