import { apiRequest } from '../utils/api.js';
import { isAuthenticated } from '../utils/auth.js'; // Different import!

document.addEventListener('DOMContentLoaded', async () => {
  // Redirect if already logged in
  if (await isAuthenticated()) {
    window.location.href = '/html/recipes/browse.html';
    return;
  }

  // Rest of your register logic
  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/register', 'POST', {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        dietary_preference: document.getElementById('dietary_preference').value,
        allergies: document.getElementById('allergies').value.split(',').map(a => a.trim()),
        cooking_skill_level: document.getElementById('cooking_skill_level').value
      });
      window.location.href = '/html/recipes/browse.html';
    } catch (error) {
      alert(error.message || 'Registration failed');
    }
  });
});