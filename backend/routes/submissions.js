import express from 'express';
import multer from 'multer';

import { auth, isAdmin } from '../middleware/auth.js';
import {
  createSubmission,
  listSubmissions,
  getSubmission,
  uploadAnnotation,
  listMySubmissions,
  generatePdf
} from '../controllers/submissionController.js';

const upload = multer({ dest: 'uploads/' });

const router = express.Router();

router.post('/', auth, upload.single('image'), createSubmission);
router.get('/mine', auth, listMySubmissions);
router.get('/', auth, isAdmin, listSubmissions);
router.get('/:id', auth, getSubmission);
router.post('/:id/annotate', auth, isAdmin, upload.single('annotated'), uploadAnnotation);
router.get('/:id/pdf', auth, generatePdf);

export default router;
