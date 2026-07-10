import express from 'express';
import { toggleVote, getVoteCount } from '../controllers/voteController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:reportId', authMiddleware, toggleVote);
router.get('/:reportId', authMiddleware, getVoteCount);

export default router;