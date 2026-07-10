import express from 'express';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/userController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, roleMiddleware('super_admin'), getUsers);
router.get('/:id', authMiddleware, roleMiddleware('super_admin'), getUserById);
router.post('/', authMiddleware, roleMiddleware('super_admin'), createUser);
router.put('/:id', authMiddleware, roleMiddleware('super_admin'), updateUser);
router.delete('/:id', authMiddleware, roleMiddleware('super_admin'), deleteUser);

export default router;