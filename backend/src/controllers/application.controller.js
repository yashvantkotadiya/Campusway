import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { APPLICATION_STATUS, JOB_STATUS, AUDIT_ACTIONS } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/response.util.js';
import { recordAuditLog } from '../utils/audit.util.js';

export const applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { coverLetter, resumeUrl, resumeFilename } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return sendError(res, 404, 'Job opening not found.');
    }

    if (job.status !== JOB_STATUS.ACTIVE) {
      return sendError(res, 400, 'Applications are currently closed for this position.');
    }

    // Duplicate Check: Enforce one application per student per job
    const existingApplication = await Application.findOne({
      job: jobId,
      student: req.user.id
    });

    if (existingApplication) {
      return sendError(res, 409, 'You have already submitted an application for this job opening.');
    }

    // Resolve resume: either passed explicitly or fetched from student profile
    let resolvedResumeUrl = resumeUrl;
    let resolvedResumeFilename = resumeFilename;

    if (!resolvedResumeUrl) {
      const studentProfile = await StudentProfile.findOne({ user: req.user.id });
      if (!studentProfile || !studentProfile.resumeUrl) {
        return sendError(res, 400, 'Please upload a resume in your profile or attach one to your application.');
      }
      resolvedResumeUrl = studentProfile.resumeUrl;
      resolvedResumeFilename = studentProfile.resumeFilename || 'resume.pdf';
    }

    const application = await Application.create({
      job: job._id,
      student: req.user.id,
      recruiter: job.recruiter,
      resumeUrl: resolvedResumeUrl,
      resumeFilename: resolvedResumeFilename,
      coverLetter: coverLetter ? coverLetter.trim() : '',
      status: APPLICATION_STATUS.APPLIED,
      statusHistory: [
        {
          status: APPLICATION_STATUS.APPLIED,
          note: 'Application successfully submitted by candidate',
          changedAt: new Date(),
          changedBy: req.user.id
        }
      ]
    });

    // Increment application count on the job
    await Job.findByIdAndUpdate(job._id, { $inc: { applicationsCount: 1 } });

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.APPLICATION_SUBMIT,
      entityType: 'Application',
      entityId: application._id,
      details: { jobId: job._id, jobTitle: job.title }
    });

    return sendSuccess(res, 201, 'Application submitted successfully', application);
  } catch (error) {
    next(error);
  }
};

export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate('job', 'title company location employmentType workplaceType status salaryMin salaryMax salaryCurrency')
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'My applications retrieved successfully', applications);
  } catch (error) {
    next(error);
  }
};

export const withdrawApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    const application = await Application.findById(id);
    if (!application) {
      return sendError(res, 404, 'Application not found.');
    }

    // Ownership check
    if (application.student.toString() !== req.user.id) {
      return sendError(res, 403, 'Unauthorized. You can only withdraw your own applications.');
    }

    // Business Rule: Can only withdraw if status is applied or reviewing
    const withdrawableStatuses = [APPLICATION_STATUS.APPLIED, APPLICATION_STATUS.REVIEWING];
    if (!withdrawableStatuses.includes(application.status)) {
      return sendError(
        res,
        400,
        `Cannot withdraw application with status '${application.status}'. Only pending or in-review applications may be withdrawn.`
      );
    }

    application.status = APPLICATION_STATUS.WITHDRAWN;
    application.statusHistory.push({
      status: APPLICATION_STATUS.WITHDRAWN,
      note: 'Withdrawn by student',
      changedAt: new Date(),
      changedBy: req.user.id
    });

    await application.save();

    // Decrement job applications count
    await Job.findByIdAndUpdate(application.job, { $inc: { applicationsCount: -1 } });

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.APPLICATION_WITHDRAW,
      entityType: 'Application',
      entityId: application._id
    });

    return sendSuccess(res, 200, 'Application withdrawn successfully', application);
  } catch (error) {
    next(error);
  }
};

export const getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { status, search } = req.query;

    const job = await Job.findById(jobId);
    if (!job) {
      return sendError(res, 404, 'Job opening not found.');
    }

    // Recruiter Ownership Isolation
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 403, 'Unauthorized. You can only view applicants for your own job listings.');
    }

    const query = { job: jobId };
    if (status && status !== 'all') {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('student', 'email')
      .sort({ createdAt: -1 })
      .lean();

    // Attach student profile info (name, university, degree, CGPA, skills)
    const studentUserIds = applications.map((app) => app.student?._id || app.student);
    const profiles = await StudentProfile.find({ user: { $in: studentUserIds } }).lean();
    const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

    let enrichedApplications = applications.map((app) => {
      const studentId = (app.student?._id || app.student)?.toString();
      const profile = profileMap.get(studentId) || null;
      return {
        ...app,
        studentProfile: profile
      };
    });

    // Optional name/skill filter
    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      enrichedApplications = enrichedApplications.filter((app) => {
        const name = app.studentProfile?.fullName?.toLowerCase() || '';
        const skills = (app.studentProfile?.skills || []).map((s) => s.toLowerCase());
        return name.includes(term) || skills.some((s) => s.includes(term));
      });
    }

    return sendSuccess(res, 200, 'Job applications retrieved successfully', enrichedApplications);
  } catch (error) {
    next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, recruiterNotes, note } = req.body;

    if (!status || !Object.values(APPLICATION_STATUS).includes(status)) {
      return sendError(res, 400, 'A valid application status is required.');
    }

    const application = await Application.findById(id).populate('job');
    if (!application) {
      return sendError(res, 404, 'Application not found.');
    }

    // Ownership check on the job
    const jobRecruiterId = application.job?.recruiter?.toString();
    if (jobRecruiterId !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 403, 'Unauthorized. You can only update applications for your own listings.');
    }

    application.status = status;
    if (recruiterNotes !== undefined) {
      application.recruiterNotes = recruiterNotes;
    }

    application.statusHistory.push({
      status,
      note: note || `Status updated to ${status} by recruiter`,
      changedAt: new Date(),
      changedBy: req.user.id
    });

    await application.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.APPLICATION_STATUS_CHANGE,
      entityType: 'Application',
      entityId: application._id,
      details: { newStatus: status }
    });

    return sendSuccess(res, 200, 'Application status updated successfully', application);
  } catch (error) {
    next(error);
  }
};
