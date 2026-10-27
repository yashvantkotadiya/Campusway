import express from 'express';
import {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getRecruiterJobs
} from '../controllers/job.controller.js';
import { authenticate, requireRoles } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

// Public routes
router.get('/', getJobs);
router.get('/:id', getJobById);

// Recruiter & Admin protected routes
router.post('/', authenticate, requireRoles(ROLES.RECRUITER, ROLES.ADMIN), createJob);
router.get('/recruiter/my-jobs', authenticate, requireRoles(ROLES.RECRUITER, ROLES.ADMIN), getRecruiterJobs);
router.patch('/:id', authenticate, requireRoles(ROLES.RECRUITER, ROLES.ADMIN), updateJob);
router.delete('/:id', authenticate, requireRoles(ROLES.RECRUITER, ROLES.ADMIN), deleteJob);

export default router;
