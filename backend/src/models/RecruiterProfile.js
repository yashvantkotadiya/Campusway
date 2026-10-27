import mongoose from 'mongoose';

const recruiterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    fullName: {
      type: String,
      required: [true, 'Recruiter full name is required'],
      trim: true
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    companyWebsite: {
      type: String,
      trim: true
    },
    companyIndustry: {
      type: String,
      trim: true
    },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '500+'],
      default: '11-50'
    },
    companyBio: {
      type: String,
      maxlength: [2000, 'Company bio cannot exceed 2000 characters']
    },
    companyLocation: {
      type: String,
      trim: true
    },
    companyLogo: {
      type: String
    },
    phone: {
      type: String,
      trim: true
    },
    isVerified: {
      type: Boolean,
      default: true // Placement approved / verified recruiter
    }
  },
  {
    timestamps: true
  }
);

export const RecruiterProfile = mongoose.model('RecruiterProfile', recruiterProfileSchema);
