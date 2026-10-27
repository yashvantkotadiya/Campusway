import { Job } from '../models/Job.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { JOB_STATUS, AUDIT_ACTIONS } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/response.util.js';
import { recordAuditLog } from '../utils/audit.util.js';

export const getJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      workplaceType,
      employmentType,
      experienceLevel,
      department,
      minSalary,
      page = 1,
      limit = 10,
      sortBy = 'newest'
    } = req.query;

    const query = { status: JOB_STATUS.ACTIVE };

    // Search query across title, company, skills, description
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { skillsRequired: searchRegex },
        { description: searchRegex }
      ];
    }

    // Filter by location
    if (location && location.trim()) {
      query.location = new RegExp(location.trim(), 'i');
    }

    // Filter by workplace type
    if (workplaceType && workplaceType !== 'All') {
      query.workplaceType = workplaceType;
    }

    // Filter by employment type
    if (employmentType && employmentType !== 'All') {
      query.employmentType = employmentType;
    }

    // Filter by experience level
    if (experienceLevel && experienceLevel !== 'All') {
      query.experienceLevel = experienceLevel;
    }

    // Filter by department
    if (department && department !== 'All') {
      query.department = new RegExp(department.trim(), 'i');
    }

    // Filter by minimum salary
    if (minSalary && !isNaN(minSalary)) {
      query.salaryMax = { $gte: Number(minSalary) };
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sortBy === 'salaryHigh') {
      sortOption = { salaryMax: -1 };
    } else if (sortBy === 'deadline') {
      sortOption = { deadline: 1 };
    } else if (sortBy === 'popular') {
      sortOption = { applicationsCount: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate('recruiter', 'email')
        .lean(),
      Job.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalJobs / limitNum);

    return sendSuccess(res, 200, 'Jobs retrieved successfully', jobs, {
      page: pageNum,
      limit: limitNum,
      totalJobs,
      totalPages
    });
  } catch (error) {
    next(error);
  }
};

export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'email');
    if (!job) {
      return sendError(res, 404, 'Job opening not found.');
    }

    // Fetch recruiter's company profile
    const companyProfile = await RecruiterProfile.findOne({ user: job.recruiter?._id || job.recruiter });

    return sendSuccess(res, 200, 'Job details retrieved successfully', {
      job,
      companyProfile
    });
  } catch (error) {
    next(error);
  }
};

export const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
      location,
      workplaceType,
      employmentType,
      experienceLevel,
      department,
      salaryMin,
      salaryMax,
      salaryCurrency,
      description,
      requirements,
      responsibilities,
      benefits,
      skillsRequired,
      deadline,
      vacancies,
      status
    } = req.body;

    if (!title || !description || !location) {
      return sendError(res, 400, 'Title, description, and location are required.');
    }

    // Look up recruiter company name if not explicitly passed
    let resolvedCompany = company;
    if (!resolvedCompany) {
      const recProfile = await RecruiterProfile.findOne({ user: req.user.id });
      resolvedCompany = recProfile ? recProfile.companyName : 'Hiring Company';
    }

    const job = await Job.create({
      recruiter: req.user.id,
      title: title.trim(),
      company: resolvedCompany.trim(),
      location: location.trim(),
      workplaceType: workplaceType || 'On-site',
      employmentType: employmentType || 'Full-time',
      experienceLevel: experienceLevel || 'Entry-level (0-1 yrs)',
      department: department || 'Engineering',
      salaryMin: salaryMin || 0,
      salaryMax: salaryMax || 0,
      salaryCurrency: salaryCurrency || 'INR',
      description,
      requirements: Array.isArray(requirements) ? requirements : (requirements ? [requirements] : []),
      responsibilities: Array.isArray(responsibilities) ? responsibilities : (responsibilities ? [responsibilities] : []),
      benefits: Array.isArray(benefits) ? benefits : (benefits ? [benefits] : []),
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : (skillsRequired ? [skillsRequired] : []),
      deadline: deadline ? new Date(deadline) : null,
      vacancies: vacancies || 1,
      status: status || JOB_STATUS.ACTIVE
    });

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.JOB_CREATE,
      entityType: 'Job',
      entityId: job._id,
      details: { title: job.title, company: job.company }
    });

    return sendSuccess(res, 201, 'Job created successfully', job);
  } catch (error) {
    next(error);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return sendError(res, 404, 'Job opening not found.');
    }

    // Role & Ownership Check: Only job creator or admin can modify
    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 403, 'Unauthorized. You can only edit job listings that you own.');
    }

    const updatableFields = [
      'title',
      'company',
      'location',
      'workplaceType',
      'employmentType',
      'experienceLevel',
      'department',
      'salaryMin',
      'salaryMax',
      'salaryCurrency',
      'description',
      'requirements',
      'responsibilities',
      'benefits',
      'skillsRequired',
      'deadline',
      'vacancies',
      'status'
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.JOB_UPDATE,
      entityType: 'Job',
      entityId: job._id
    });

    return sendSuccess(res, 200, 'Job listing updated successfully', job);
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return sendError(res, 404, 'Job opening not found.');
    }

    if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 403, 'Unauthorized. You can only delete job listings that you own.');
    }

    await Job.findByIdAndDelete(job._id);

    await recordAuditLog({
      req,
      user: req.user,
      action: AUDIT_ACTIONS.JOB_DELETE,
      entityType: 'Job',
      entityId: job._id,
      details: { title: job.title }
    });

    return sendSuccess(res, 200, 'Job listing deleted successfully.');
  } catch (error) {
    next(error);
  }
};

export const getRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Recruiter jobs retrieved successfully', jobs);
  } catch (error) {
    next(error);
  }
};
