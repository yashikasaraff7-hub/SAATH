import express from 'express';
import {
  getPosts,
  createPost,
  reactToPost,
  reportPost,
  deletePost,
} from '../controllers/communityController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/posts', getPosts);
router.post('/posts', createPost);
router.post('/posts/:id/react', reactToPost);
router.post('/posts/:id/report', reportPost);
router.delete('/posts/:id', deletePost);

export default router;
