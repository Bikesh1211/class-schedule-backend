import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { RoomTypeService } from "./room-type.service";
import { CreateRoomTypeDto, UpdateRoomTypeDto } from "./room-type.dto";
import { successResponse } from "src/common/request-response";

@Controller('room-types')
export class RoomTypeController {
  constructor(private readonly service: RoomTypeService) {}

  @Post()
  async create(@Body() dto: CreateRoomTypeDto) {
    const data = await this.service.create(dto);
    return successResponse(
      'Room type created',
      'Room type added successfully',
      data,
    );
  }

  @Get()
  async findAll() {
    const data = await this.service.findAll();
    return successResponse(
      'Room types fetched',
      'Room type list loaded',
      data,
    );
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateRoomTypeDto) {
    const data = await this.service.update(id, dto);
    return successResponse(
      'Room type updated',
      'Room type updated successfully',
      data,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.service.delete(id);
    return successResponse(
      'Room type deleted',
      'Room type removed successfully',
      {},
    );
  }
}
