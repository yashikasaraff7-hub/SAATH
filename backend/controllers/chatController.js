import Chat from '../models/Chat.js';
import { processChatMessage } from '../services/aiService.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, message } = req.body;
    const result = await processChatMessage({
      user: req.user,
      conversationId,
      message,
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getChatHistory = async (req, res, next) => {
  try {
    const { conversationId } = req.query;

    if (conversationId) {
      const chat = await Chat.findOne({
        userId: req.user._id,
        conversationId,
      });

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found.',
        });
      }

      return res.json({
        success: true,
        conversation: chat,
      });
    }

    const conversations = await Chat.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('conversationId title messages updatedAt createdAt');

    res.json({
      success: true,
      conversations,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteConversation = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (conversationId === 'all') {
      await Chat.deleteMany({ userId: req.user._id });
      return res.json({
        success: true,
        message: 'All conversations cleared.',
      });
    }

    const deleted = await Chat.findOneAndDelete({
      userId: req.user._id,
      conversationId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.',
      });
    }

    res.json({
      success: true,
      message: 'Conversation deleted.',
    });
  } catch (error) {
    next(error);
  }
};
