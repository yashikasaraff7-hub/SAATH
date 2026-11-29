import mongoose from 'mongoose';
import { MOOD_OPTIONS } from './Mood.js';

export const JOURNAL_CATEGORIES = [
  'Gratitude',
  'Personal Reflection',
  'Stress',
  'Achievements',
  'Daily Thoughts',
];

const journalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Journal title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    content: {
      type: String,
      required: [true, 'Journal content is required'],
      trim: true,
      maxlength: [10000, 'Content cannot exceed 10000 characters'],
    },
    mood: {
      type: String,
      enum: [...MOOD_OPTIONS, ''],
      default: '',
    },
    category: {
      type: String,
      enum: JOURNAL_CATEGORIES,
      default: 'Daily Thoughts',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'You can add up to 10 tags',
      },
    },
  },
  {
    timestamps: true,
  }
);

journalSchema.index({ userId: 1, createdAt: -1 });

const Journal = mongoose.model('Journal', journalSchema);
export default Journal;
