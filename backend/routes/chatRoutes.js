import express from 'express';
import { sendMessage, getChatHistory, deleteConversation } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';
import { chatLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/message', chatLimiter, sendMessage);
router.get('/history', getChatHistory);
router.delete('/:conversationId', deleteConversation);

export default router;
