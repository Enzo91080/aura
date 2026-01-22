/**
 * @file client.ts
 * @description Axios HTTP client configuration for the frontend application.
 * Centralizes API base URL and automatically attaches JWT authentication
 * token to outgoing requests when available.
 * @module api/client
 */
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

/**
 * Axios instance configured for the application API.
 *
 * Automatically sets the base URL and injects the Authorization
 * header with a JWT token (if present in localStorage).
 *
 * @type {import('axios').AxiosInstance}
 *
 * @example
 * import { api } from '@/api/client';
 *
 * const response = await api.get('/api/products');
 * console.log(response.data);
 */
export const api = axios.create({
  baseURL
});

/**
 * Axios request interceptor.
 *
 * Attaches the JWT token stored in localStorage to the Authorization header
 * of each outgoing request.
 *
 * Token key: `resto_token`
 *
 * @param {import('axios').InternalAxiosRequestConfig} config - Axios request configuration.
 * @returns {import('axios').InternalAxiosRequestConfig} Modified request configuration.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('resto_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
