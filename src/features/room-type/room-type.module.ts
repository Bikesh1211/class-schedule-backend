import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RoomTypeController } from './room-type.controller';
import { RoomTypeService } from './room-type.service';
import { RoomTypeSchema } from './room-type.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'RoomType', schema: RoomTypeSchema }]),
  ],
  controllers: [RoomTypeController],
  providers: [RoomTypeService],
  exports: [RoomTypeService], // Export if other modules need it
})
export class RoomTypeModule {}
