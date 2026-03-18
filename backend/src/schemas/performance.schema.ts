import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class Ratings {
  @Prop({ min: 1, max: 5, default: 3 })
  punctuality: number;

  @Prop({ min: 1, max: 5, default: 3 })
  productivity: number;

  @Prop({ min: 1, max: 5, default: 3 })
  teamwork: number;

  @Prop({ min: 1, max: 5, default: 3 })
  communication: number;
}

export const RatingsSchema = SchemaFactory.createForClass(Ratings);

@Schema()
export class Goal {
  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ enum: ['OPEN', 'IN_PROGRESS', 'COMPLETED'], default: 'OPEN' })
  status: string;

  @Prop()
  deadline?: Date;
}

export const GoalSchema = SchemaFactory.createForClass(Goal);

@Schema({ timestamps: true })
export class Performance extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Employee', required: true })
  employeeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Employee' })
  reviewerId: Types.ObjectId;

  @Prop({ required: true })
  period: string;

  @Prop({ type: RatingsSchema, default: () => ({}) })
  ratings: Ratings;

  @Prop()
  feedback: string;

  @Prop({ type: [GoalSchema], default: [] })
  goals: Goal[];

  @Prop({ default: 0 })
  score: number;
}

export const PerformanceSchema = SchemaFactory.createForClass(Performance);
PerformanceSchema.index({ employeeId: 1 });
PerformanceSchema.index({ reviewerId: 1 });
