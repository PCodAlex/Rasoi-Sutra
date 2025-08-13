import { apiRequest } from '../utils/api.js';
import { logout, requireAuth } from '../utils/auth.js';


document.addEventListener('DOMContentLoaded', async () => {
    await requireAuth();
  // Load recipes on page load
  
  await loadRecipes();

  // Search button handler
  document.getElementById('searchBtn').addEventListener('click', loadRecipes);
});

async function loadRecipes() {
  try {
    const cuisine = document.getElementById('cuisine').value;
    const diet = document.getElementById('diet').value;
    const mealType = document.getElementById('mealType').value;
    const maxReadyTime = document.getElementById('maxReadyTime').value;
    const includeIngredients = document.getElementById('includeIngredients').value;
    const page = parseInt(document.getElementById('page').value) || 1;
    const limit = parseInt(document.getElementById('limit').value) || 10;

    const apiParams = {
    cuisine,
     mealType,
    diet,
    maxReadyTime,
    includeIngredients,
  };

  Object.keys(apiParams).forEach(
    (key) => apiParams[key] == "" && delete apiParams[key],
  );

  

    const recipes = await apiRequest(
      `/recipes?${new URLSearchParams(apiParams).toString()}&page=${page}&limit=${limit}`,
      'GET'
    );

    renderRecipes(recipes.data.results);
  } catch (error) {
    console.error('Failed to load recipes:', error);
    alert('Failed to load recipes');
  }
}

function renderRecipes(recipes) {
    const container = document.getElementById('recipesList');
    container.innerHTML = '';

    recipes.forEach(recipe => {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        card.innerHTML = `
            <img src="${recipe.image}" alt="${recipe.title}">
            <div class="recipe-info">
                <h3>${recipe.title}</h3>
                <p>Ready in ${recipe.readyInMinutes} mins</p>
                <a href="details?id=${encodeURIComponent(recipe.id)}" data-id="${recipe.id}">View Recipe</a>
            </div>
        `;
        container.appendChild(card);
    });
}

document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
  e.preventDefault();
  await logout();
  window.location.href = '/html/auth/login.html';
});
