import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from '../config/api';

// Create axios instance
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  login: async (email, password) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.LOGIN, {
      email,
      password
    });

    if (response.data.access_token) {
      await AsyncStorage.setItem('token', response.data.access_token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response.data;
  },

  register: async (userData) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.REGISTER, userData);

    if (response.data.access_token) {
      await AsyncStorage.setItem('token', response.data.access_token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response.data;
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    const userStr = await AsyncStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
};

// Job services
export const jobService = {
  getJobs: async (filters = {}) => {
    const response = await api.get(API_CONFIG.ENDPOINTS.JOBS, { params: filters });
    return response.data;
  },

  getJobDetails: async (id) => {
    const response = await api.get(API_CONFIG.ENDPOINTS.JOB_DETAILS(id));
    return response.data;
  },

  createJob: async (jobData) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.JOBS, jobData);
    return response.data;
  }
};

// Application services
export const applicationService = {
  apply: async (jobId, applicationData) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.APPLY, {
      job_id: jobId,
      ...applicationData
    });
    return response.data;
  },

  getMyApplications: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.APPLICATIONS + 'my-applications');
    return response.data;
  }
};

// Profile services
export const profileService = {
  // Job Seeker Profile
  getSeekerProfile: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.SEEKER_PROFILE + 'me');
    return response.data;
  },

  createSeekerProfile: async (profileData) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.SEEKER_PROFILE, profileData);
    return response.data;
  },

  updateSeekerProfile: async (profileData) => {
    const response = await api.put(API_CONFIG.ENDPOINTS.SEEKER_PROFILE + 'me', profileData);
    return response.data;
  },

  // Employer Profile
  getEmployerProfile: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.EMPLOYER_PROFILE + 'me');
    return response.data;
  },

  createEmployerProfile: async (profileData) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.EMPLOYER_PROFILE, profileData);
    return response.data;
  },

  updateEmployerProfile: async (profileData) => {
    const response = await api.put(API_CONFIG.ENDPOINTS.EMPLOYER_PROFILE + 'me', profileData);
    return response.data;
  }
};

export default api;
