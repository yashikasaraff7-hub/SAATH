import Mood, { MOOD_OPTIONS } from '../models/Mood.js';
import { getUserWellbeingAnalytics } from '../services/analyticsService.js';

export const createMood = async (req, res, next) => {
  try {
    const { mood, moodIntensity = 5, notes = '', tags = [], date } = req.body;

    if (!mood || !MOOD_OPTIONS.includes(mood)) {
      return res.status(400).json({
        success: false,
        message: `Please select a valid mood (${MOOD_OPTIONS.join(', ')}).`,
      });
    }

    const cleanedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10)
      : [];

    const entry = await Mood.create({
      userId: req.user._id,
      mood,
      moodIntensity: Math.min(10, Math.max(1, Number(moodIntensity) || 5)),
      notes: String(notes).trim(),
      tags: cleanedTags,
      date: date ? new Date(date) : new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Mood check-in saved.',
      mood: entry,
    });
  } catch (error) {
    next(error);
  }
};

export const getMoods = async (req, res, next) => {
  try {
    const { mood, startDate, endDate, limit = 100 } = req.query;
    const query = { userId: req.user._id };

    if (mood && MOOD_OPTIONS.includes(mood)) {
      query.mood = mood;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const moods = await Mood.find(query)
      .sort({ date: -1 })
      .limit(Math.min(200, Number(limit) || 100));

    res.json({
      success: true,
      count: moods.length,
      moods,
    });
  } catch (error) {
    next(error);
  }
};

export const getMoodAnalytics = async (req, res, next) => {
  try {
    const analytics = await getUserWellbeingAnalytics(req.user._id);
    res.json({
      success: true,
      analytics,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMood = async (req, res, next) => {
  try {
    const entry = await Mood.findOne({ _id: req.params.id, userId: req.user._id });
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Mood entry not found.',
      });
    }

    const { mood, moodIntensity, notes, tags, date } = req.body;
    if (mood !== undefined) {
      if (!MOOD_OPTIONS.includes(mood)) {
        return res.status(400).json({ success: false, message: 'Invalid mood value.' });
      }
      entry.mood = mood;
    }
    if (moodIntensity !== undefined) {
      entry.moodIntensity = Math.min(10, Math.max(1, Number(moodIntensity) || 5));
    }
    if (notes !== undefined) entry.notes = String(notes).trim();
    if (Array.isArray(tags)) {
      entry.tags = tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10);
    }
    if (date !== undefined) entry.date = new Date(date);

    await entry.save();

    res.json({
      success: true,
      message: 'Mood entry updated.',
      mood: entry,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMood = async (req, res, next) => {
  try {
    const deleted = await Mood.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Mood entry not found.',
      });
    }

    res.json({
      success: true,
      message: 'Mood entry deleted.',
    });
  } catch (error) {
    next(error);
  }
};
