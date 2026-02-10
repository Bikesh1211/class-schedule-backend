import { IsNotEmpty, IsDateString, IsEnum, IsArray, IsOptional, ValidateNested, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

// One-Time Class DTO
export class CreateClassDto {
  @IsNotEmpty() title: string;
  @IsNotEmpty() instructorId: string;
  @IsNotEmpty() roomTypeId: string;
  @IsDateString() startDateTime: string;
  @IsDateString() endDateTime: string;
}

export class UpdateClassDto {
  @IsOptional() title?: string;
  @IsOptional() instructorId?: string;
  @IsOptional() roomTypeId?: string;
  @IsOptional() startDateTime?: string;
  @IsOptional() endDateTime?: string;
}

// Recurring Class DTO
class TimeSlotDto {
  @IsNotEmpty() startTime: string; // "09:00"
  @IsNotEmpty() endTime: string;
}

export class CreateRecurringClassDto {
  @IsNotEmpty() title: string;
  @IsNotEmpty() instructorId: string;
  @IsNotEmpty() roomTypeId: string;

  @IsEnum(['DAILY','WEEKLY','MONTHLY','CUSTOM'])
  recurrenceType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';

  @IsDateString() startDate: string;
  @IsDateString() endDate: string;

  @IsOptional() @IsArray() @IsInt({ each: true }) @Min(0, { each: true }) @Max(6, { each: true }) daysOfWeek?: number[];
  @IsOptional() @IsArray() @IsInt({ each: true }) @Min(1, { each: true }) @Max(31, { each: true }) daysOfMonth?: number[];

  @IsArray() @ValidateNested({ each: true }) @Type(() => TimeSlotDto)
  timeSlots: TimeSlotDto[];
}
