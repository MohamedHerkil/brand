/* ============================================
   HERABELLA — Admin Dashboard JS
   ============================================ */

import './style.css';
import { supabase } from './supabase.js';
import { escapeHTML, sanitizePhone } from './security.js';

// ============================================
//  ADMIN WHITELIST
// ============================================
const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map(e => e.trim().toLowerCase())
  .filter(Boolean);

function isAdmin(email) {
  if (!email) return false;
  // If no whitelist configured, allow any authenticated user
  if (ADMIN_EMAILS.length === 0) return true;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

// ============================================
//  STATE
// ============================================
let orders = [];
let currentFilter = 'all';
let searchQuery = '';

// ============================================
//  ELEMENTS
// ============================================
const loginEl = document.getElementById('admin-login');
const dashboardEl = document.getElementById('admin-dashboard');

// ============================================
//  AUTH — Login Gate
// ============================================
async function checkAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session && isAdmin(session.user.email)) {
    showDashboard();
  } else {
    if (session && !isAdmin(session.user.email)) {
      await supabase.auth.signOut();
    }
    loginEl.style.display = 'flex';
    dashboardEl.style.display = 'none';
  }
}

document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('admin-email').value;
  const password = document.getElementById('admin-password').value;
  const errorEl = document.getElementById('admin-login-error');
  const btn = document.getElementById('admin-login-btn');

  errorEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Connexion...';

  const { data: loginData, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    errorEl.textContent = 'Email ou mot de passe incorrect.';
    btn.disabled = false;
    btn.textContent = 'Se connecter';
  } else if (!isAdmin(loginData.user?.email)) {
    errorEl.textContent = 'Accès refusé. Ce compte n\'est pas autorisé.';
    await supabase.auth.signOut();
    btn.disabled = false;
    btn.textContent = 'Se connecter';
  } else {
    showDashboard();
  }
});

document.getElementById('admin-logout').addEventListener('click', async () => {
  await supabase.auth.signOut();
  loginEl.style.display = 'flex';
  dashboardEl.style.display = 'none';
});

// ============================================
//  SHOW DASHBOARD
// ============================================
async function showDashboard() {
  loginEl.style.display = 'none';
  dashboardEl.style.display = 'flex';
  await loadOrders();
}

// ============================================
//  LOAD ORDERS
// ============================================
async function loadOrders() {
  const loadingEl = document.getElementById('admin-loading');
  const emptyEl = document.getElementById('admin-empty');
  const tbody = document.getElementById('orders-tbody');

  loadingEl.style.display = 'flex';
  emptyEl.style.display = 'none';
  tbody.innerHTML = '';

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  loadingEl.style.display = 'none';

  if (error) {
    console.error('Error loading orders:', error);
    return;
  }

  orders = data || [];
  updateStats();
  renderOrders();
}

// ============================================
//  STATS
// ============================================
function updateStats() {
  const total = orders.length;
  const pending = orders.filter(o => o.status === 'pending').length;
  const confirmed = orders.filter(o => o.status === 'confirmed' || o.status === 'shipped' || o.status === 'delivered').length;
  const revenue = orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-confirmed').textContent = confirmed;
  document.getElementById('stat-revenue').textContent = `${Math.round(revenue)} MAD`;
}

// ============================================
//  RENDER ORDERS TABLE
// ============================================
function renderOrders() {
  const tbody = document.getElementById('orders-tbody');
  const emptyEl = document.getElementById('admin-empty');

  let filtered = orders;

  // Filter by status
  if (currentFilter !== 'all') {
    filtered = filtered.filter(o => o.status === currentFilter);
  }

  // Search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(o =>
      o.first_name?.toLowerCase().includes(q) ||
      o.last_name?.toLowerCase().includes(q) ||
      o.phone?.includes(q) ||
      o.city?.toLowerCase().includes(q) ||
      o.order_id?.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }

  emptyEl.style.display = 'none';

  tbody.innerHTML = filtered.map(order => {
    const itemCount = (order.items || []).reduce((sum, item) => sum + (item.quantity || 1), 0);
    const date = new Date(order.created_at);
    const dateStr = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const safePhone = sanitizePhone(order.phone);
    return `
      <tr data-id="${escapeHTML(order.id)}">
        <td>
          <span class="admin__order-id">${escapeHTML(order.order_id)}</span>
        </td>
        <td>
          <div class="admin__client">
            <span class="admin__client-name">${escapeHTML(order.first_name)} ${escapeHTML(order.last_name)}</span>
          </div>
        </td>
        <td>
          <a href="tel:${safePhone}" class="admin__phone">${escapeHTML(order.phone)}</a>
        </td>
        <td>${escapeHTML(order.city)}</td>
        <td>${itemCount} article${itemCount > 1 ? 's' : ''}</td>
        <td><strong>${Number(order.total)} MAD</strong></td>
        <td>
          <span class="admin__status admin__status--${escapeHTML(order.status)}">${getStatusLabel(order.status)}</span>
        </td>
        <td>
          <span class="admin__date">${dateStr}</span>
          <span class="admin__time">${timeStr}</span>
        </td>
        <td>
          <div class="admin__actions">
            <button class="admin__action-btn admin__action-btn--view" data-view-id="${escapeHTML(order.id)}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            <select class="admin__status-select" data-status-id="${escapeHTML(order.id)}">
              <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>En attente</option>
              <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmée</option>
              <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Expédiée</option>
              <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Livrée</option>
              <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Annulée</option>
            </select>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Event delegation instead of inline handlers (L1 fix)
  tbody.querySelectorAll('[data-view-id]').forEach(btn => {
    btn.addEventListener('click', () => viewOrder(btn.dataset.viewId));
  });
  tbody.querySelectorAll('[data-status-id]').forEach(sel => {
    sel.addEventListener('change', () => updateOrderStatus(sel.dataset.statusId, sel.value));
  });
}

function getStatusLabel(status) {
  const labels = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };
  return labels[status] || status;
}

// ============================================
//  UPDATE ORDER STATUS
// ============================================
async function updateOrderStatus(id, newStatus) {
  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(newStatus)) return;

  const { error } = await supabase
    .from('orders')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (!error) {
    const order = orders.find(o => o.id === id);
    if (order) order.status = newStatus;
    updateStats();
    renderOrders();
  }
}

// ============================================
//  VIEW ORDER DETAIL
// ============================================
function viewOrder(id) {
  const order = orders.find(o => o.id === id);
  if (!order) return;

  const modal = document.getElementById('order-modal');
  const overlay = document.getElementById('order-modal-overlay');
  const modalBody = document.getElementById('modal-body');

  document.getElementById('modal-order-id').textContent = order.order_id;

  const items = order.items || [];
  const date = new Date(order.created_at);
  const dateStr = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const safePhone = sanitizePhone(order.phone);
  const waPhone = safePhone.replace(/^0/, '212').replace(/\s/g, '');

  modalBody.innerHTML = `
    <div class="admin__modal-grid">
      <div class="admin__modal-section">
        <h4>Client</h4>
        <p><strong>${escapeHTML(order.first_name)} ${escapeHTML(order.last_name)}</strong></p>
        <p><a href="tel:${safePhone}">${escapeHTML(order.phone)}</a></p>
        <p>${escapeHTML(order.address)}</p>
        <p>${escapeHTML(order.city)}, Maroc</p>
      </div>
      <div class="admin__modal-section">
        <h4>Détails</h4>
        <p><strong>Date:</strong> ${dateStr} à ${timeStr}</p>
        <p><strong>Livraison:</strong> ${order.shipping_method === 'express' ? 'Express (24-48h)' : 'Standard (3-5 jours)'}</p>
        <p><strong>Paiement:</strong> À la livraison</p>
        <p><strong>Statut:</strong> <span class="admin__status admin__status--${escapeHTML(order.status)}">${getStatusLabel(order.status)}</span></p>
      </div>
    </div>

    <div class="admin__modal-section">
      <h4>Articles</h4>
      <div class="admin__modal-items">
        ${items.map(item => `
          <div class="admin__modal-item">
            <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" />
            <div class="admin__modal-item-info">
              <span class="admin__modal-item-name">${escapeHTML(item.name)}</span>
              <span class="admin__modal-item-meta">${escapeHTML(item.color)} · Taille ${escapeHTML(item.size)} · Qté ${Number(item.quantity)}</span>
            </div>
            <span class="admin__modal-item-price">${Number(item.price) * Number(item.quantity)} MAD</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="admin__modal-totals">
      <div class="admin__modal-total-row">
        <span>Sous-total</span>
        <span>${Number(order.subtotal)} MAD</span>
      </div>
      <div class="admin__modal-total-row">
        <span>Livraison</span>
        <span>${Number(order.shipping_cost) === 0 ? 'Gratuit' : Number(order.shipping_cost) + ' MAD'}</span>
      </div>
      <div class="admin__modal-total-row admin__modal-total-row--total">
        <span>Total</span>
        <strong>${Number(order.total)} MAD</strong>
      </div>
    </div>

    <div class="admin__modal-actions">
      <a href="https://api.whatsapp.com/send/?phone=${waPhone}&text=${encodeURIComponent('Bonjour ' + order.first_name + ', votre commande ' + order.order_id + ' a été confirmée !')}&type=phone_number&app_absent=0" target="_blank" rel="noopener noreferrer" class="btn btn--ghost admin__modal-wa-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        Contacter sur WhatsApp
      </a>
    </div>
  `;

  overlay.classList.add('active');
  modal.classList.add('active');
}

// Close modal
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('order-modal-overlay').addEventListener('click', closeModal);

function closeModal() {
  document.getElementById('order-modal').classList.remove('active');
  document.getElementById('order-modal-overlay').classList.remove('active');
}

// ============================================
//  FILTERS & SEARCH
// ============================================
document.querySelectorAll('.admin__filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.admin__filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderOrders();
  });
});

document.getElementById('admin-search').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderOrders();
});

document.getElementById('refresh-orders').addEventListener('click', loadOrders);

// ============================================
//  INIT
// ============================================
checkAuth();
