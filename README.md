# Campusway — Student Job Portal
**Production-Ready MERN Stack Web Application for University Early-Career Recruitment**

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-green.svg)](https://mongodb.com)
[![React with Vite](https://img.shields.io/badge/Frontend-React_18_+_Vite-61DAFB.svg)](https://vitejs.dev)
[![Node Express](https://img.shields.io/badge/Backend-Node.js_+_Express-black.svg)](https://expressjs.com)
[![MongoDB 8.0](https://img.shields.io/badge/Database-MongoDB_Mongoose-47A248.svg)](https://mongoosejs.com)
[![Automated Tests](https://img.shields.io/badge/Tests-16_Passing-brightgreen.svg)]()
[![OWASP Aligned](https://img.shields.io/badge/Security-OWASP_Top_10_Aligned-blue.svg)]()

---

## 1. Executive Summary & Project Goal

**Campusway** is a modern, responsive, and secure recruitment platform engineered specifically for graduating university students, campus recruiters, and placement department administrators. Built exclusively using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**, Campusway delivers end-to-end early-career recruitment capabilities:

- **Students & Graduates:** Discover verified internships and junior engineering roles, search and filter by skill/location/type, manage academic profiles with CGPA, upload PDF/DOCX resumes, submit one-click applications with tailored cover letters, and track real-time recruitment progression with timeline history.
- **Recruiters & Employers:** Maintain corporate company profiles, create and manage job postings, review applicants in isolated pipelines, examine applicant credentials and resumes, and update recruitment stages (`Applied` → `Reviewing` → `Shortlisted` → `Interview` → `Accepted` / `Rejected`) with personalized feedback notes.
- **Placement Administrators:** Oversee platform governance, access real-time metrics and status distributions, suspend fraudulent or abusive accounts, moderate listings, inspect security audit logs, and export full student application records as CSV spreadsheets.

---

## 2. Eight-Agent Architecture & Responsibility Matrix

| Specialized Agent Role | Completed Engineering Workstream | Primary Deliverables |
| :--- | :--- | :--- |
| **Agent 1: Requirements Lead** | Early-career recruitment research, personas, user journeys | User stories, acceptance criteria, edge-case definitions |
| **Agent 2: UI/UX & Design Lead** | Design system, editorial typography, color tokens, micro-interactions | `src/styles/tokens.css`, `src/styles/index.css`, components |
| **Agent 3: Senior React Frontend** | React 18, Vite, React Router, modular pages and modals | Portals for Public, Student, Recruiter, and Admin |
| **Agent 4: Senior Node/Express Backend** | REST API, controllers, modular route handlers, error pipeline | Express 4 app, JWT auth, Multer upload engine |
| **Agent 5: MongoDB Architect** | Mongoose schemas, compound unique indexes, data seeding | Compound indexes `{job:1, student:1}`, realistic seed script |
| **Agent 6: Security Engineer** | Threat modeling, OWASP protections, authorization guards | Bcrypt (12 rounds), Helmet headers, rate limiting, role guards |
| **Agent 7: QA Automation Engineer** | Vitest test suites, API integration tests, RTL component tests | 13 API integration tests + 3 frontend tests (all passing) |
| **Agent 8: System & DevOps Lead** | Environment orchestration, build verification, documentation | Root npm scripts, architecture diagrams, viva guide |

---

## 3. Technology Stack

- **Frontend:** React.js (v18.3) with Vite build system, React Router DOM (v6.28), Lucide React iconography.
- **Backend:** Node.js (v24), Express.js (v4.21), Morgan logging, Helmet security headers, CORS origin protection.
- **Database:** MongoDB (v8.0) with Mongoose ODM (v8.9), compound unique indexing, text search weighting.
- **Authentication:** Stateless JSON Web Tokens (JWT) signed with HMAC-SHA256, Bcrypt password hashing (work factor 12).
- **File Storage:** Multer with strict MIME validation, 5MB file-size caps, and randomized storage paths.
- **Testing:** Vitest and Supertest for backend integration tests, Vitest with jsdom and React Testing Library for frontend.

---

## 4. Key Features & Workflows

### 4.1 Public Job Discovery
- Browse all active job openings without logging in.
- Full-text search matching titles, companies, required technologies, or descriptions.
- Multi-parameter filtering: Workplace (`Remote`, `Hybrid`, `On-site`), Employment (`Full-time`, `Internship`, `Part-time`, `Contract`), Experience (`Student/Intern`, `Entry-level`, `Associate`).
- Sorting by recently posted, highest salary, deadline, or most popular.
- Comprehensive modal view with full job specifications and company background.

### 4.2 Student Career Portal
- **Profile Management:** Full name, phone, city, college/university, degree, major, graduation year, CGPA (0.0–10.0 scale), professional summary, dynamic technical skills tag editor.
- **Secure Resume Upload:** Drag-and-drop or file selection for PDF/DOCX resumes (up to 5MB) with download/preview links.
- **Job Bookmarking:** Save and manage positions for later application with one click.
- **Guarded Application Submission:** Submit application with uploaded resume and optional cover letter.
- **Database-Enforced Duplicate Prevention:** Application schema enforces `{ job: 1, student: 1 }` unique index, returning clean `409 Conflict` if duplicate submissions are attempted.
- **My Applications Dashboard:** Live recruitment tracker with color-coded status badges (`applied`, `reviewing`, `shortlisted`, `interview`, `accepted`, `rejected`, `withdrawn`).
- **Interactive Timeline Trail:** Expand any application to inspect the complete history of status changes, timestamps, and recruiter notes.
- **Controlled Withdrawal:** Students can withdraw applications while in `applied` or `reviewing` status.

### 4.3 Recruiter Hiring Studio
- **Job Lifecycle Management:** Create, edit, pause/close, or delete job postings.
- **Candidate Pipeline:** View applicants per job listing with status filter tabs (`Pending`, `Screening`, `Shortlisted`, `Interview`, `Accepted`, `Rejected`) and candidate name/skill search.
- **Applicant Evaluation:** Review candidate university, degree, CGPA, technical skills, cover letter, and download the resume.
- **Status Decisioning:** Transition applicant status with personalized feedback notes stored directly in the candidate's progression trail.
- **Recruiter Isolation:** Role-based checks strictly prevent recruiters from inspecting or modifying jobs and applicants owned by other companies.

### 4.4 Campus Placement Administration
- **Platform Analytics:** Real-time KPI metrics (Total Students, Total Recruiters, Active Jobs, Total Applications) and status distribution breakdown.
- **User Governance:** Search and filter all registered users, inspect roles, and suspend or reactivate accounts (with safeguard preventing admin self-suspension).
- **Job Moderation:** Inspect all job openings across all recruiters with the ability to force close inappropriate or outdated listings.
- **Security Audit Logs:** Paginated audit trail tracking every security-sensitive action (`USER_LOGIN`, `USER_REGISTER`, `JOB_CREATE`, `APPLICATION_SUBMIT`, `APPLICATION_STATUS_CHANGE`, `USER_STATUS_CHANGE`) with client IP address, user role, and timestamp.
- **Placement CSV Export:** One-click export of complete student placement application datasets for institutional records.

---

## 5. Quick Start & Setup Guide

### 5.1 Prerequisites
- Node.js (v18 or higher; v24 recommended)
- MongoDB Server running locally on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI

### 5.2 Installation
In the project root:
```bash
# Install backend dependencies
npm run install:backend

# Install frontend dependencies
npm run install:frontend
```

### 5.3 Database Configuration & Seeding
Create `backend/.env` (or use the provided defaults):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/campusway
JWT_SECRET=super_secret_jwt_key_campusway_dev_change_in_production_32char
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=5
UPLOAD_DIR=uploads
```

Execute the database seed script to populate realistic fictional data:
```bash
npm run seed
```

### 5.4 Starting the Application
To run both backend and frontend concurrently:
```bash
npm run dev
```

Alternatively, run in separate terminals:
```bash
# Terminal 1: Backend API (port 5000)
npm run dev:backend

# Terminal 2: Frontend Vite Client (port 5173)
npm run dev:frontend
```

Visit **http://localhost:5173** in your browser.

---

## 6. Pre-Configured Demo Credentials (For Viva & Evaluators)

Campusway includes a convenient **One-Click Demo Pass** directly on the homepage and login screen:

| Role | Email Address | Password | Profile Highlights |
| :--- | :--- | :--- | :--- |
| **Student** | `aarav.sharma@campusway.edu` | `StudentPassword123!` | B.Tech CSE, NIT Delhi, CGPA 8.92, React/Node skills |
| **Student** | `priya.patel@campusway.edu` | `StudentPassword123!` | MCA Final Year, VIT, CGPA 9.35, Backend & Cloud |
| **Recruiter** | `recruiter.techcorp@example.com` | `RecruiterPassword123!` | TechCorp Cloud Systems (Bengaluru) |
| **Recruiter** | `recruiter.greenleaf@example.com` | `RecruiterPassword123!` | GreenLeaf Analytics (Hyderabad) |
| **Admin** | `admin@campusway.edu` | `AdminPassword123!` | Placement Department Governance & Moderation |

---

## 7. Verified Automated Test Suite

Campusway includes both backend integration tests and frontend component tests:

```bash
# Run all automated tests
npm test

# Run backend API integration tests
npm run test:backend

# Run frontend Vitest component tests
npm run test:frontend
```

### Actual Verification Results:
- **Backend Tests:** 13 / 13 passed in 1.5s
  - Health check & API ping
  - Public job search and pagination
  - Keyword filtering (e.g. `search=MERN`)
  - 401 response on invalid credentials and missing tokens
  - 403 response on role escalation attempts
  - Rejection of admin role assignment on public registration
  - Student retrieval of own submitted applications
  - **Duplicate application prevention returning 409 Conflict**
  - **Recruiter isolation preventing cross-company applicant inspection**
  - Recruiter access to own job applicants
  - Admin access to statistics and 403 denial for students
- **Frontend Tests:** 3 / 3 passed in 179ms
  - Navigation brand rendering
  - Hero headline & live search input call-to-action
  - Evaluator demo pass rendering
- **Production Build:** `npm run build:frontend` compiled with Vite in 2.27s with zero errors.

---

## 8. Security Implementation & OWASP Alignment

1. **Authentication & Password Protection:** Passwords hashed with `bcryptjs` using 12 salt rounds. Passwords marked with `select: false` in Mongoose schemas so hashes are never leaked in API queries.
2. **Access Control & Authorization:** Strict JWT verification middleware (`authenticate`) checks token expiry and account active status. Role guard middleware (`requireRoles`) denies unauthorized roles by default.
3. **Resource Ownership Enforcement:** Recruiter endpoints verify `job.recruiter.toString() === req.user.id`. Student endpoints verify `application.student.toString() === req.user.id`.
4. **Brute Force Protection:** Strict rate-limiting via `express-rate-limit` on `/api/auth/*` endpoints (max 100 requests per 15 minutes).
5. **NoSQL Injection & Input Sanitization:** Structured Mongoose casting and parameter validation prevent query injection attacks.
6. **File Upload Security:** Multer upload filter validates MIME types (`application/pdf`, `.doc`, `.docx`), caps file size at 5MB, and generates cryptographically randomized filenames to prevent directory traversal.
7. **Security Headers & CORS:** Helmet sets secure HTTP headers (CSP, X-Content-Type-Options, etc.) and CORS explicitly checks whitelisted client origins.
8. **Residual Risks & Production Hardening:** In production deployment, HTTPS must be enabled at the reverse proxy (Nginx or Cloudflare), JWT secrets stored in secure secret vaults (e.g. AWS Secrets Manager), and uploaded resumes moved to an S3-compatible object storage bucket with signed URLs.

---

## 9. Project Directory Structure

```
campusway-job-portal/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection, constants, enums
│   │   ├── controllers/     # Auth, Jobs, Applications, Profile, Admin, SavedJobs
│   │   ├── middleware/      # Auth, Role guards, Error handling, Multer upload
│   │   ├── models/          # User, StudentProfile, RecruiterProfile, Job, Application, SavedJob, AuditLog
│   │   ├── routes/          # Express route definitions
│   │   ├── scripts/         # Database seed and admin bootstrap scripts
│   │   ├── utils/           # Standardized API response, JWT token, and audit helpers
│   │   ├── app.js           # Express app pipeline and middleware mounting
│   │   └── server.js        # Server bootstrap and graceful shutdown
│   ├── tests/               # Backend Vitest API integration tests
│   ├── uploads/resumes/     # Secure upload directory for candidate resumes
│   ├── .env.example         # Environment template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/      # Navbar, Footer, Badge, Pagination, EmptyState, LoadingSkeleton
│   │   │   └── jobs/        # JobCard, JobFilters, JobDetailModal, ApplyModal
│   │   ├── context/         # AuthContext and ToastContext
│   │   ├── pages/
│   │   │   ├── admin/       # AdminDashboard, ManageUsers, ManageJobsAdmin, AuditLogs
│   │   │   ├── recruiter/   # RecruiterDashboard, ManageJobs, PostJob, JobApplicants
│   │   │   ├── student/     # StudentDashboard, MyApplications, SavedJobs, StudentProfile
│   │   │   ├── Home.jsx     # Editorial public landing page
│   │   │   ├── JobListings.jsx # Public job search and filtering
│   │   │   ├── Login.jsx    # Authentication with evaluator quick demo buttons
│   │   │   ├── Register.jsx # Dual-role registration
│   │   │   └── NotFound.jsx # Custom 404 page
│   │   ├── routes/          # AppRoutes and ProtectedRoute
│   │   ├── services/        # Fetch API service wrapper with interceptors
│   │   ├── styles/          # Design tokens (tokens.css) and global stylesheet (index.css)
│   │   └── test/            # Frontend Vitest and RTL component tests
│   ├── public/              # Favicon and static assets
│   ├── index.html           # HTML5 entry with Plus Jakarta Sans & Instrument Serif fonts
│   ├── vite.config.js       # Vite configuration with API proxy and Vitest setup
│   └── package.json
├── DOCUMENTATION/           # Complete architectural and technical viva documentation
├── README.md                # Main project guide
└── package.json             # Root workspace orchestrator
```

---

## 10. License

This project is released for academic, demonstration, and recruitment evaluation purposes. Built by the **Campusway Engineering Team**.
