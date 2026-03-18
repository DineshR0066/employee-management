import { IsString, IsNotEmpty, IsNumber, Min, Max, IsOptional, ValidateNested, IsDateString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class RatingsDto {
  @IsNumber() @Min(1) @Max(5)
  punctuality: number;

  @IsNumber() @Min(1) @Max(5)
  productivity: number;

  @IsNumber() @Min(1) @Max(5)
  teamwork: number;

  @IsNumber() @Min(1) @Max(5)
  communication: number;
}

export class CreateGoalDto {
  @IsNotEmpty() @IsString()
  title: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsDateString()
  deadline?: string;
}

export class UpdateGoalDto {
  @IsOptional() @IsEnum(['OPEN', 'IN_PROGRESS', 'COMPLETED'])
  status?: string;

  @IsOptional() @IsString()
  description?: string;
}

export class CreateReviewDto {
  @IsNotEmpty() @IsString()
  employeeId: string;

  @IsNotEmpty() @IsString()
  period: string;

  @ValidateNested()
  @Type(() => RatingsDto)
  ratings: RatingsDto;

  @IsOptional() @IsString()
  feedback?: string;
}
