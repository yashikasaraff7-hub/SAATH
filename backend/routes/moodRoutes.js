import express from 'express';
import {
  createMood,
  getMoods,
  getMoodAnalytics,
  updateMood,
  deleteMood,
} from '../controllers/moodController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', createMood);
router.get('/', getMoods);
router.get('/analytics', getMoodAnalytics);
router.put('/:id', updateMood);
router.delete('/:id', deleteMood);

export default router;
