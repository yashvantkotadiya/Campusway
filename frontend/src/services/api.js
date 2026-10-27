const BASE_URL = '/api';

/**
 * Common request dispatcher
 */
export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('campusway_token');

  const headers = {
    ...(!options.isFormData && { 'Content-Type': 'application/json' }),
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  if (options.body && !options.isFormData) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      if (res.status === 401) {
        // If expired or unauthorized, clean local token if invalid
        if (data?.message?.includes('expired') || data?.message?.includes('Invalid')) {
          localStorage.removeItem('campusway_token');
          localStorage.removeItem('campusway_user');
        }
      }
      const error = new Error(data?.message || 'Something went wrong. Please try again.');
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    throw err;
  }
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  getMe: () => request('/auth/me'),
  changePassword: (passwords) => request('/auth/change-password', { method: 'POST', body: passwords }),

  // Jobs
  getJobs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/jobs${query ? `?${query}` : ''}`);
  },
  getJobById: (id) => request(`/jobs/${id}`),
  createJob: (payload) => request('/jobs', { method: 'POST', body: payload }),
  updateJob: (id, payload) => request(`/jobs/${id}`, { method: 'PATCH', body: payload }),
  deleteJob: (id) => request(`/jobs/${id}`, { method: 'DELETE' }),
  getRecruiterJobs: () => request('/jobs/recruiter/my-jobs'),

  // Applications
  applyToJob: (jobId, payload) => request(`/applications/jobs/${jobId}/apply`, { method: 'POST', body: payload }),
  getMyApplications: () => request('/applications/my-applications'),
  withdrawApplication: (id) => request(`/applications/${id}/withdraw`, { method: 'PATCH' }),
  getJobApplications: (jobId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/applications/job/${jobId}${query ? `?${query}` : ''}`);
  },
  updateApplicationStatus: (id, payload) => request(`/applications/${id}/status`, { method: 'PATCH', body: payload }),

  // Profile
  getProfile: () => request('/profile/me'),
  updateStudentProfile: (payload) => request('/profile/student', { method: 'PUT', body: payload }),
  updateRecruiterProfile: (payload) => request('/profile/recruiter', { method: 'PUT', body: payload }),
  uploadResume: (formData) => request('/profile/resume', { method: 'POST', body: formData, isFormData: true }),

  // Saved Jobs
  getSavedJobs: () => request('/saved-jobs'),
  toggleSaveJob: (jobId) => request(`/saved-jobs/toggle/${jobId}`, { method: 'POST' }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAdminUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/users${query ? `?${query}` : ''}`);
  },
  toggleUserStatus: (id) => request(`/admin/users/${id}/toggle-status`, { method: 'PATCH' }),
  getAdminJobs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/jobs${query ? `?${query}` : ''}`);
  },
  toggleJobStatusAdmin: (id, status) => request(`/admin/jobs/${id}/status`, { method: 'PATCH', body: { status } }),
  getAuditLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/audit-logs${query ? `?${query}` : ''}`);
  },
  exportApplicationsCSVUrl: () => `${BASE_URL}/admin/export/applications-csv`
};
