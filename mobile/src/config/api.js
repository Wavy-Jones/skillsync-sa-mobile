// API Configuration
// Update this to your computer's IP address when testing on a physical device
// Find your IP: Run 'ipconfig' in terminal and look for IPv4 Address

const API_BASE_URL = 'http://192.168.0.31:8001';
// For testing on physical device, use: 'http://YOUR_IP_ADDRESS:8001'
// Example: 'http://192.168.1.100:8001'

export default {
  BASE_URL: API_BASE_URL,
  ENDPOINTS: {
    // Auth
    LOGIN: '/api/v1/auth/login',
    REGISTER: '/api/v1/auth/register',

    // Jobs
    JOBS: '/api/v1/jobs/',
    JOB_DETAILS: (id) => `/api/v1/jobs/${id}/`,

    // Applications
    APPLICATIONS: '/api/v1/applications/',
    APPLY: '/api/v1/applications/',

    // Profile (trailing slashes required)
    SEEKER_PROFILE: '/api/v1/seeker-profile/',
    EMPLOYER_PROFILE: '/api/v1/employer-profile/',

    // Locations
    LOCATIONS: '/api/v1/locations',
  }
};
