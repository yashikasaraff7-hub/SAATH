import Resource, { RESOURCE_CATEGORIES } from '../models/Resource.js';
import User from '../models/User.js';

export const getResources = async (req, res, next) => {
  try {
    const { category, search, bookmarked } = req.query;
    const query = {};

    if (category && RESOURCE_CATEGORIES.includes(category)) {
      query.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { description: regex }, { tags: regex }, { category: regex }];
    }

    let userBookmarks = [];
    if (req.user) {
      userBookmarks = (req.user.bookmarkedResources || []).map((id) => String(id));
      if (bookmarked === 'true') {
        query._id = { $in: req.user.bookmarkedResources || [] };
      }
    }

    const resources = await Resource.find(query).sort({ createdAt: 1 });

    const enriched = resources.map((r) => ({
      ...r.toObject(),
      isBookmarked: userBookmarks.includes(String(r._id)),
    }));

    res.json({
      success: true,
      count: enriched.length,
      resources: enriched,
    });
  } catch (error) {
    next(error);
  }
};

export const getResourceById = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    const isBookmarked = req.user
      ? (req.user.bookmarkedResources || []).some((id) => String(id) === String(resource._id))
      : false;

    res.json({
      success: true,
      resource: {
        ...resource.toObject(),
        isBookmarked,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const toggleBookmark = async (req, res, next) => {
  try {
    const { resourceId } = req.body;
    if (!resourceId) {
      return res.status(400).json({
        success: false,
        message: 'Resource ID is required.',
      });
    }

    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    const user = await User.findById(req.user._id);
    const exists = user.bookmarkedResources.some((id) => String(id) === String(resourceId));

    if (exists) {
      user.bookmarkedResources = user.bookmarkedResources.filter(
        (id) => String(id) !== String(resourceId)
      );
    } else {
      user.bookmarkedResources.push(resourceId);
    }

    await user.save();

    res.json({
      success: true,
      bookmarked: !exists,
      bookmarkedResources: user.bookmarkedResources,
      message: !exists ? 'Resource bookmarked.' : 'Bookmark removed.',
    });
  } catch (error) {
    next(error);
  }
};
