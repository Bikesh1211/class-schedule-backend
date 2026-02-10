import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import dayjs from 'dayjs';
import Redis from 'ioredis';
import { CreateClassDto, CreateRecurringClassDto, UpdateClassDto } from './dto/create-class.dto';
import { errorResponse } from 'src/common/request-response';

const redis = new Redis();

// Define occurrence type explicitly
type Occurrence = { start: Date; end: Date };

@Injectable()
export class ClassService {
  constructor(@InjectModel('Class') private readonly classModel: Model<any>) {}

  // One-Time Class
  async create(dto: CreateClassDto) {
    const { startDateTime, endDateTime, instructorId, roomTypeId } = dto;

    if (new Date(startDateTime) >= new Date(endDateTime)) {
      throw errorResponse('Validation Error', 'Invalid schedule input', [
        { field: 'startDateTime', message: 'Start time must be before end time' },
      ]);
    }

    const conflict = await this.classModel.findOne({
      isRecurring: false,
      $or: [
        { instructorId, startDateTime: { $lt: new Date(endDateTime) }, endDateTime: { $gt: new Date(startDateTime) } },
        { roomTypeId, startDateTime: { $lt: new Date(endDateTime) }, endDateTime: { $gt: new Date(startDateTime) } },
      ],
    });

    if (conflict) {
      throw errorResponse('Validation Error', 'Schedule conflict detected', [
        { field: 'startDateTime', message: 'Instructor or Room already booked at this time' },
      ]);
    }

    const newClass = await this.classModel.create({ ...dto, isRecurring: false });
    await this.clearCache();
    return newClass;
  }

  // Recurring Class
  async createRecurring(dto: CreateRecurringClassDto) {
    const recurrence = {
      type: dto.recurrenceType,
      startDate: dto.startDate,
      endDate: dto.endDate,
      daysOfWeek: dto.daysOfWeek || [],
      daysOfMonth: dto.daysOfMonth || [],
      timeSlots: dto.timeSlots,
    };

    const occurrences: Occurrence[] = this.generateRecurringOccurrences(recurrence);

    // Check conflicts
    for (const occ of occurrences) {
      const conflict = await this.classModel.findOne({
        $or: [
          { instructorId: dto.instructorId, startDateTime: { $lt: occ.end }, endDateTime: { $gt: occ.start } },
          { roomTypeId: dto.roomTypeId, startDateTime: { $lt: occ.end }, endDateTime: { $gt: occ.start } },
        ],
      });
      if (conflict) {
        throw errorResponse('Validation Error', 'Schedule conflict detected', [
          { field: 'startDateTime', message: 'Instructor or Room already booked at this time' },
        ]);
      }
    }

    const newClass = await this.classModel.create({
      title: dto.title,
      instructorId: dto.instructorId,
      roomTypeId: dto.roomTypeId,
      isRecurring: true,
      recurrence,
    });

    await this.clearCache();
    return newClass;
  }

  // Generate occurrences for recurring classes
  generateRecurringOccurrences(recurrence: any): Occurrence[] {
    const occurrences: Occurrence[] = [];
    let current = dayjs(recurrence.startDate);
    const end = dayjs(recurrence.endDate);

    while (current.isBefore(end) || current.isSame(end, 'day')) {
      let generateForDay = false;

      switch (recurrence.type) {
        case 'DAILY':
          generateForDay = true;
          break;
        case 'WEEKLY':
          generateForDay = recurrence.daysOfWeek.includes(current.day());
          break;
        case 'MONTHLY':
          generateForDay = recurrence.daysOfMonth.includes(current.date());
          break;
        case 'CUSTOM':
          generateForDay = recurrence.daysOfWeek.includes(current.day());
          break;
      }

      if (generateForDay) {
        for (const slot of recurrence.timeSlots) {
          const startTime = dayjs(current.format('YYYY-MM-DD') + 'T' + slot.startTime);
          const endTime = dayjs(current.format('YYYY-MM-DD') + 'T' + slot.endTime);
          occurrences.push({ start: startTime.toDate(), end: endTime.toDate() });
        }
      }

      current = current.add(1, 'day');
    }

    return occurrences;
  }

  // Fetch classes with Redis caching
  async getCalendar(fromDate: string, toDate: string) {
    const cacheKey = `classes:calendar:${fromDate}:${toDate}`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const classes = await this.classModel.find().lean();
    const allEvents: Array<{ start: Date; end: Date; title: string; instructorId: string; roomTypeId: string }> = [];

    for (const c of classes) {
      if (c.isRecurring && c.recurrence) {
        const occurrences = this.generateRecurringOccurrences(c.recurrence);
        occurrences.forEach(o => {
          allEvents.push({ ...o, title: c.title, instructorId: c.instructorId, roomTypeId: c.roomTypeId });
        });
      } else {
        allEvents.push({
          start: c.startDateTime,
          end: c.endDateTime,
          title: c.title,
          instructorId: c.instructorId,
          roomTypeId: c.roomTypeId,
        });
      }
    }

    await redis.set(cacheKey, JSON.stringify(allEvents), 'EX', 600);
    return allEvents;
  }

  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.classModel.find().skip(skip).limit(limit).populate('instructorId').populate('roomTypeId'),
      this.classModel.countDocuments(),
    ]);

    return { data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    return this.classModel.findById(id).populate('instructorId').populate('roomTypeId');
  }

  async update(id: string, dto: UpdateClassDto) {
    if (dto.startDateTime && dto.endDateTime && new Date(dto.startDateTime) >= new Date(dto.endDateTime)) {
      throw errorResponse('Validation Error', 'Invalid schedule input', [
        { field: 'startDateTime', message: 'Start time must be before end time' },
      ]);
    }
    const updatedClass = await this.classModel.findByIdAndUpdate(id, dto, { new: true });
    await this.clearCache();
    return updatedClass;
  }

  async delete(id: string) {
    await this.classModel.findByIdAndDelete(id);
    await this.clearCache();
    return {};
  }

  private async clearCache() {
    const keys = await redis.keys('classes:calendar:*');
    if (keys.length) await redis.del(keys);
  }
}
