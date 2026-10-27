import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true },
  degree: { type: String, required: true },
  fieldOfStudy: { type: String },
  startYear: { type: Number },
  endYear: { type: Number },
  grade: { type: String }
}, { _id: true });

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  techStack: [{ type: String }],
  link: { type: String },
  githubUrl: { type: String }
}, { _id: true });

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    university: {
      type: String,
      trim: true
    },
    degree: {
      type: String,
      trim: true
    },
    major: {
      type: String,
      trim: true
    },
    graduationYear: {
      type: Number
    },
    cgpa: {
      type: Number,
      min: [0, 'CGPA cannot be negative'],
      max: [10, 'CGPA cannot exceed 10']
    },
    bio: {
      type: String,
      maxlength: [1000, 'Bio cannot exceed 1000 characters']
    },
    location: {
      type: String,
      trim: true
    },
    skills: [{
      type: String,
      trim: true
    }],
    education: [educationSchema],
    projects: [projectSchema],
    resumeUrl: {
      type: String
    },
    resumeFilename: {
      type: String
    },
    resumeUploadedAt: {
      type: Date
    },
    linkedinUrl: {
      type: String,
      trim: true
    },
    githubUrl: {
      type: String,
      trim: true
    },
    portfolioUrl: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
