import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum PayrollStatus {
  DRAFT = 'DRAFT',
  GENERATED = 'GENERATED',
  PAID = 'PAID',
}

@Schema({ timestamps: true })
export class Payroll extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Employee', required: true })
  employeeId: Types.ObjectId;

  @Prop({ required: true })
  month: number;

  @Prop({ required: true })
  year: number;

  @Prop({ required: true })
  basicSalary: number;

  @Prop({ default: 0 })
  bonuses: number;

  @Prop({ default: 0 })
  deductions: number;

  @Prop({ default: 0 })
  taxDeduction: number;

  @Prop({ required: true })
  netPay: number;

  @Prop({ default: 0 })
  unpaidLeaveDays: number;

  @Prop({ default: 22 })
  workingDays: number;

  @Prop({ enum: PayrollStatus, default: PayrollStatus.GENERATED })
  status: PayrollStatus;
}

export const PayrollSchema = SchemaFactory.createForClass(Payroll);
PayrollSchema.index({ employeeId: 1 });
PayrollSchema.index({ month: 1, year: 1 });
PayrollSchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });
