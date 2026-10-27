import { StudentProfile } from '../models/StudentProfile.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { ROLES } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/response.util.js';

export const getProfile = async (req, res, next) => {
  try {
    let profile = null;
    if (req.user.role === ROLES.STUDENT) {
      profile = await StudentProfile.findOne({ user: req.user.id });
    } else if (req.user.role === ROLES.RECRUITER) {
      profile = await RecruiterProfile.findOne({ user: req.user.id });
    }

    if (!profile) {
      return sendError(res, 404, 'Profile not found.');
    }

    return sendSuccess(res, 200, 'Profile retrieved successfully', profile);
  } catch (error) {
    next(error);
  }
};

export const updateStudentProfile = async (req, res, next) => {
  try {
    const {
      fullName,
      phone,
      university,
      degree,
      major,
      graduationYear,
      cgpa,
      bio,
      location,
      skills,
      education,
      projects,
      linkedinUrl,
      githubUrl,
      portfolioUrl
    } = req.body;

    let profile = await StudentProfile.findOne({ user: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ user: req.user.id, fullName: fullName || 'Student' });
    }

    if (fullName) profile.fullName = fullName.trim();
    if (phone !== undefined) profile.phone = phone;
    if (university !== undefined) profile.university = university;
    if (degree !== undefined) profile.degree = degree;
    if (major !== undefined) profile.major = major;
    if (graduationYear !== undefined) profile.graduationYear = graduationYear;
    if (cgpa !== undefined) profile.cgpa = cgpa;
    if (bio !== undefined) profile.bio = bio;
    if (location !== undefined) profile.location = location;
    if (skills !== undefined) profile.skills = Array.isArray(skills) ? skills : [];
    if (education !== undefined) profile.education = Array.isArray(education) ? education : [];
    if (projects !== undefined) profile.projects = Array.isArray(projects) ? projects : [];
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;
    if (githubUrl !== undefined) profile.githubUrl = githubUrl;
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl;

    await profile.save();

    return sendSuccess(res, 200, 'Student profile updated successfully', profile);
  } catch (error) {
    next(error);
  }
};

export const updateRecruiterProfile = async (req, res, next) => {
  try {
    const {
      fullName,
      companyName,
      companyWebsite,
      companyIndustry,
      companySize,
      companyBio,
      companyLocation,
      phone
    } = req.body;

    let profile = await RecruiterProfile.findOne({ user: req.user.id });

    if (!profile) {
      profile = new RecruiterProfile({
        user: req.user.id,
        fullName: fullName || 'Recruiter',
        companyName: companyName || 'Company'
      });
    }

    if (fullName) profile.fullName = fullName.trim();
    if (companyName) profile.companyName = companyName.trim();
    if (companyWebsite !== undefined) profile.companyWebsite = companyWebsite;
    if (companyIndustry !== undefined) profile.companyIndustry = companyIndustry;
    if (companySize !== undefined) profile.companySize = companySize;
    if (companyBio !== undefined) profile.companyBio = companyBio;
    if (companyLocation !== undefined) profile.companyLocation = companyLocation;
    if (phone !== undefined) profile.phone = phone;

    await profile.save();

    return sendSuccess(res, 200, 'Recruiter company profile updated successfully', profile);
  } catch (error) {
    next(error);
  }
};

export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 400, 'No file uploaded. Please upload a PDF or DOCX file.');
    }

    // Construct relative URL accessible via static route
    const resumeUrl = `/uploads/resumes/${req.file.filename}`;
    const resumeFilename = req.file.originalname;

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user.id },
      {
        resumeUrl,
        resumeFilename,
        resumeUploadedAt: new Date()
      },
      { new: true, upsert: true }
    );

    return sendSuccess(res, 200, 'Resume uploaded successfully', {
      resumeUrl,
      resumeFilename,
      profile
    });
  } catch (error) {
    next(error);
  }
};
