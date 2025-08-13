import { apiRequest } from '../utils/api.js';
import { requireAuth, logout } from '../utils/auth.js';

document.addEventListener('DOMContentLoaded', async () => {
  try {
    // 1. Authentication check
    await requireAuth();

    // 2. Setup logout
    document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
      e.preventDefault();
      await logout();
    });

    // 3. Load profile and recipes with error handling
    await loadProfileData();
    await loadSavedRecipes();

  } catch (error) {
    handleError(error);
  }
});

// Improved profile loading
async function loadProfileData() {
  try {
    const response = await apiRequest('/profile', 'GET');
    
    if (!response?.data) {
      throw new Error('Profile data is empty');
    }
    
    renderProfile(response.data);
    
  } catch (error) {
    console.error('Profile load error:', error);
    throw new Error(`Failed to load profile: ${error.message}`);
  }
}

// Improved saved recipes loading
async function loadSavedRecipes() {
  try {
    // First verify endpoint exists
    // const response = await fetch('/api/v1/profile/saved-recipes', {
    //   credentials: 'include'
    // });
    
    // if (response.status === 404) {
    //   throw new Error('Saved recipes endpoint not found - contact support');
    // }
    
    const data = await apiRequest('/profile/saved-recipes', 'GET');
    renderSavedRecipes(data?.data || []);
    
  } catch (error) {
    console.error('Recipes load error:', error);
    showError(`Recipes not available: ${error.message}`);
  }
}

// Error handling
function handleError(error) {
  console.error('Page initialization error:', error);
  
  const errorHtml = `
    <div class="error-container">
      <h3>Something went wrong</h3>
      <p>${error.message || 'Failed to load profile data'}</p>
      <div class="error-actions">
        <button onclick="location.reload()">Reload Page</button>
        <a href="/">Return Home</a>
      </div>
    </div>
  `;
  
  document.querySelector('.profile-container').innerHTML = errorHtml;
}

// Render functions remain the same as your original
function renderProfile(profile) { 
  document.getElementById('userName').textContent = profile.name;
  document.getElementById('userEmail').textContent = profile.email;
  document.getElementById('userDiet').textContent = profile.profile.dietary_preference;
  document.getElementById('userAllergies').textContent = profile.profile.allergies || 'None';
  document.getElementById('userSkill').textContent = profile.profile.cooking_skill_level;

}
function renderSavedRecipes(recipes) {
  const container = document.getElementById('savedRecipesList');
  
  if (recipes.length === 0) {
    container.innerHTML = '<p>No saved recipes yet.</p>';
    return;
  }

  console.log(`Rendering ${recipes.length} saved recipes`, recipes);
  

  recipes.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'recipe-thumbnail';
    card.innerHTML = `
      <img src="${recipe.data.image}" alt="${recipe.data.title}">
      <h3>${recipe.data.title}</h3>
      <a href="/html/recipes/details?id=${encodeURIComponent(recipe.data.id)}" data-id="${recipe.data.id}">View Recipe</a>
    `;
    container.appendChild(card);
  });
}

document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
  e.preventDefault();
  await logout();
  window.location.href = '/html/auth/login.html';
});
