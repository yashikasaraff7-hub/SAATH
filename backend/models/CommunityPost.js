import mongoose from 'mongoose';

export const COMMUNITY_CATEGORIES = [
  'Positive Experience',
  'Wellbeing Tip',
  'Encouragement',
  'Daily Win',
];

const communityPostSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    authorAlias: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      trim: true,
      minlength: [10, 'Post must be at least 10 characters'],
      maxlength: [1000, 'Post cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: COMMUNITY_CATEGORIES,
      default: 'Encouragement',
    },
    reactions: {
      heart: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      support: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      calm: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      celebrate: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    reports: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isHidden: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

communityPostSchema.index({ createdAt: -1 });

const CommunityPost = mongoose.model('CommunityPost', communityPostSchema);
export default CommunityPost;
