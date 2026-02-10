import { Schema, Types } from 'mongoose';

export const ClassSchema = new Schema(
  {
    title: { type: String, required: true },
    instructorId: { type: Types.ObjectId, ref: 'Instructor', required: true },
    roomTypeId: { type: Types.ObjectId, ref: 'RoomType', required: true },

    isRecurring: { type: Boolean, default: false },

    // One-Time Event
    startDateTime: { type: Date },
    endDateTime: { type: Date },

    // Recurring Event
    recurrence: {
      type: {
        type: String, // DAILY | WEEKLY | MONTHLY | CUSTOM
        enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM'],
      },
      startDate: { type: Date },
      endDate: { type: Date },

      daysOfWeek: { type: [Number], default: [] }, // 0-6
      daysOfMonth: { type: [Number], default: [] }, // 1-31

      timeSlots: [
        {
          startTime: { type: String, required: true }, // "09:00"
          endTime: { type: String, required: true },   // "10:00"
        },
      ],
    },
  },
  { timestamps: true },
);
