import { Controller, Post, Get, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ClassService } from './class.service';
import { successResponse } from 'src/common/request-response';
import { CreateClassDto, CreateRecurringClassDto, UpdateClassDto } from './dto/create-class.dto';

@Controller('classes')
export class ClassController {
  constructor(private readonly service: ClassService) {}

  @Post('one-time')
  async create(@Body() dto: CreateClassDto) {

    const data = await this.service.create(dto);
    return successResponse('Class created', 'One-time class added successfully', data);
  }

  @Post('recurring')
  async createRecurring(@Body() dto: CreateRecurringClassDto) {
    const data = await this.service.createRecurring(dto);
    return successResponse('Class created', 'Recurring class added successfully', data);
  }

  @Get()
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    const result = await this.service.findAll(+page, +limit);
    return successResponse('Classes fetched', 'Class list loaded', result.data, result.pagination);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const data = await this.service.findById(id);
    return successResponse('Class fetched', 'Class loaded', data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.service.delete(id);
    return successResponse('Class deleted', 'Class removed successfully', {});
  }

  @Get('calendar-range')
  async getCalendar(@Query('from') from: string, @Query('to') to: string) {
    const data = await this.service.getCalendar(from, to);
    return successResponse('Classes fetched', 'Calendar data loaded', data);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateClassDto) {
    const data = await this.service.update(id, dto);
    return successResponse('Class updated', 'Class updated successfully', data);
  }
}
