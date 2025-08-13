import { apiRequest } from '../utils/api.js';
import { isAuthenticated } from '../utils/auth.js'; // Different import!

document.addEventListener('DOMContentLoaded', async () => {
  // Redirect if already logged in
  if (await isAuthenticated()) {
    window.location.href = '/html/recipes/browse.html';
    return;
  }

  // Rest of your login logic
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/login', 'POST', {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
      });
      window.location.href = '/html/recipes/browse.html';
    } catch (error) {
      alert(error.message || 'Login failed');
    }
  });
});