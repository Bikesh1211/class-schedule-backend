import { IsEmail, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class CreateInstructorDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsArray()
  expertise?: string[];
}

export class UpdateInstructorDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  @IsArray()
  expertise?: string[];

  @IsOptional()
  isActive?: boolean;
}
