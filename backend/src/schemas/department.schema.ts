import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Department extends Document {
  @Prop({ required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: Types.ObjectId, ref: 'Employee' })
  managerId: Types.ObjectId;

  @Prop({ trim: true })
  description: string;
}

export const DepartmentSchema = SchemaFactory.createForClass(Department);
