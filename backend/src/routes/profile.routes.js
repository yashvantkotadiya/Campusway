import express from 'express';
import {
  getProfile,
  updateStudentProfile,
  updateRecruiterProfile,
  uploadResume
} from '../controllers/profile.controller.js';
import { authenticate, requireRoles } from '../middleware/auth.middleware.js';
import { uploadResume as multerUpload } from '../middleware/upload.middleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.get('/me', authenticate, getProfile);
router.put('/student', authenticate, requireRoles(ROLES.STUDENT), updateStudentProfile);
router.put('/recruiter', authenticate, requireRoles(ROLES.RECRUITER), updateRecruiterProfile);
router.post('/resume', authenticate, requireRoles(ROLES.STUDENT), multerUpload.single('resume'), uploadResume);

export default router;
