import { Document, Model, Schema, model, models } from 'mongoose';

// Event document shape used across the app.
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // ISO date string (YYYY-MM-DD)
  time: string; // 24-hour time string (HH:mm)
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Helper to generate URL-friendly slugs from titles.
const slugifyTitle = (title: string): string =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-') // replace non-alphanumeric groups with hyphen
    .replace(/^-+|-+$/g, ''); // trim leading/trailing hyphens

// Common options for required, non-empty strings.
const requiredNonEmptyString = {
  type: String,
  required: true,
  trim: true,
  validate: {
    validator(value: string): boolean {
      return value.trim().length > 0;
    },
    message: 'Field is required and cannot be empty.',
  },
};

const EventSchema = new Schema<IEvent>(
  {
    title: {
      ...requiredNonEmptyString,
    },
    slug: {
      type: String,
      unique: true,
      index: true, // unique index for fast lookup by slug
    },
    description: {
      ...requiredNonEmptyString,
    },
    overview: {
      ...requiredNonEmptyString,
    },
    image: {
      ...requiredNonEmptyString,
    },
    venue: {
      ...requiredNonEmptyString,
    },
    location: {
      ...requiredNonEmptyString,
    },
    date: {
      ...requiredNonEmptyString,
    },
    time: {
      ...requiredNonEmptyString,
    },
    mode: {
      ...requiredNonEmptyString,
    },
    audience: {
      ...requiredNonEmptyString,
    },
    agenda: {
      type: [String],
      required: true,
      validate: {
        validator(value: string[]): boolean {
          return (
            Array.isArray(value) &&
            value.length > 0 &&
            value.every((v) => typeof v === 'string' && v.trim().length > 0)
          );
        },
        message: 'Agenda must contain at least one non-empty item.',
      },
    },
    organizer: {
      ...requiredNonEmptyString,
    },
    tags: {
      type: [String],
      required: true,
      validate: {
        validator(value: string[]): boolean {
          return (
            Array.isArray(value) &&
            value.length > 0 &&
            value.every((v) => typeof v === 'string' && v.trim().length > 0)
          );
        },
        message: 'Tags must contain at least one non-empty item.',
      },
    },
  },
  {
    // createdAt and updatedAt are managed automatically.
    timestamps: true,
  }
);

// Pre-save hook to generate slug, normalize date/time, and enforce validation.
EventSchema.pre('save', function (this: IEvent, next) {
  const doc = this;

  // Extra runtime validation to ensure required string fields are non-empty.
  const requiredFields: Array<keyof IEvent> = [
    'title',
    'description',
    'overview',
    'image',
    'venue',
    'location',
    'date',
    'time',
    'mode',
    'audience',
    'organizer',
  ];

  for (const field of requiredFields) {
    const value = doc[field];
    if (typeof value !== 'string' || value.trim().length === 0) {
      return next(new Error(`"${String(field)}" is required and cannot be empty.`));
    }
  }

  // Normalize date to ISO string (YYYY-MM-DD) while keeping it stored as a string.
  const parsedDate = new Date(doc.date);
  if (Number.isNaN(parsedDate.getTime())) {
    return next(new Error('Invalid date format. Expected a parseable date string.'));
  }
  doc.date = parsedDate.toISOString().slice(0, 10);

  // Normalize time to 24-hour HH:mm format.
  const timeMatch = doc.time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!timeMatch) {
    return next(new Error('Time must be in HH:mm 24-hour format.'));
  }

  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return next(new Error('Time must represent a valid 24-hour time.'));
  }

  doc.time = `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}`;

  // Generate slug only when title is new or changed to avoid unnecessary updates.
  if (doc.isNew || doc.isModified('title')) {
    doc.slug = slugifyTitle(doc.title);
  }

  next();
});

export const Event: Model<IEvent> =
  (models.Event as Model<IEvent> | undefined) ?? model<IEvent>('Event', EventSchema);
