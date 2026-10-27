import { SavedJob } from '../models/SavedJob.js';
import { Job } from '../models/Job.js';
import { sendSuccess, sendError } from '../utils/response.util.js';

export const toggleSaveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    const existing = await SavedJob.findOne({
      student: req.user.id,
      job: jobId
    });

    if (existing) {
      await SavedJob.findByIdAndDelete(existing._id);
      return sendSuccess(res, 200, 'Job removed from saved jobs', { isSaved: false });
    }

    await SavedJob.create({
      student: req.user.id,
      job: jobId
    });

    return sendSuccess(res, 201, 'Job bookmarked to saved jobs', { isSaved: true });
  } catch (error) {
    next(error);
  }
};

export const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ student: req.user.id })
      .populate('job')
      .sort({ createdAt: -1 })
      .lean();

    const jobs = saved.map((item) => item.job).filter(Boolean);
    return sendSuccess(res, 200, 'Saved jobs retrieved successfully', jobs);
  } catch (error) {
    next(error);
  }
};
