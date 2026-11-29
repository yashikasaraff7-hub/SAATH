import express from 'express';
import { getResources, getResourceById, toggleBookmark } from '../controllers/resourceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getResources);
router.post('/bookmark', toggleBookmark);
router.get('/:id', getResourceById);

export default router;
