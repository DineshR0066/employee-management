import { IsString, IsNotEmpty, IsEnum, IsDateString } from 'class-validator';
import { LeaveType } from '../../schemas/leave.schema';

export class ApplyLeaveDto {
  @IsNotEmpty() @IsEnum(LeaveType)
  type: LeaveType;

  @IsNotEmpty() @IsDateString()
  startDate: string;

  @IsNotEmpty() @IsDateString()
  endDate: string;

  @IsNotEmpty() @IsString()
  reason: string;
}
