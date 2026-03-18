import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum, IsDateString, IsEmail } from 'class-validator';
import { EmployeeStatus } from '../../schemas/employee.schema';

export class CreateEmployeeDto {
  @IsNotEmpty() @IsString()
  firstName: string;

  @IsNotEmpty() @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsOptional() @IsString()
  phone?: string;

  @IsOptional() @IsString()
  department?: string;

  @IsNotEmpty() @IsString()
  position: string;

  @IsNotEmpty() @IsNumber()
  salary: number;

  @IsOptional() @IsEnum(EmployeeStatus)
  status?: EmployeeStatus;

  @IsOptional() @IsDateString()
  joiningDate?: string;
}

export class UpdateEmployeeDto {
  @IsOptional() @IsString()
  firstName?: string;

  @IsOptional() @IsString()
  lastName?: string;

  @IsOptional() @IsEmail()
  email?: string;

  @IsOptional() @IsString()
  phone?: string;

  @IsOptional() @IsString()
  department?: string;

  @IsOptional() @IsString()
  position?: string;

  @IsOptional() @IsNumber()
  salary?: number;

  @IsOptional() @IsEnum(EmployeeStatus)
  status?: EmployeeStatus;

  @IsOptional() @IsString()
  avatar?: string;
}
