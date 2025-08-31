// frontend/src/services/auth.js

import axios from 'axios';

// The base URL of our FastAPI backend.
const API_URL = 'http://localhost:8000/auth/';

// Create axios instance for auth
const authAxios = axios.create({
  baseURL: API_URL,
  timeout: 5000, // 5 seconds timeout
});

// Add response interceptor for error handling
authAxios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh token yet
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.refresh_token) {
          const response = await authAxios.post('refresh', {
            refresh_token: user.refresh_token,
          });
          
          if (response.data.access_token) {
            // Update stored tokens
            authService.storeTokens(response.data);
            // Retry original request with new token
            originalRequest.headers['Authorization'] = 'Bearer ' + response.data.access_token;
            return axios(originalRequest);
          }
        }
      } catch (refreshError) {
        // If refresh fails, logout user
        authService.logout();
        throw refreshError;
      }
    }
    return Promise.reject(error);
  }
);

/**
 * A service object for handling authentication-related API calls.
 */
const authService = {
  /**
   * Registers a new user.
   * @param {string} email - The user's email.
   * @param {string} password - The user's password.
   * @returns {Promise} - The Axios promise for the API call.
   */
  register(email, password) {
    return axios.post(API_URL + 'register', {
      email,
      password,
    });
  },

  /**
   * Logs in a user.
   * Note: FastAPI's OAuth2PasswordRequestForm expects form data, not JSON.
   * @param {string} email - The user's email (as 'username').
   * @param {string} password - The user's password.
   * @returns {Promise} - The Axios promise for the API call.
   */
  login(email, password) {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    return axios.post(API_URL + 'login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  },

  /**
   * Stores the user's tokens in localStorage.
   * @param {object} tokens - The token object from the API response.
   */
  storeTokens(tokens) {
    localStorage.setItem('user', JSON.stringify(tokens));
  },

  /**
   * Retrieves the user's tokens from localStorage.
   * @returns {object | null} - The stored token object or null.
   */
  getCurrentUser() {
    return JSON.parse(localStorage.getItem('user'));
  },

  /**
   * Removes the user's tokens from localStorage.
   */
  logout() {
    localStorage.removeItem('user');
  },
};

export default authService;
