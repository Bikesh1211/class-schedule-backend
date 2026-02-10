import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InstructorModule } from './features/instructor/instructor.module';
import { RoomTypeModule } from './features/room-type/room-type.module';
import { ClassModule } from './features/class/class.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
    }),
    InstructorModule,
    RoomTypeModule,
    ClassModule,
  ],
})
export class AppModule {}
