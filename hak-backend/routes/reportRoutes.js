import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  getPublicReports,
  getAllReports,
  getMyReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
  respondReport,
  banReport,
  getHistory,
  getStatistik,
} from '../controllers/reportController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Format gambar tidak didukung'));
  },
  limits: { fileSize: 2 * 1024 * 1024 },
});

const router = express.Router();

// Spesifik routes HARUS di atas /:id supaya tidak tertangkap sebagai id
router.get('/public', getPublicReports);
router.get('/statistik', getStatistik);
router.get('/my/reports', authMiddleware, getMyReports);
router.get('/admin/history', authMiddleware, roleMiddleware('admin', 'super_admin'), getHistory);

// Admin
router.get('/', authMiddleware, roleMiddleware('admin', 'super_admin'), getAllReports);
router.post('/:id/respond', authMiddleware, roleMiddleware('admin', 'super_admin'), respondReport);
router.put('/:id/ban', authMiddleware, roleMiddleware('admin', 'super_admin'), banReport);

// User CRUD
router.post('/', authMiddleware, upload.single('image'), createReport);
router.put('/:id', authMiddleware, upload.single('image'), updateReport);
router.delete('/:id', authMiddleware, deleteReport);

// Dynamic /:id PALING BAWAH
router.get('/:id', authMiddleware, getReportById);

export default router;
