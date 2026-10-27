import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { AuditLog } from '../models/AuditLog.js';
import { ROLES, JOB_STATUS, AUDIT_ACTIONS } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/response.util.js';
import { recordAuditLog } from '../utils/audit.util.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalRecruiters,
      totalJobs,
      activeJobs,
      totalApplications,
      applicationsByStatus,
      recentAuditLogs
    ] = await Promise.all([
      User.countDocuments({ role: ROLES.STUDENT }),
      User.countDocuments({ role: ROLES.RECRUITER }),
      Job.countDocuments(),
      Job.countDocuments({ status: JOB_STATUS.ACTIVE }),
      Application.countDocuments(),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      AuditLog.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
    ]);

    const statusCounts = {};
    applicationsByStatus.forEach((item) => {
      statusCounts[item._id] = item.count;
    });

    return sendSuccess(res, 200, 'Admin platform statistics retrieved', {
      metrics: {
        totalStudents,
        totalRecruiters,
        totalJobs,
        activeJobs,
        totalApplications
      },
      statusCounts,
      recentAuditLogs
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 15 } = req.query;

    const query = {};
    if (role && role !== 'all') {
      query.role = role;
    }

    if (search && search.trim()) {
      query.email = new RegExp(search.trim(), 'i');
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [users, totalUsers] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(query)
    ]);

    // Attach student/recruiter name to user records
    const userIds = users.map((u) => u._id);
    const [studentProfiles, recruiterProfiles] = await Promise.all([
      StudentProfile.find({ user: { $in: userIds } }).lean(),
      RecruiterProfile.find({ user: { $in: userIds } }).lean()
    ]);

    const studentMap = new Map(studentProfiles.map((p) => [p.user.toString(), p]));
    const recruiterMap = new Map(recruiterProfiles.map((p) => [p.user.toString(), p]));

    const enrichedUsers = users.map((u) => {
      const idStr = u._id.toString();
      const profile = studentMap.get(idStr) || recruiterMap.get(idStr) || null;
      return {
        ...u,
        profile
      };
    });

    return sendSuccess(res, 200, 'Users retrieved successfully', enrichedUsers, {
      page: pageNum,
      limit: limitNum,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limitNum)
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Safety rule: Admin cannot deactivate their own account
    if (id === req.user.id) {
      return sendError(res, 400, 'Security constraint: You cannot deactivate your own administrative account.');
    }

    const user = await User.findById(id);
    if (!user) {
      return sendError(res, 404, 'User not found.');
    }

    user.isActive = !user.isActive;
    await user.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.USER_STATUS_CHANGE,
      entityType: 'User',
      entityId: user._id,
      details: { targetEmail: user.email, newActiveStatus: user.isActive }
    });

    return sendSuccess(res, 200, `User account ${user.isActive ? 'activated' : 'suspended'} successfully.`, {
      id: user._id,
      email: user.email,
      isActive: user.isActive
    });
  } catch (error) {
    next(error);
  }
};

export const getAllJobsAdmin = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 15 } = req.query;

    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { company: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(query)
        .populate('recruiter', 'email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(query)
    ]);

    return sendSuccess(res, 200, 'All jobs retrieved for admin moderation', jobs, {
      page: pageNum,
      limit: limitNum,
      totalJobs,
      totalPages: Math.ceil(totalJobs / limitNum)
    });
  } catch (error) {
    next(error);
  }
};

export const toggleJobStatusAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !Object.values(JOB_STATUS).includes(status)) {
      return sendError(res, 400, 'A valid job status is required.');
    }

    const job = await Job.findById(id);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    job.status = status;
    await job.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.JOB_UPDATE,
      entityType: 'Job',
      entityId: job._id,
      details: { newStatus: status, moderatedByAdmin: true }
    });

    return sendSuccess(res, 200, `Job status updated to '${status}'.`, job);
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const { action, page = 1, limit = 20 } = req.query;

    const query = {};
    if (action && action !== 'all') {
      query.action = action;
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [logs, totalLogs] = await Promise.all([
      AuditLog.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      AuditLog.countDocuments(query)
    ]);

    return sendSuccess(res, 200, 'Audit logs retrieved', logs, {
      page: pageNum,
      limit: limitNum,
      totalLogs,
      totalPages: Math.ceil(totalLogs / limitNum)
    });
  } catch (error) {
    next(error);
  }
};

export const exportApplicationsCSV = async (req, res, next) => {
  try {
    const applications = await Application.find()
      .populate('job', 'title company location employmentType')
      .populate('student', 'email')
      .sort({ createdAt: -1 })
      .lean();

    const studentIds = applications.map((a) => a.student?._id || a.student);
    const profiles = await StudentProfile.find({ user: { $in: studentIds } }).lean();
    const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

    // Format CSV
    const headers = ['Application ID', 'Job Title', 'Company', 'Candidate Name', 'Candidate Email', 'University', 'Degree', 'CGPA', 'Status', 'Applied At'];
    const rows = applications.map((app) => {
      const studentId = (app.student?._id || app.student)?.toString();
      const profile = profileMap.get(studentId);
      return [
        app._id,
        `"${(app.job?.title || 'Unknown').replace(/"/g, '""')}"`,
        `"${(app.job?.company || 'Unknown').replace(/"/g, '""')}"`,
        `"${(profile?.fullName || 'N/A').replace(/"/g, '""')}"`,
        app.student?.email || 'N/A',
        `"${(profile?.university || 'N/A').replace(/"/g, '""')}"`,
        `"${(profile?.degree || 'N/A').replace(/"/g, '""')}"`,
        profile?.cgpa || 'N/A',
        app.status,
        new Date(app.createdAt).toISOString()
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="campusway_applications.csv"');
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};
