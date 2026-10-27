import express from 'express';
import {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplications,
  updateApplicationStatus
} from '../controllers/application.controller.js';
import { authenticate, requireRoles } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

// Student routes
router.post('/jobs/:jobId/apply', authenticate, requireRoles(ROLES.STUDENT), applyToJob);
router.get('/my-applications', authenticate, requireRoles(ROLES.STUDENT), getMyApplications);
router.patch('/:id/withdraw', authenticate, requireRoles(ROLES.STUDENT), withdrawApplication);

// Recruiter & Admin routes
router.get('/job/:jobId', authenticate, requireRoles(ROLES.RECRUITER, ROLES.ADMIN), getJobApplications);
router.patch('/:id/status', authenticate, requireRoles(ROLES.RECRUITER, ROLES.ADMIN), updateApplicationStatus);

export default router;
