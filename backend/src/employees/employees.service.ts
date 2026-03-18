import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee } from '../schemas/employee.schema';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';

@Injectable()
export class EmployeesService {
  constructor(@InjectModel(Employee.name) private employeeModel: Model<Employee>) {}

  async findAll(query?: { department?: string; status?: string; search?: string }) {
    const filter: any = {};
    if (query?.department) filter.department = query.department;
    if (query?.status) filter.status = query.status;
    if (query?.search) {
      filter.$or = [
        { firstName: { $regex: query.search, $options: 'i' } },
        { lastName: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }
    return this.employeeModel.find(filter).populate('department').populate('userId', '-password -refreshToken');
  }

  async findById(id: string) {
    const employee = await this.employeeModel.findById(id).populate('department').populate('userId', '-password -refreshToken');
    if (!employee) throw new NotFoundException('Employee not found');
    return employee;
  }

  async create(createDto: CreateEmployeeDto) {
    return this.employeeModel.create({
      ...createDto,
      joiningDate: createDto.joiningDate || new Date(),
    });
  }

  async update(id: string, updateDto: UpdateEmployeeDto) {
    const employee = await this.employeeModel.findByIdAndUpdate(id, updateDto, { new: true }).populate('department');
    if (!employee) throw new NotFoundException('Employee not found');
    return employee;
  }

  async delete(id: string) {
    const employee = await this.employeeModel.findByIdAndDelete(id);
    if (!employee) throw new NotFoundException('Employee not found');
    return { message: 'Employee deleted successfully' };
  }

  async getCount() {
    return this.employeeModel.countDocuments({ status: 'ACTIVE' });
  }

  async getByDepartment() {
    return this.employeeModel.aggregate([
      { $match: { status: 'ACTIVE' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: { path: '$department', preserveNullAndEmptyArrays: true } },
      { $project: { name: '$department.name', count: 1 } },
    ]);
  }
}
