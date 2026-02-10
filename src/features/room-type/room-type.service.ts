import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { CreateRoomTypeDto, UpdateRoomTypeDto } from "./room-type.dto";

@Injectable()
export class RoomTypeService {
  constructor(
    @InjectModel('RoomType')
    private readonly roomTypeModel: Model<any>,
  ) {}

  async create(dto: CreateRoomTypeDto) {
    return this.roomTypeModel.create(dto);
  }

  async findAll() {
    return this.roomTypeModel.find();
  }

  async update(id: string, dto: UpdateRoomTypeDto) {
    return this.roomTypeModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async delete(id: string) {
    return this.roomTypeModel.findByIdAndDelete(id);
  }
}
