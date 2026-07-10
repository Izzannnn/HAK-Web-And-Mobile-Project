import express from 'express';
import {
  getCommentsByReport,
  createComment,
  updateComment,
  deleteComment,
} from '../controllers/commentController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:reportId', getCommentsByReport);
router.post('/:reportId', authMiddleware, createComment);
router.put('/:id', authMiddleware, updateComment);
router.delete('/:id', authMiddleware, deleteComment);

export default router;