import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { CreateInstructorDto, UpdateInstructorDto } from "./dto/create-instructor.dto";
import { InstructorService } from "./instructor.service";
import { successResponse } from "src/common/request-response";

@Controller('instructors')
export class InstructorController {
  constructor(private readonly service: InstructorService) {}

  @Post()
  async create(@Body() dto: CreateInstructorDto) {
    const data = await this.service.create(dto);
    return successResponse(
      'Instructor created',
      'Instructor added successfully',
      data,
    );
  }

  @Get()
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    const result = await this.service.findAll(+page, +limit);
    return successResponse(
      'Instructors fetched',
      'Instructor list loaded',
      result.data,
      result.pagination,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const data = await this.service.findById(id);
    return successResponse(
      'Instructor fetched',
      'Instructor loaded',
      data,
    );
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateInstructorDto) {
    const data = await this.service.update(id, dto);
    return successResponse(
      'Instructor updated',
      'Instructor updated successfully',
      data,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.service.delete(id);
    return successResponse(
      'Instructor deleted',
      'Instructor removed successfully',
      {},
    );
  }
}
