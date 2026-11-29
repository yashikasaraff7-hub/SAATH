import CommunityPost, { COMMUNITY_CATEGORIES } from '../models/CommunityPost.js';
import { generateAnonymousAlias, moderateCommunityContent } from '../utils/moderation.js';
import { detectCrisisIntent } from '../utils/crisisDetector.js';

const REACTION_TYPES = ['heart', 'support', 'calm', 'celebrate'];

const formatPostForClient = (post, currentUserId) => {
  const uid = String(currentUserId);
  return {
    _id: post._id,
    authorAlias: post.authorAlias,
    content: post.content,
    category: post.category,
    isMine: String(post.userId) === uid,
    createdAt: post.createdAt,
    reactions: {
      heart: post.reactions?.heart?.length || 0,
      support: post.reactions?.support?.length || 0,
      calm: post.reactions?.calm?.length || 0,
      celebrate: post.reactions?.celebrate?.length || 0,
    },
    userReactions: {
      heart: (post.reactions?.heart || []).some((id) => String(id) === uid),
      support: (post.reactions?.support || []).some((id) => String(id) === uid),
      calm: (post.reactions?.calm || []).some((id) => String(id) === uid),
      celebrate: (post.reactions?.celebrate || []).some((id) => String(id) === uid),
    },
  };
};

export const getPosts = async (req, res, next) => {
  try {
    const { category } = req.query;
    const query = { isHidden: false };

    if (category && COMMUNITY_CATEGORIES.includes(category)) {
      query.category = category;
    }

    const posts = await CommunityPost.find(query).sort({ createdAt: -1 }).limit(60);

    res.json({
      success: true,
      myAlias: generateAnonymousAlias(req.user._id),
      posts: posts.map((post) => formatPostForClient(post, req.user._id)),
    });
  } catch (error) {
    next(error);
  }
};

export const createPost = async (req, res, next) => {
  try {
    const { content, category = 'Encouragement' } = req.body;

    if (detectCrisisIntent(content)) {
      return res.status(400).json({
        success: false,
        code: 'CRISIS_DETECTED',
        message:
          'It sounds like you may be going through a crisis. For immediate support, please open SAATH AI or call 988 (US/Canada), 14416 (India Tele-MANAS), or your local emergency services.',
      });
    }

    const check = moderateCommunityContent(content);
    if (!check.allowed) {
      return res.status(400).json({
        success: false,
        message: check.reason,
      });
    }

    const post = await CommunityPost.create({
      userId: req.user._id,
      authorAlias: generateAnonymousAlias(req.user._id),
      content: content.trim(),
      category: COMMUNITY_CATEGORIES.includes(category) ? category : 'Encouragement',
    });

    res.status(201).json({
      success: true,
      message: 'Shared anonymously with the SAATH community.',
      post: formatPostForClient(post, req.user._id),
    });
  } catch (error) {
    next(error);
  }
};

export const reactToPost = async (req, res, next) => {
  try {
    const { reactionType } = req.body;
    if (!REACTION_TYPES.includes(reactionType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reaction type.',
      });
    }

    const post = await CommunityPost.findById(req.params.id);
    if (!post || post.isHidden) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const uid = String(req.user._id);
    const currentList = post.reactions[reactionType] || [];
    const alreadyReacted = currentList.some((id) => String(id) === uid);

    if (alreadyReacted) {
      post.reactions[reactionType] = currentList.filter((id) => String(id) !== uid);
    } else {
      post.reactions[reactionType].push(req.user._id);
    }

    await post.save();

    res.json({
      success: true,
      post: formatPostForClient(post, req.user._id),
    });
  } catch (error) {
    next(error);
  }
};

export const reportPost = async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const uid = String(req.user._id);
    if (!post.reports.some((id) => String(id) === uid)) {
      post.reports.push(req.user._id);
      if (post.reports.length >= 3) {
        post.isHidden = true;
      }
      await post.save();
    }

    res.json({
      success: true,
      message: 'Thank you. This post has been flagged for safety review.',
    });
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const deleted = await CommunityPost.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Post not found or you do not have permission to delete it.',
      });
    }

    res.json({
      success: true,
      message: 'Post deleted.',
    });
  } catch (error) {
    next(error);
  }
};
