import express from 'express';
import { toggleSaveJob, getSavedJobs } from '../controllers/savedJob.controller.js';
import { authenticate, requireRoles } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

router.use(authenticate, requireRoles(ROLES.STUDENT));
router.post('/toggle/:jobId', toggleSaveJob);
router.get('/', getSavedJobs);

export default router;
