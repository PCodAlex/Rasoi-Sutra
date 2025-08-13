import { apiRequest } from '../utils/api.js';
import { requireAuth } from '../utils/auth.js';

document.addEventListener('DOMContentLoaded', async () => {
  await requireAuth();
  const urlParams = new URLSearchParams(window.location.search);
  const recipeId = urlParams.get('id');

  console.log(`Loading recipe details for ID: ${recipeId}`);

  if (!recipeId) {
    alert('No recipe specified');
    window.location.href = 'browse.html';
    return;
  }

  // Load recipe data
  await loadRecipe(recipeId);

  // Setup rating stars
  setupRatingStars();

  // Setup save button
  document.getElementById('saveRecipeBtn').addEventListener('click', () => {
    saveRecipe(recipeId);
  });

  // Setup rating submit
  document.getElementById('submitRatingBtn').addEventListener('click', () => {
    submitRating(recipeId);
  });
});

async function loadRecipe(recipeId) {
  try {
    const recipe = await apiRequest(`/recipes/recipe-details/${recipeId}`, 'GET');
    renderRecipe(recipe.data);
  } catch (error) {
    console.error('Failed to load recipe:', error);
    alert('Failed to load recipe details');
  }
}

function renderRecipe(recipe) {
  // Basic details
  document.getElementById('recipeImage').src = recipe.image || '';
  document.getElementById('recipeTitle').textContent = recipe.title || 'Untitled Recipe';
  document.getElementById('recipeTime').textContent = recipe.readyInMinutes
    ? `Ready in ${recipe.readyInMinutes} minutes`
    : 'Time not specified';

  // Ingredients
  const ingredientsList = document.getElementById('ingredientsList');
  ingredientsList.innerHTML = '';
  if (recipe.extendedIngredients?.length) {
    recipe.extendedIngredients.forEach(ing => {
      const li = document.createElement('li');
      li.textContent = `${ing.amount || ''} ${ing.unit || ''} ${ing.name || ''}`.trim();
      ingredientsList.appendChild(li);
    });
  } else {
    const li = document.createElement('li');
    li.textContent = 'No ingredients data available.';
    ingredientsList.appendChild(li);
  }

  // Instructions
  const instructionsList = document.getElementById('instructionsList');
  instructionsList.innerHTML = '';

  if (recipe.analyzedInstructions && recipe.analyzedInstructions.length > 0) {
    recipe.analyzedInstructions[0].steps.forEach(step => {
      const li = document.createElement('li');
      li.textContent = step.step;
      instructionsList.appendChild(li);
    });
  } else if (recipe.instructions) {
    // Fallback if analyzedInstructions is empty but plain instructions exist
    const li = document.createElement('li');
    li.textContent = recipe.instructions;
    instructionsList.appendChild(li);
  } else {
    const li = document.createElement('li');
    li.textContent = 'No instructions available.';
    instructionsList.appendChild(li);
  }
}

function setupRatingStars() {
  const stars = document.querySelectorAll('#ratingStars span');
  stars.forEach(star => {
    star.addEventListener('click', () => {
      const value = star.getAttribute('data-value');
      document.querySelector('.stars').style.width = `${value * 20}%`;
      document.getElementById('ratingStars').setAttribute('data-rating', value);
    });
  });
}

async function saveRecipe(recipeId) {
  try {
    await apiRequest(`/profile/saved-recipes/save/${recipeId}`, 'POST');
    alert('Recipe saved to your profile!');
  } catch (error) {
    alert('Failed to save recipe: ' + (error.message || error));
  }
}

async function submitRating(recipeId) {
  const rating = document.getElementById('ratingStars').getAttribute('data-rating');
  const review = document.getElementById('reviewText').value;

  if (!rating) {
    alert('Please select a rating');
    return;
  }

  try {
    await apiRequest(`/recipes/ratings/add/${recipeId}`, 'POST', {
      rating,
      review
    });
    alert('Rating submitted!');
  } catch (error) {
    alert('Failed to submit rating: ' + (error.message || error));
  }
}
