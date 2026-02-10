import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InstructorController } from './instructor.controller';
import { InstructorService } from './instructor.service';
import { InstructorSchema } from './instructor.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Instructor', schema: InstructorSchema }]),
  ],
  controllers: [InstructorController],
  providers: [InstructorService],
  exports: [InstructorService], // Export if other modules (like ClassModule) need it
})
export class InstructorModule {}
