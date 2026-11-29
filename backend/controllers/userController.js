import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Mood from '../models/Mood.js';
import Journal from '../models/Journal.js';
import Chat from '../models/Chat.js';
import CommunityPost from '../models/CommunityPost.js';
import { getUserWellbeingAnalytics } from '../services/analyticsService.js';

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('bookmarkedResources');
    const activity = await getUserWellbeingAnalytics(req.user._id);

    res.json({
      success: true,
      user: user.toSafeJSON(),
      activitySummary: {
        streak: activity.streak,
        totalMoods: activity.totalMoods,
        totalJournals: activity.totalJournals,
        totalConversations: activity.totalConversations,
        wellbeingScore: activity.wellbeingScore,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, profilePicture, wellbeingGoals, dailyCheckInReminder, currentPassword, newPassword } =
      req.body;

    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Optional password change flow
    if (newPassword !== undefined && newPassword !== '') {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Please enter your current password to set a new password.',
        });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long.',
        });
      }
      const salt = await bcrypt.genSalt(12);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
    }

    if (name !== undefined) {
      if (name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Name must be at least 2 characters.',
        });
      }
      user.name = name.trim();
    }

    if (bio !== undefined) user.bio = String(bio).trim().slice(0, 300);
    if (profilePicture !== undefined) {
      if (String(profilePicture).length > 2000000) {
        return res.status(400).json({
          success: false,
          message: 'Profile image is too large. Please choose a smaller image (under 1.5MB).',
        });
      }
      user.profilePicture = profilePicture;
    }
    if (Array.isArray(wellbeingGoals)) {
      user.wellbeingGoals = wellbeingGoals.map((g) => String(g).trim()).filter(Boolean).slice(0, 8);
    }
    if (typeof dailyCheckInReminder === 'boolean') {
      user.dailyCheckInReminder = dailyCheckInReminder;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user._id;

    await Promise.all([
      Mood.deleteMany({ userId }),
      Journal.deleteMany({ userId }),
      Chat.deleteMany({ userId }),
      CommunityPost.deleteMany({ userId }),
      CommunityPost.updateMany(
        {},
        {
          $pull: {
            'reactions.heart': userId,
            'reactions.support': userId,
            'reactions.calm': userId,
            'reactions.celebrate': userId,
            reports: userId,
          },
        }
      ),
      User.findByIdAndDelete(userId),
    ]);

    res.json({
      success: true,
      message: 'Your account and personal wellbeing data have been permanently deleted.',
    });
  } catch (error) {
    next(error);
  }
};
