import express from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { getPosts, createPost, toggleLike, addComment, deletePost } from '../controllers/post.controller.js';

const router = express.Router();

router.get('/', getPosts);
router.post('/', protect, createPost);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/comment', protect, addComment);
router.delete('/:id', protect, deletePost);

export default router;
