import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Department } from '../schemas/department.schema';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';

@Injectable()
export class DepartmentsService {
  constructor(@InjectModel(Department.name) private departmentModel: Model<Department>) {}

  async findAll() {
    return this.departmentModel.find().populate('managerId');
  }

  async findById(id: string) {
    const dept = await this.departmentModel.findById(id).populate('managerId');
    if (!dept) throw new NotFoundException('Department not found');
    return dept;
  }

  async create(createDto: CreateDepartmentDto) {
    return this.departmentModel.create(createDto);
  }

  async update(id: string, updateDto: UpdateDepartmentDto) {
    const dept = await this.departmentModel.findByIdAndUpdate(id, updateDto, { new: true });
    if (!dept) throw new NotFoundException('Department not found');
    return dept;
  }

  async delete(id: string) {
    const dept = await this.departmentModel.findByIdAndDelete(id);
    if (!dept) throw new NotFoundException('Department not found');
    return { message: 'Department deleted successfully' };
  }
}
