import express from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { getPosts, createPost, toggleLike, addComment, deletePost } from '../controllers/post.controller.js';

const router = express.Router();

// GET /api/posts - Get public feed (Public)
router.get('/', getPosts);

// POST /api/posts - Create post (Protected)
router.post('/', protect, createPost);

// POST /api/posts/:id/like - Toggle like on post (Protected)
router.post('/:id/like', protect, toggleLike);

// POST /api/posts/:id/comment - Add comment to post (Protected)
router.post('/:id/comment', protect, addComment);

// DELETE /api/posts/:id - Delete post (Protected)
router.delete('/:id', protect, deletePost);

export default router;
