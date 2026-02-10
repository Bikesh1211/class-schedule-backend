import { IsNotEmpty, IsNumber, IsOptional, IsArray } from 'class-validator';

export class CreateRoomTypeDto {
  @IsNotEmpty()
  name: string;

  @IsNumber()
  capacity: number;

  @IsOptional()
  @IsArray()
  equipment?: string[];
}

export class UpdateRoomTypeDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  capacity?: number;

  @IsOptional()
  @IsArray()
  equipment?: string[];
}
