import { Document, Model, Schema, Types, model, models } from 'mongoose';
import { Event } from './event.model';

// Booking document shape used across the app.
export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

// Simple but robust email validation regex.
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true, // index for efficient queries by event
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      validate: {
        validator(value: string): boolean {
          return emailRegex.test(value);
        },
        message: 'Invalid email address.',
      },
    },
  },
  {
    // createdAt and updatedAt are managed automatically.
    timestamps: true,
  }
);

// Additional index on eventId for optimized read patterns.
BookingSchema.index({ eventId: 1 });

// Pre-save hook to validate email and ensure referenced event exists.
BookingSchema.pre('save', async function (this: IBooking, next) {
  const doc = this;

  // Defensive email validation in the hook as well.
  if (!emailRegex.test(doc.email)) {
    return next(new Error('Invalid email address.'));
  }

  // Ensure the referenced Event exists before creating a booking.
  const eventExists = await Event.exists({ _id: doc.eventId });
  if (!eventExists) {
    return next(new Error('Referenced event does not exist.'));
  }

  next();
});

export const Booking: Model<IBooking> =
  (models.Booking as Model<IBooking> | undefined) ?? model<IBooking>('Booking', BookingSchema);
