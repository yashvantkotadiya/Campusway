import mongoose from 'mongoose';
import { APPLICATION_STATUS } from '../config/constants.js';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUS),
      required: true
    },
    note: {
      type: String,
      trim: true
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
      index: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student applicant reference is required'],
      index: true
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recruiter owner reference is required'],
      index: true
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume document is required']
    },
    resumeFilename: {
      type: String
    },
    coverLetter: {
      type: String,
      maxlength: [3000, 'Cover letter cannot exceed 3000 characters']
    },
    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUS),
      default: APPLICATION_STATUS.APPLIED,
      index: true
    },
    statusHistory: [statusHistorySchema],
    recruiterNotes: {
      type: String,
      maxlength: [1000, 'Recruiter notes cannot exceed 1000 characters']
    }
  },
  {
    timestamps: true
  }
);

// STRICT ENFORCEMENT: Enforce one application per student per job
applicationSchema.index({ job: 1, student: 1 }, { unique: true });

// Performance indexes for recruiter and student queries
applicationSchema.index({ student: 1, createdAt: -1 });
applicationSchema.index({ recruiter: 1, status: 1, createdAt: -1 });
applicationSchema.index({ job: 1, status: 1 });

export const Application = mongoose.model('Application', applicationSchema);
