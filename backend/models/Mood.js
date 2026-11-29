import mongoose from 'mongoose';

export const MOOD_OPTIONS = [
  'Happy',
  'Calm',
  'Neutral',
  'Sad',
  'Anxious',
  'Stressed',
  'Angry',
  'Tired',
];

const moodSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mood: {
      type: String,
      enum: {
        values: MOOD_OPTIONS,
        message: 'Invalid mood value',
      },
      required: [true, 'Mood selection is required'],
    },
    moodIntensity: {
      type: Number,
      min: [1, 'Intensity must be between 1 and 10'],
      max: [10, 'Intensity must be between 1 and 10'],
      default: 5,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
      default: '',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'You can add up to 10 emotion tags',
      },
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

moodSchema.index({ userId: 1, date: -1 });

const Mood = mongoose.model('Mood', moodSchema);
export default Mood;
