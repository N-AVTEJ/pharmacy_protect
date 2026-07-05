import axios from "axios";

// Standard axios instance for communicating with the Flask Backend
export const api = axios.create({
  baseURL: "http://localhost:5000",
  withCredentials: true, // required for passing session cookies
  headers: {
    "Content-Type": "application/json",
  },
});

// Optionally setup interceptors for error handling gracefully
api.interceptors.response.use(
  (response) => {
    // Check if Python returned a redirect instruction pointing to login (e.g. from login_required)
    if (
      (response.data?.status === 'redirect' && response.data?.to === 'login') ||
      response.data?.status === 'unauthorized'
    ) {
      if (
        typeof window !== 'undefined' && 
        window.location.pathname !== '/login' && 
        window.location.pathname !== '/customer/login'
      ) {
        const isCustomerPath = window.location.pathname.startsWith('/customer');
        window.location.href = isCustomerPath ? '/customer/login' : '/login';
      }
      // If we are already on the login page and get unauthorized, don't loop redirect, just reject
      return Promise.reject(new Error(response.data?.message || "Unauthorized"));
    }
    return response;
  },
  (error) => {
    // Handle redirecting inside react if unauthorized HTTP status
    if (error.response?.status === 401 || error.response?.data?.status === 'unauthorized') {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
