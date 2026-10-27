import express from 'express';
import {
  getDashboardStats,
  getUsers,
  toggleUserStatus,
  getAllJobsAdmin,
  toggleJobStatusAdmin,
  getAuditLogs,
  exportApplicationsCSV
} from '../controllers/admin.controller.js';
import { authenticate, requireRoles } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

// All routes require authenticated Admin
router.use(authenticate, requireRoles(ROLES.ADMIN));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/jobs', getAllJobsAdmin);
router.patch('/jobs/:id/status', toggleJobStatusAdmin);
router.get('/audit-logs', getAuditLogs);
router.get('/export/applications-csv', exportApplicationsCSV);

export default router;
