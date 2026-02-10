import { Schema, Types } from 'mongoose';

export const RoomTypeSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true },
    equipment: { type: [String], default: [] },
  },
  { timestamps: true }
);
