import mongoose from 'mongoose';
import { EMPLOYMENT_TYPE, WORKPLACE_TYPE, EXPERIENCE_LEVEL, JOB_STATUS } from '../config/constants.js';

const jobSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recruiter owner is required'],
      index: true
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    workplaceType: {
      type: String,
      enum: Object.values(WORKPLACE_TYPE),
      default: WORKPLACE_TYPE.ON_SITE
    },
    employmentType: {
      type: String,
      enum: Object.values(EMPLOYMENT_TYPE),
      default: EMPLOYMENT_TYPE.FULL_TIME
    },
    experienceLevel: {
      type: String,
      enum: Object.values(EXPERIENCE_LEVEL),
      default: EXPERIENCE_LEVEL.ENTRY_LEVEL
    },
    department: {
      type: String,
      trim: true,
      default: 'Engineering'
    },
    salaryMin: {
      type: Number,
      min: [0, 'Salary minimum cannot be negative']
    },
    salaryMax: {
      type: Number,
      min: [0, 'Salary maximum cannot be negative']
    },
    salaryCurrency: {
      type: String,
      default: 'INR'
    },
    description: {
      type: String,
      required: [true, 'Job description is required']
    },
    requirements: [{
      type: String,
      trim: true
    }],
    responsibilities: [{
      type: String,
      trim: true
    }],
    benefits: [{
      type: String,
      trim: true
    }],
    skillsRequired: [{
      type: String,
      trim: true
    }],
    deadline: {
      type: Date
    },
    vacancies: {
      type: Number,
      default: 1,
      min: [1, 'Must have at least 1 vacancy']
    },
    status: {
      type: String,
      enum: Object.values(JOB_STATUS),
      default: JOB_STATUS.ACTIVE,
      index: true
    },
    applicationsCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Compound text index for search queries
jobSchema.index(
  {
    title: 'text',
    company: 'text',
    description: 'text',
    skillsRequired: 'text',
    location: 'text'
  },
  {
    weights: {
      title: 10,
      skillsRequired: 6,
      company: 5,
      description: 2,
      location: 2
    },
    name: 'JobSearchIndex'
  }
);

// Indexes for fast filtering & sorting
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ recruiter: 1, status: 1, createdAt: -1 });
jobSchema.index({ employmentType: 1, workplaceType: 1, experienceLevel: 1 });

export const Job = mongoose.model('Job', jobSchema);
