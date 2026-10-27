# Campusway — MCA Major Project Technical Viva Questions & Answers

## 1. Core Architecture & Stack Selection

### Q1: Why did you choose the MERN stack for Campusway instead of a relational stack (e.g., Spring Boot + MySQL)?
**Answer:**
The MERN stack (MongoDB, Express.js, React.js, Node.js) offers a unified JavaScript ecosystem across frontend and backend, eliminating serialization impedance mismatch:
1. **Dynamic Schema Flexibility:** University student profiles, resumes, and job postings contain varying data fields (varying education history, technical skills, benefits). MongoDB documents naturally support embedded arrays and nested objects without requiring multi-table JOINs.
2. **Asynchronous Non-Blocking I/O:** Node.js event-driven architecture handles concurrent candidate traffic (searching jobs, uploading resumes, tracking application updates) with minimal thread overhead.
3. **Component-Driven SPA:** React with Vite provides instant hot-module replacement and component reusability, rendering fast client-side routing and reactive UI updates without full-page reloads.

---

## 2. Database Design & MongoDB

### Q2: How does MongoDB prevent duplicate applications from the same student for the same job?
**Answer:**
Duplicate prevention is enforced at the database persistence layer using a **compound unique index**:
```javascript
applicationSchema.index({ job: 1, student: 1 }, { unique: true });
```
Even if concurrent HTTP requests bypass frontend or controller validation, the MongoDB B-tree index rejects the second write operation with error code `11000 (Duplicate Key Error)`. The central Express error middleware intercepts code `11000` and converts it into a client-friendly `409 Conflict` HTTP response.

### Q3: When did you embed documents vs. reference them with ObjectIds?
**Answer:**
- **Referenced (Normalized):** We referenced `User`, `Job`, and `Application` collections using `mongoose.Schema.Types.ObjectId`. A student applies to many jobs and a job has many applications. Storing hundreds of applications embedded inside a single Job document would hit MongoDB’s 16MB document limit and create concurrency conflicts.
- **Embedded (De-normalized):** We embedded `education`, `projects`, and `statusHistory` inside `StudentProfile` and `Application`. These child entities are strictly owned by their parent, queried together, and have a bounded 1:N cardinality (a student typically has 2–5 education records and an application has 3–6 status transitions).

---

## 3. Security & Authentication

### Q4: Explain your JWT authentication lifecycle and why you used bcrypt rounds of 12.
**Answer:**
1. Upon valid login credentials, the server signs a JSON Web Token payload containing the user's `id` and `role` using HMAC-SHA256 with an environment secret (`process.env.JWT_SECRET`) and a 7-day expiration time (`JWT_EXPIRES_IN`).
2. Subsequent requests pass the token via HTTP headers (`Authorization: Bearer <token>`).
3. For password hashing, `bcrypt` uses an adaptive key derivation algorithm with a work factor (salt rounds). We selected **12 salt rounds**, which requires approximately 250ms–300ms per hash on modern CPUs—balancing user login responsiveness with exponential resistance against GPU-accelerated offline rainbow-table and brute-force cracking attacks.

### Q5: How do you prevent Broken Access Control (OWASP Top 10 A01)?
**Answer:**
We implement defense-in-depth:
1. **Authentication Middleware:** Rejects requests with missing or expired tokens with `401 Unauthorized`.
2. **Role-Based Access Control:** `requireRoles('recruiter', 'admin')` verifies user role membership, returning `403 Forbidden` if a student attempts recruiter operations.
3. **Resource Ownership Isolation:** In `getJobApplications`, the controller checks:
   ```javascript
   if (job.recruiter.toString() !== req.user.id && req.user.role !== 'admin') {
     return sendError(res, 403, 'Unauthorized.');
   }
   ```
   This guarantees that even an authenticated recruiter cannot inspect applicants of another company's job.

---

## 4. Testing & Verification

### Q6: How did you test your application and what were the verified results?
**Answer:**
We created automated test suites using **Vitest**, **Supertest**, and **React Testing Library**:
- **Backend API Integration Tests:** 13 automated tests executed against a live MongoDB database testing login authentication, invalid credentials rejection, role restrictions, duplicate application 409 conflict, and cross-recruiter isolation. **13/13 passed.**
- **Frontend Component Tests:** 3 automated tests verifying navigation rendering, live hero search input, and one-click evaluator credentials. **3/3 passed.**
- **Frontend Production Build:** Compiled cleanly with Vite in 2.27s generating optimized bundles.
