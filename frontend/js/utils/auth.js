import { API_BASE_URL } from './api.js';

/**
 * Authentication Utilities
 * Handles login state, user data, and role checks
 */

// Check if user is authenticated
export const isAuthenticated = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      credentials: 'include'
    });
    return response.ok;
  } catch (error) {
    console.error('Auth check failed:', error);
    return false;
  }
};

// Get current user data
export const getCurrentUser = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      credentials: 'include'
    });
    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error('Failed to fetch user:', error);
    return null;
  }
};

// Check if user is admin
export const isAdmin = async () => {
  const user = await getCurrentUser();
  return user?.role === 'ADMIN';
};

// Redirect unauthenticated users
export const requireAuth = async (redirectTo = '/html/auth/login.html') => {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    window.location.href = redirectTo;
    return false;
  }
  return true;
};

// Redirect non-admin users
export const requireAdmin = async () => {
  const authValid = await requireAuth();
  if (!authValid) return false;

  const admin = await isAdmin();
  if (!admin) {
    window.location.href = '/html/recipes/browse.html';
    return false;
  }
  return true;
};

// Handle logout
export const logout = async () => {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'GET',
      credentials: 'include'
    });
    window.location.href = '/html/auth/login.html';
  } catch (error) {
    console.error('Logout failed:', error);
  }
};