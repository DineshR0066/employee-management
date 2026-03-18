import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateDepartmentDto {
  @IsNotEmpty() @IsString()
  name: string;

  @IsOptional() @IsString()
  managerId?: string;

  @IsOptional() @IsString()
  description?: string;
}

export class UpdateDepartmentDto {
  @IsOptional() @IsString()
  name?: string;

  @IsOptional() @IsString()
  managerId?: string;

  @IsOptional() @IsString()
  description?: string;
}
