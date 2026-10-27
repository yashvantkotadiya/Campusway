import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { SavedJob } from '../models/SavedJob.js';
import { AuditLog } from '../models/AuditLog.js';
import { ROLES, JOB_STATUS, EMPLOYMENT_TYPE, WORKPLACE_TYPE, EXPERIENCE_LEVEL, APPLICATION_STATUS, AUDIT_ACTIONS } from '../config/constants.js';

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('[Seed] Connected to MongoDB. Clearing existing collections...');

    // Clear all existing data for clean demo
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      RecruiterProfile.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      SavedJob.deleteMany({}),
      AuditLog.deleteMany({})
    ]);

    console.log('[Seed] Existing collections purged.');

    // 1. Create Admin
    const adminUser = await User.create({
      email: 'admin@campusway.edu',
      password: 'AdminPassword123!',
      role: ROLES.ADMIN,
      isActive: true,
      lastLogin: new Date()
    });
    console.log('✅ Admin user created: admin@campusway.edu (Password: AdminPassword123!)');

    // 2. Create Recruiters
    const recruiterData = [
      {
        email: 'recruiter.techcorp@example.com',
        password: 'RecruiterPassword123!',
        fullName: 'Vikram Malhotra',
        companyName: 'TechCorp Cloud Systems',
        companyWebsite: 'https://techcorp-example.com',
        companyIndustry: 'Cloud Infrastructure & AI',
        companySize: '201-500',
        companyLocation: 'Bengaluru, Karnataka',
        companyBio: 'TechCorp builds scalable cloud infrastructure, AI microservices, and enterprise web solutions for high-growth global teams.'
      },
      {
        email: 'recruiter.greenleaf@example.com',
        password: 'RecruiterPassword123!',
        fullName: 'Meera Nambiar',
        companyName: 'GreenLeaf Analytics',
        companyWebsite: 'https://greenleaf-example.com',
        companyIndustry: 'FinTech & Sustainability',
        companySize: '51-200',
        companyLocation: 'Hyderabad, Telangana',
        companyBio: 'GreenLeaf Analytics provides institutional investors with high-frequency ESG analytics and data-driven sustainability models.'
      },
      {
        email: 'recruiter.apex@example.com',
        password: 'RecruiterPassword123!',
        fullName: 'Siddharth Roy',
        companyName: 'Apex Creative Labs',
        companyWebsite: 'https://apexlabs-example.com',
        companyIndustry: 'Design Systems & Digital Products',
        companySize: '11-50',
        companyLocation: 'Pune, Maharashtra',
        companyBio: 'Apex Creative Labs crafts delightful, human-centered web experiences, design systems, and consumer mobile applications.'
      }
    ];

    const recruiterUsers = [];
    for (const rec of recruiterData) {
      const user = await User.create({
        email: rec.email,
        password: rec.password,
        role: ROLES.RECRUITER,
        isActive: true,
        lastLogin: new Date()
      });

      await RecruiterProfile.create({
        user: user._id,
        fullName: rec.fullName,
        companyName: rec.companyName,
        companyWebsite: rec.companyWebsite,
        companyIndustry: rec.companyIndustry,
        companySize: rec.companySize,
        companyLocation: rec.companyLocation,
        companyBio: rec.companyBio,
        isVerified: true
      });

      recruiterUsers.push(user);
    }
    console.log(`✅ ${recruiterUsers.length} Recruiter accounts created (Password: RecruiterPassword123!)`);

    // 3. Create Students
    const studentData = [
      {
        email: 'aarav.sharma@campusway.edu',
        password: 'StudentPassword123!',
        fullName: 'Aarav Sharma',
        phone: '+91 98765 43210',
        university: 'National Institute of Technology',
        degree: 'Bachelor of Technology (B.Tech)',
        major: 'Computer Science and Engineering',
        graduationYear: 2026,
        cgpa: 8.92,
        bio: 'Passionate full-stack developer with hands-on experience building MERN stack web applications, REST APIs, and responsive React interfaces.',
        location: 'Bengaluru, India',
        skills: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Git', 'Tailwind CSS', 'REST APIs'],
        resumeUrl: '/uploads/resumes/sample_resume_aarav.pdf',
        resumeFilename: 'Aarav_Sharma_Resume.pdf'
      },
      {
        email: 'priya.patel@campusway.edu',
        password: 'StudentPassword123!',
        fullName: 'Priya Patel',
        phone: '+91 98123 45678',
        university: 'Vellore Institute of Technology',
        degree: 'Master of Computer Applications (MCA)',
        major: 'Software Development & Cloud Systems',
        graduationYear: 2026,
        cgpa: 9.35,
        bio: 'MCA final-year student specializing in backend architecture, microservices, and database optimization. Winner of Smart India Hackathon.',
        location: 'Pune, India',
        skills: ['Node.js', 'Express.js', 'MongoDB', 'Python', 'Docker', 'PostgreSQL', 'System Design', 'Git'],
        resumeUrl: '/uploads/resumes/sample_resume_priya.pdf',
        resumeFilename: 'Priya_Patel_Resume.pdf'
      },
      {
        email: 'rohit.verma@campusway.edu',
        password: 'StudentPassword123!',
        fullName: 'Rohit Verma',
        phone: '+91 97890 12345',
        university: 'Delhi Technological University',
        degree: 'Bachelor of Technology (B.Tech)',
        major: 'Information Technology',
        graduationYear: 2026,
        cgpa: 8.45,
        bio: 'Frontend enthusiast focused on web accessibility, modern CSS, micro-interactions, and component-driven architecture with React.',
        location: 'New Delhi, India',
        skills: ['React.js', 'JavaScript', 'TypeScript', 'CSS3', 'HTML5', 'Figma', 'UI/UX Design', 'Redux'],
        resumeUrl: '/uploads/resumes/sample_resume_rohit.pdf',
        resumeFilename: 'Rohit_Verma_Resume.pdf'
      },
      {
        email: 'ananya.sen@campusway.edu',
        password: 'StudentPassword123!',
        fullName: 'Ananya Sen',
        phone: '+91 96543 21098',
        university: 'BITS Pilani',
        degree: 'B.E. Computer Science',
        major: 'Data Science & Intelligent Systems',
        graduationYear: 2026,
        cgpa: 9.10,
        bio: 'Aspiring data engineer and backend developer with strong analytical foundation, SQL query tuning, and machine learning pipelines.',
        location: 'Hyderabad, India',
        skills: ['Python', 'SQL', 'MongoDB', 'Node.js', 'Pandas', 'Data Structures', 'REST APIs', 'Git'],
        resumeUrl: '/uploads/resumes/sample_resume_ananya.pdf',
        resumeFilename: 'Ananya_Sen_Resume.pdf'
      }
    ];

    const studentUsers = [];
    for (const stu of studentData) {
      const user = await User.create({
        email: stu.email,
        password: stu.password,
        role: ROLES.STUDENT,
        isActive: true,
        lastLogin: new Date()
      });

      await StudentProfile.create({
        user: user._id,
        fullName: stu.fullName,
        phone: stu.phone,
        university: stu.university,
        degree: stu.degree,
        major: stu.major,
        graduationYear: stu.graduationYear,
        cgpa: stu.cgpa,
        bio: stu.bio,
        location: stu.location,
        skills: stu.skills,
        resumeUrl: stu.resumeUrl,
        resumeFilename: stu.resumeFilename,
        education: [
          {
            institution: stu.university,
            degree: stu.degree,
            fieldOfStudy: stu.major,
            startYear: 2022,
            endYear: stu.graduationYear,
            grade: `CGPA: ${stu.cgpa}/10.0`
          }
        ],
        projects: [
          {
            title: 'Campus Placement & Recruitment Portal',
            description: 'Architected end-to-end full-stack portal with role-based JWT authentication, resume upload pipelines, and dynamic job filtering.',
            techStack: ['React', 'Node.js', 'MongoDB', 'Express', 'Tailwind'],
            link: 'https://github.com/example/campus-portal'
          }
        ]
      });

      studentUsers.push(user);
    }
    console.log(`✅ ${studentUsers.length} Student accounts created (Password: StudentPassword123!)`);

    // 4. Create Job Listings
    const jobsData = [
      {
        recruiter: recruiterUsers[0]._id, // TechCorp
        title: 'Junior Full-Stack Developer (MERN)',
        company: 'TechCorp Cloud Systems',
        location: 'Bengaluru, Karnataka',
        workplaceType: WORKPLACE_TYPE.HYBRID,
        employmentType: EMPLOYMENT_TYPE.FULL_TIME,
        experienceLevel: EXPERIENCE_LEVEL.ENTRY_LEVEL,
        department: 'Software Engineering',
        salaryMin: 600000,
        salaryMax: 850000,
        salaryCurrency: 'INR',
        description: 'TechCorp is looking for passionate junior full-stack developers to join our Cloud Platform team. You will build customer-facing dashboards, create performant REST APIs, and collaborate closely with our senior architects.',
        requirements: [
          'Proficiency with JavaScript (ES6+), React.js, and Node.js',
          'Understanding of MongoDB schemas, indexing, and Mongoose ODM',
          'Familiarity with Git version control, REST conventions, and async programming',
          'Good problem-solving abilities and communication skills'
        ],
        responsibilities: [
          'Implement responsive, accessible UI components in React',
          'Develop modular Express.js controllers and middleware',
          'Write automated unit and integration tests'
        ],
        benefits: ['Health & Dental Insurance', 'Work-from-Home Stipend', 'Learning & Certification Budget', 'Mentorship Program'],
        skillsRequired: ['React.js', 'Node.js', 'MongoDB', 'Express.js', 'JavaScript', 'REST APIs'],
        vacancies: 4,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      },
      {
        recruiter: recruiterUsers[1]._id, // GreenLeaf
        title: 'Backend Node.js API Engineer',
        company: 'GreenLeaf Analytics',
        location: 'Hyderabad, Telangana',
        workplaceType: WORKPLACE_TYPE.REMOTE,
        employmentType: EMPLOYMENT_TYPE.FULL_TIME,
        experienceLevel: EXPERIENCE_LEVEL.ENTRY_LEVEL,
        department: 'Backend Engineering',
        salaryMin: 700000,
        salaryMax: 1000000,
        salaryCurrency: 'INR',
        description: 'Join our Core Data Engine team building resilient RESTful APIs, high-throughput microservices, and database connectors for green finance institutions.',
        requirements: [
          'Strong command of Node.js, Express, and asynchronous architecture',
          'Familiarity with NoSQL and relational database query optimization',
          'Knowledge of JWT authentication, role guards, and API rate limiting',
          'Degree in Computer Science, MCA, or related disciplines'
        ],
        responsibilities: [
          'Design clean, secure API routes and business services',
          'Implement validation layers and protect against common OWASP vulnerabilities',
          'Maintain test coverage using Supertest and Vitest'
        ],
        benefits: ['100% Remote Flexibility', 'Annual Retreat', 'Wellness Allowance', 'Performance Bonus'],
        skillsRequired: ['Node.js', 'Express.js', 'MongoDB', 'Docker', 'REST APIs', 'Git'],
        vacancies: 2,
        deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000)
      },
      {
        recruiter: recruiterUsers[2]._id, // Apex
        title: 'Frontend React Engineering Intern',
        company: 'Apex Creative Labs',
        location: 'Pune, Maharashtra',
        workplaceType: WORKPLACE_TYPE.ON_SITE,
        employmentType: EMPLOYMENT_TYPE.INTERNSHIP,
        experienceLevel: EXPERIENCE_LEVEL.STUDENT_INTERN,
        department: 'Product Design & Frontend',
        salaryMin: 30000,
        salaryMax: 40000,
        salaryCurrency: 'INR',
        description: 'Apex Creative Labs is hiring a 6-month Frontend Intern with a high bar for craft, typography, responsive layouts, and modern React practices. Convert beautiful Figma designs into interactive code.',
        requirements: [
          'Solid fundamentals of HTML5, CSS3, Flexbox, CSS Grid, and JavaScript',
          'Experience building reusable React components and hooks',
          'Eye for typography hierarchy, whitespace, and micro-interactions',
          'Available for a 6-month internship with pre-placement offer potential'
        ],
        responsibilities: [
          'Build reusable design-system components',
          'Ensure cross-browser compatibility and mobile responsiveness',
          'Optimize web performance and accessibility'
        ],
        benefits: ['Pre-Placement Offer (PPO) Opportunity', 'Catered Lunches & Snacks', 'MacBook provided'],
        skillsRequired: ['React.js', 'JavaScript', 'CSS3', 'HTML5', 'Figma', 'UI/UX Design'],
        vacancies: 3,
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000)
      },
      {
        recruiter: recruiterUsers[0]._id, // TechCorp
        title: 'Cloud & DevOps Graduate Trainee',
        company: 'TechCorp Cloud Systems',
        location: 'Bengaluru, Karnataka',
        workplaceType: WORKPLACE_TYPE.ON_SITE,
        employmentType: EMPLOYMENT_TYPE.FULL_TIME,
        experienceLevel: EXPERIENCE_LEVEL.ENTRY_LEVEL,
        department: 'Cloud Operations',
        salaryMin: 650000,
        salaryMax: 900000,
        salaryCurrency: 'INR',
        description: 'Kickstart your career in cloud infrastructure, containerization, CI/CD pipelines, and observability alongside industry veteran engineers.',
        requirements: [
          'Basic understanding of Linux shell scripting and networking fundamentals',
          'Exposure to Docker containers, Git workflows, and cloud concepts',
          'Enthusiasm for automation, reliability, and security practices'
        ],
        responsibilities: [
          'Monitor application health and error logs',
          'Assist in configuring CI/CD pipelines and deployment scripts',
          'Document operational runbooks and disaster recovery plans'
        ],
        benefits: ['Comprehensive Health Insurance', 'Annual Bonus', 'Transport Cab Service'],
        skillsRequired: ['Linux', 'Docker', 'Git', 'Shell Scripting', 'CI/CD'],
        vacancies: 2,
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
      },
      {
        recruiter: recruiterUsers[1]._id, // GreenLeaf
        title: 'Data Analyst & Python Intern',
        company: 'GreenLeaf Analytics',
        location: 'Hyderabad, Telangana',
        workplaceType: WORKPLACE_TYPE.HYBRID,
        employmentType: EMPLOYMENT_TYPE.INTERNSHIP,
        experienceLevel: EXPERIENCE_LEVEL.STUDENT_INTERN,
        department: 'Data Intelligence',
        salaryMin: 35000,
        salaryMax: 45000,
        salaryCurrency: 'INR',
        description: 'Work with massive datasets of corporate emissions, financial disclosures, and supply chain reports to derive actionable sustainability metrics.',
        requirements: [
          'Proficiency with Python, Pandas, NumPy, and SQL',
          'Ability to clean messy tabular datasets and generate summary visualizations',
          'Knowledge of basic statistics and exploratory data analysis'
        ],
        responsibilities: [
          'Build automated ingestion scripts for financial data feeds',
          'Create data validation dashboards and reports',
          'Collaborate with financial analysts to implement ESG scoring models'
        ],
        benefits: ['Hybrid Work Model', 'Paid Certification in Data Analytics', 'Letter of Recommendation'],
        skillsRequired: ['Python', 'SQL', 'Pandas', 'Data Analysis', 'MongoDB'],
        vacancies: 2,
        deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000)
      },
      {
        recruiter: recruiterUsers[2]._id, // Apex
        title: 'UI/UX Design & User Research Intern',
        company: 'Apex Creative Labs',
        location: 'Pune, Maharashtra',
        workplaceType: WORKPLACE_TYPE.HYBRID,
        employmentType: EMPLOYMENT_TYPE.INTERNSHIP,
        experienceLevel: EXPERIENCE_LEVEL.STUDENT_INTERN,
        department: 'Design Studio',
        salaryMin: 25000,
        salaryMax: 35000,
        salaryCurrency: 'INR',
        description: 'Create user journeys, wireframes, high-fidelity prototypes, and design systems for next-generation web and mobile products.',
        requirements: [
          'Strong portfolio showing case studies and UX problem solving',
          'Expertise in Figma, auto-layout, design tokens, and interactive components',
          'Understanding of user research methodologies and usability testing'
        ],
        responsibilities: [
          'Design intuitive user interfaces for student and recruiter workflows',
          'Participate in design critiques and usability testing sessions',
          'Deliver developer-ready design tokens and asset specs'
        ],
        benefits: ['PPO Opportunity', 'Creative Freedom', 'Mentorship from Principal Designers'],
        skillsRequired: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'Design Systems'],
        vacancies: 2,
        deadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000)
      }
    ];

    const createdJobs = [];
    for (const job of jobsData) {
      const created = await Job.create(job);
      createdJobs.push(created);
    }
    console.log(`✅ ${createdJobs.length} Job listings posted`);

    // 5. Create Applications connecting students to jobs with varied statuses
    const applicationsToCreate = [
      {
        job: createdJobs[0]._id, // Junior Full-Stack Developer
        student: studentUsers[0]._id, // Aarav
        recruiter: createdJobs[0].recruiter,
        resumeUrl: '/uploads/resumes/sample_resume_aarav.pdf',
        resumeFilename: 'Aarav_Sharma_Resume.pdf',
        coverLetter: 'I have built multiple full-stack MERN applications and have a solid grasp of React hooks, Express routing, and MongoDB data modeling. I would love to contribute to TechCorp Cloud Systems.',
        status: APPLICATION_STATUS.INTERVIEW,
        statusHistory: [
          { status: APPLICATION_STATUS.APPLIED, note: 'Applied online via Campusway', changedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
          { status: APPLICATION_STATUS.REVIEWING, note: 'Profile reviewed by hiring manager', changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
          { status: APPLICATION_STATUS.SHORTLISTED, note: 'Candidate shortlisted for technical round', changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
          { status: APPLICATION_STATUS.INTERVIEW, note: 'Technical Interview scheduled for Thursday 2 PM', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) }
        ],
        recruiterNotes: 'Strong React background, GitHub projects are clean. Good communication in screening.'
      },
      {
        job: createdJobs[1]._id, // Backend Node.js
        student: studentUsers[1]._id, // Priya
        recruiter: createdJobs[1].recruiter,
        resumeUrl: '/uploads/resumes/sample_resume_priya.pdf',
        resumeFilename: 'Priya_Patel_Resume.pdf',
        coverLetter: 'As an MCA student focusing on distributed backend systems and database indexing, GreenLeaf’s ESG data platform is the ideal place for me to deliver impact.',
        status: APPLICATION_STATUS.SHORTLISTED,
        statusHistory: [
          { status: APPLICATION_STATUS.APPLIED, note: 'Application submitted', changedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
          { status: APPLICATION_STATUS.SHORTLISTED, note: 'Shortlisted based on exceptional academic record and SIH achievement', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) }
        ],
        recruiterNotes: 'Impressive 9.35 CGPA and Hackathon win. Invite for system architecture round.'
      },
      {
        job: createdJobs[2]._id, // Frontend Intern
        student: studentUsers[2]._id, // Rohit
        recruiter: createdJobs[2].recruiter,
        resumeUrl: '/uploads/resumes/sample_resume_rohit.pdf',
        resumeFilename: 'Rohit_Verma_Resume.pdf',
        coverLetter: 'I am deeply passionate about web craft, animations, and accessible component libraries. I have studied modern design systems and want to build top-tier UIs with Apex.',
        status: APPLICATION_STATUS.APPLIED,
        statusHistory: [
          { status: APPLICATION_STATUS.APPLIED, note: 'Applied online via Campusway', changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
        ]
      },
      {
        job: createdJobs[4]._id, // Data Analyst Intern
        student: studentUsers[3]._id, // Ananya
        recruiter: createdJobs[4].recruiter,
        resumeUrl: '/uploads/resumes/sample_resume_ananya.pdf',
        resumeFilename: 'Ananya_Sen_Resume.pdf',
        coverLetter: 'I have analyzed large environmental datasets and developed Python prediction models. Eager to bring my data analysis skills to GreenLeaf Analytics.',
        status: APPLICATION_STATUS.REVIEWING,
        statusHistory: [
          { status: APPLICATION_STATUS.APPLIED, note: 'Applied online', changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
          { status: APPLICATION_STATUS.REVIEWING, note: 'Under initial screening by recruitment team', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) }
        ]
      }
    ];

    for (const app of applicationsToCreate) {
      await Application.create(app);
      await Job.findByIdAndUpdate(app.job, { $inc: { applicationsCount: 1 } });
    }
    console.log(`✅ ${applicationsToCreate.length} Applications created with timeline history`);

    // 6. Create Saved Jobs
    await SavedJob.create([
      { student: studentUsers[0]._id, job: createdJobs[1]._id },
      { student: studentUsers[0]._id, job: createdJobs[2]._id },
      { student: studentUsers[1]._id, job: createdJobs[0]._id }
    ]);
    console.log('✅ Saved jobs bookmarks populated');

    // 7. Create Audit Logs
    await AuditLog.create([
      {
        user: adminUser._id,
        userEmail: adminUser.email,
        userRole: adminUser.role,
        action: AUDIT_ACTIONS.USER_REGISTER,
        entityType: 'User',
        entityId: adminUser._id,
        details: { note: 'Initial platform administrator bootstrap' },
        ipAddress: '127.0.0.1',
        userAgent: 'Campusway Setup Engine'
      },
      {
        user: recruiterUsers[0]._id,
        userEmail: recruiterUsers[0].email,
        userRole: recruiterUsers[0].role,
        action: AUDIT_ACTIONS.JOB_CREATE,
        entityType: 'Job',
        entityId: createdJobs[0]._id,
        details: { title: createdJobs[0].title },
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    ]);
    console.log('✅ Audit logs generated');

    console.log('=======================================================');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('=======================================================');
    console.log('Demo Credentials:');
    console.log('1. Admin:     admin@campusway.edu         | AdminPassword123!');
    console.log('2. Recruiter: recruiter.techcorp@example.com | RecruiterPassword123!');
    console.log('3. Student:   aarav.sharma@campusway.edu  | StudentPassword123!');
    console.log('4. Student:   priya.patel@campusway.edu   | StudentPassword123!');
    console.log('=======================================================');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error]: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
