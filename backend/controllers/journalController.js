import Journal, { JOURNAL_CATEGORIES } from '../models/Journal.js';

export const createJournal = async (req, res, next) => {
  try {
    const { title, content, mood = '', category = 'Daily Thoughts', tags = [] } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Journal title and content are required.',
      });
    }

    const cleanedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10)
      : [];

    const journal = await Journal.create({
      userId: req.user._id,
      title: title.trim(),
      content: content.trim(),
      mood,
      category: JOURNAL_CATEGORIES.includes(category) ? category : 'Daily Thoughts',
      tags: cleanedTags,
    });

    res.status(201).json({
      success: true,
      message: 'Journal entry saved privately.',
      journal,
    });
  } catch (error) {
    next(error);
  }
};

export const getJournals = async (req, res, next) => {
  try {
    const { search, category, mood, date } = req.query;
    const query = { userId: req.user._id };

    if (category && JOURNAL_CATEGORIES.includes(category)) {
      query.category = category;
    }
    if (mood) {
      query.mood = mood;
    }
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { content: regex }, { tags: regex }];
    }

    const journals = await Journal.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: journals.length,
      journals,
    });
  } catch (error) {
    next(error);
  }
};

export const getJournalById = async (req, res, next) => {
  try {
    const journal = await Journal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!journal) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found.',
      });
    }

    res.json({
      success: true,
      journal,
    });
  } catch (error) {
    next(error);
  }
};

export const updateJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!journal) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found.',
      });
    }

    const { title, content, mood, category, tags } = req.body;
    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: 'Title cannot be empty.' });
      }
      journal.title = title.trim();
    }
    if (content !== undefined) {
      if (!content.trim()) {
        return res.status(400).json({ success: false, message: 'Content cannot be empty.' });
      }
      journal.content = content.trim();
    }
    if (mood !== undefined) journal.mood = mood;
    if (category !== undefined && JOURNAL_CATEGORIES.includes(category)) {
      journal.category = category;
    }
    if (Array.isArray(tags)) {
      journal.tags = tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10);
    }

    await journal.save();

    res.json({
      success: true,
      message: 'Journal entry updated.',
      journal,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteJournal = async (req, res, next) => {
  try {
    const deleted = await Journal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found.',
      });
    }

    res.json({
      success: true,
      message: 'Journal entry deleted.',
    });
  } catch (error) {
    next(error);
  }
};
