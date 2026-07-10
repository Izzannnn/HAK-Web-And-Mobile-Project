import express from 'express';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.post('/', authMiddleware, roleMiddleware('super_admin'), createCategory);
router.put('/:id', authMiddleware, roleMiddleware('super_admin'), updateCategory);
router.delete('/:id', authMiddleware, roleMiddleware('super_admin'), deleteCategory);

export default router;