import { Injectable } from "@nestjs/common";
import { CreateInstructorDto, UpdateInstructorDto } from "./dto/create-instructor.dto";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

@Injectable()
export class InstructorService {
  constructor(
    @InjectModel('Instructor')
    private readonly instructorModel: Model<any>,
  ) {}

  async create(dto: CreateInstructorDto) {
    const instructor = await this.instructorModel.create(dto);
    return instructor;
  }

  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.instructorModel.find().skip(skip).limit(limit),
      this.instructorModel.countDocuments(),
    ]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    return this.instructorModel.findById(id);
  }

  async update(id: string, dto: UpdateInstructorDto) {
    return this.instructorModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async delete(id: string) {
    return this.instructorModel.findByIdAndDelete(id);
  }
}
