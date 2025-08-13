import { apiRequest } from '../utils/api.js';
import { requireAuth } from '../utils/auth.js';

document.addEventListener('DOMContentLoaded', async () => {
    await requireAuth();
  try {
    // Load current profile data
    const profile = await apiRequest('/profile', 'GET');
    populateForm(profile.data);
  } catch (error) {
    console.error('Failed to load profile:', error);
    alert('Failed to load profile data');
  }

  // Form submission
  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
      dietary_preference: document.getElementById('dietary_preference').value,
      allergies: document.getElementById('allergies').value.split(',').map(a => a.trim()),
      cooking_skill_level: document.getElementById('cooking_skill_level').value
    };

    try {
      await apiRequest('/profile', 'PUT', formData);
      alert('Profile updated successfully!');
      window.location.href = 'view.html';
    } catch (error) {
      alert('Failed to update profile: ' + error.message);
    }
  });
});

function populateForm(profile) {
  document.getElementById('name').value = profile.name;
  document.getElementById('dietary_preference').value = profile.profile.dietary_preference;
  document.getElementById('allergies').value = profile.profile.allergies;
  document.getElementById('cooking_skill_level').value = profile.profile.cooking_skill_level;
}
