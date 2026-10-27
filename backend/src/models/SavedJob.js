import mongoose from 'mongoose';

const savedJobSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// One saved job entry per student per job
savedJobSchema.index({ student: 1, job: 1 }, { unique: true });

export const SavedJob = mongoose.model('SavedJob', savedJobSchema);
