import { apiRequest } from '../utils/api.js';
import { logout, requireAdmin } from '../utils/auth.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Load ingredients on page load
  await requireAdmin();
  document.getElementById('logoutBtn').addEventListener('click', logout);
  await loadIngredients();

  // Add ingredient form
  document.getElementById('addIngredientForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await addIngredient();
  });

  // Search/filter functionality
  document.getElementById('searchInput').addEventListener('input', loadIngredients);
  document.getElementById('categoryFilter').addEventListener('change', loadIngredients);

  // Modal close button
  document.querySelector('.close-btn').addEventListener('click', () => {
    document.getElementById('editModal').style.display = 'none';
  });
});

async function loadIngredients() {
  try {
    const searchTerm = document.getElementById('searchInput').value;
    const category = document.getElementById('categoryFilter').value;

    const ingredients = await apiRequest(
      `/ingredients?${category ? `category=${category}` : ''}`,
      'GET'
    );

    renderIngredients(ingredients.data);
  } catch (error) {
    console.error('Failed to load ingredients:', error);
    alert('Failed to load ingredients');
  }
}

function renderIngredients(ingredients) {
  const tbody = document.querySelector('#ingredientsTable tbody');
  tbody.innerHTML = '';

  ingredients.forEach(ingredient => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${ingredient.name}</td>
      <td>${ingredient.category}</td>
      <td>
        <button class="action-btn edit-btn" data-id="${ingredient.id}">Edit</button>
        <button class="action-btn delete-btn" data-id="${ingredient.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Add event listeners to action buttons
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(btn.dataset.id));
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteIngredient(btn.dataset.id));
  });
}

async function addIngredient() {
  const name = document.getElementById('ingredientName').value;
  const category = document.getElementById('ingredientCategory').value;

  try {
    await apiRequest('/ingredients', 'POST', { name, category });
    document.getElementById('addIngredientForm').reset();
    await loadIngredients();
  } catch (error) {
    alert('Failed to add ingredient: ' + error.message);
  }
}

async function openEditModal(id) {
  try {
    const ingredient = await apiRequest(`/ingredients/${id}`, 'GET');
    
    document.getElementById('editIngredientId').value = id;
    document.getElementById('editIngredientName').value = ingredient.data.name;
    document.getElementById('editIngredientCategory').value = ingredient.data.category;
    
    document.getElementById('editModal').style.display = 'flex';
    
    // Setup edit form submission
    document.getElementById('editIngredientForm').onsubmit = async (e) => {
      e.preventDefault();
      await updateIngredient(id);
    };
  } catch (error) {
    alert('Failed to load ingredient: ' + error.message);
  }
}

async function updateIngredient(id) {
  const name = document.getElementById('editIngredientName').value;
  const category = document.getElementById('editIngredientCategory').value;

  try {
    await apiRequest(`/ingredients/${id}`, 'PUT', { name, category });
    document.getElementById('editModal').style.display = 'none';
    await loadIngredients();
  } catch (error) {
    alert('Failed to update ingredient: ' + error.message);
  }
}

async function deleteIngredient(id) {
  if (!confirm('Are you sure you want to delete this ingredient?')) return;

  try {
    await apiRequest(`/ingredients/${id}`, 'DELETE');
    await loadIngredients();
  } catch (error) {
    alert('Failed to delete ingredient: ' + error.message);
  }
}

document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
  e.preventDefault();
  await logout();
  window.location.href = '/html/auth/login.html';
});
