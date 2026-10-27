import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

let studentToken = '';
let recruiterToken = '';
let adminToken = '';
let sampleJobId = '';
let anotherRecruiterToken = '';

beforeAll(async () => {
  await connectDB();

  // Login Student
  const studentRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'aarav.sharma@campusway.edu', password: 'StudentPassword123!' });
  studentToken = studentRes.body.data.token;

  // Login Recruiter 1
  const recRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'recruiter.techcorp@example.com', password: 'RecruiterPassword123!' });
  recruiterToken = recRes.body.data.token;

  // Login Recruiter 2
  const rec2Res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'recruiter.greenleaf@example.com', password: 'RecruiterPassword123!' });
  anotherRecruiterToken = rec2Res.body.data.token;

  // Login Admin
  const adminRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@campusway.edu', password: 'AdminPassword123!' });
  adminToken = adminRes.body.data.token;

  // Get the job that student Aarav already applied to
  const myAppsRes = await request(app)
    .get('/api/applications/my-applications')
    .set('Authorization', `Bearer ${studentToken}`);
  sampleJobId = myAppsRes.body.data[0].job._id;
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('1. Public Endpoints & Health Check', () => {
  it('GET /api/health returns online status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('online');
  });

  it('GET /api/jobs returns paginated job listings with search and filter metadata', async () => {
    const res = await request(app).get('/api/jobs');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.meta).toHaveProperty('totalJobs');
  });

  it('GET /api/jobs?search=MERN filters jobs by keyword', async () => {
    const res = await request(app).get('/api/jobs?search=MERN');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].title).toContain('Full-Stack');
  });
});

describe('2. Authentication & Authorization Security Controls', () => {
  it('POST /api/auth/login rejects invalid credentials with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav.sharma@campusway.edu', password: 'WrongPassword!' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('Protected routes reject requests without a token with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.message).toContain('Access denied');
  });

  it('Students are forbidden from creating job listings (requires recruiter role)', async () => {
    const res = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Unauthorized Test Job',
        description: 'Should fail',
        location: 'Remote'
      });
    expect(res.status).toBe(403);
    expect(res.body.message).toContain('Access forbidden');
  });

  it('Public registration cannot assign the admin role', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'malicious.hacker@example.com',
        password: 'Password123!',
        role: 'admin',
        fullName: 'Hacker'
      });
    expect(res.status).toBe(403);
    expect(res.body.message).toContain('Administrator accounts cannot be registered publicly');
  });
});

describe('3. Application Workflow & Duplicate Prevention', () => {
  it('Student can retrieve their own submitted applications', async () => {
    const res = await request(app)
      .get('/api/applications/my-applications')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('Prevents duplicate job application from same student with 409 Conflict', async () => {
    // Aarav already applied to sampleJobId in the seed data
    const res = await request(app)
      .post(`/api/applications/jobs/${sampleJobId}/apply`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        coverLetter: 'Attempting duplicate application'
      });
    expect(res.status).toBe(409);
    expect(res.body.message).toContain('already submitted an application');
  });
});

describe('4. Recruiter Isolation & Admin Controls', () => {
  it('Recruiter cannot view applicants for another recruiter’s job', async () => {
    // sampleJobId belongs to TechCorp recruiter. Greenleaf recruiter should be rejected with 403!
    const res = await request(app)
      .get(`/api/applications/job/${sampleJobId}`)
      .set('Authorization', `Bearer ${anotherRecruiterToken}`);
    expect(res.status).toBe(403);
    expect(res.body.message).toContain('Unauthorized');
  });

  it('Recruiter can view applicants for their own job', async () => {
    const res = await request(app)
      .get(`/api/applications/job/${sampleJobId}`)
      .set('Authorization', `Bearer ${recruiterToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('Admin can access platform statistics', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.metrics).toHaveProperty('totalStudents');
    expect(res.body.data.metrics).toHaveProperty('totalJobs');
  });

  it('Students are denied access to admin stats with 403', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });
});
