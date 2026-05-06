/* ============================================
   HERABELLA — Cart Module (Shared)
   ============================================ */

import gsap from 'gsap';
import { getProductById } from './data.js';
import { supabase } from './supabase.js';
import { isValidCartItem, clampQuantity } from './security.js';

// Cart state
let cart = [];
let cartOpen = false;

function loadCart() {
  try {
    const saved = localStorage.getItem('herabella-cart');
    if (saved) {
      const parsed = JSON.parse(saved);
      cart = Array.isArray(parsed) ? parsed.filter(isValidCartItem) : [];
      cart.forEach(item => { item.quantity = clampQuantity(item.quantity); });
    }
  } catch (e) { cart = []; }
}

async function saveCart() {
  localStorage.setItem('herabella-cart', JSON.stringify(cart));

  const { data: { session } } = await supabase.auth.getSession();
  if (session && session.user) {
    const { data } = await supabase.from('carts').select('id').eq('user_id', session.user.id).single();
    if (data) {
      await supabase.from('carts').update({ items: cart, updated_at: new Date().toISOString() }).eq('id', data.id);
    } else {
      await supabase.from('carts').insert({ user_id: session.user.id, items: cart });
    }
  }
}

loadCart();

// Listen to auth changes to fetch remote cart
supabase.auth.onAuthStateChange(async (event, session) => {
  if (event === 'SIGNED_IN' && session) {
    const { data, error } = await supabase.from('carts').select('*').eq('user_id', session.user.id).single();
    if (data && data.items && data.items.length > 0) {
      cart = data.items;
      localStorage.setItem('herabella-cart', JSON.stringify(cart));
      if (typeof updateCartUI !== 'undefined') updateCartUI(); // May not be hoisted, so wait for it to be defined
    }
  } else if (event === 'SIGNED_OUT') {
    cart = [];
    localStorage.removeItem('herabella-cart');
    if (typeof updateCartUI !== 'undefined') updateCartUI();
  }
});

// Cart operations
export function addToCart(productId, size = 'M', quantity = 1) {
  const product = getProductById(productId);
  if (product && product.badge === 'Épuisé') {
    alert("Désolé, ce produit est en rupture de stock.");
    return false;
  }
  
  quantity = clampQuantity(quantity);
  const existing = cart.find(item => item.id === productId && item.size === size);
  if (existing) {
    existing.quantity = clampQuantity(existing.quantity + quantity);
  } else {
    cart.push({ id: productId, size, quantity });
  }
  saveCart();
  updateCartUI();
  animateCartBadge();
  // Show toast notification
  const product = getProductById(productId);
  if (product) showCartToast(product, size, quantity);
}

export function isInCart(productId, size) {
  return cart.find(item => item.id === productId && item.size === size) || null;
}

// --- Cart Toast Notification ---
let toastTimer = null;
function showCartToast(product, size, quantity) {
  let toast = document.getElementById('cart-toast');
  if (!toast) return;

  const img = product.images?.[0] || product.image;
  toast.querySelector('.cart-toast__image img').src = img;
  toast.querySelector('.cart-toast__title').textContent = product.name;
  toast.querySelector('.cart-toast__detail').textContent = `Taille ${size} · Qté ${quantity} · ${product.price * quantity} MAD`;

  // Reset & animate in
  if (toastTimer) { clearTimeout(toastTimer); gsap.killTweensOf(toast); }
  const bar = toast.querySelector('.cart-toast__progress-bar');
  gsap.set(bar, { scaleX: 1 });
  gsap.to(toast, { top: '16px', duration: 0.5, ease: 'back.out(1.4)' });
  gsap.to(bar, { scaleX: 0, duration: 4, ease: 'none' });

  toastTimer = setTimeout(() => {
    gsap.to(toast, { top: '-100%', duration: 0.35, ease: 'power2.in' });
  }, 4000);
}

function dismissToast() {
  const toast = document.getElementById('cart-toast');
  if (!toast) return;
  if (toastTimer) clearTimeout(toastTimer);
  gsap.to(toast, { top: '-100%', duration: 0.3, ease: 'power2.in' });
}

// --- Already In Bag Modal ---
export function showAlreadyInBagModal(product, size, existingQty, onConfirm) {
  let modal = document.getElementById('already-in-bag-modal');
  if (!modal) return;

  const img = product.images?.[0] || product.image;
  modal.querySelector('.already-in-bag-modal__product-img img').src = img;
  modal.querySelector('.already-in-bag-modal__product-name').textContent = product.name;
  modal.querySelector('.already-in-bag-modal__product-meta').textContent = `Taille ${size} · ${product.price} MAD`;
  modal.querySelector('.already-in-bag-modal__qty-display').textContent = `×${existingQty} dans le panier`;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Wire up buttons
  const addBtn = modal.querySelector('.already-in-bag-modal__add-btn');
  const viewBtn = modal.querySelector('.already-in-bag-modal__view-btn');
  const cancelBtn = modal.querySelector('.already-in-bag-modal__cancel-btn');
  const overlay = modal.querySelector('.already-in-bag-modal__overlay');

  function close() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    addBtn.replaceWith(addBtn.cloneNode(true));
    viewBtn.replaceWith(viewBtn.cloneNode(true));
    cancelBtn.replaceWith(cancelBtn.cloneNode(true));
    overlay.replaceWith(overlay.cloneNode(true));
  }

  addBtn.addEventListener('click', () => { close(); onConfirm(); });
  viewBtn.addEventListener('click', () => { close(); toggleCart(); });
  cancelBtn.addEventListener('click', close);
  overlay.addEventListener('click', close);
}

export function removeFromCart(productId, size) {
  cart = cart.filter(item => !(item.id === productId && item.size === size));
  saveCart();
  updateCartUI();
}

export function updateQuantity(productId, size, quantity) {
  const item = cart.find(i => i.id === productId && i.size === size);
  if (item) {
    item.quantity = Math.max(0, quantity);
    if (item.quantity === 0) {
      removeFromCart(productId, size);
      return;
    }
  }
  saveCart();
  updateCartUI();
}

export function getCart() {
  return cart;
}

export function getCartCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartTotal() {
  return cart.reduce((sum, item) => {
    const product = getProductById(item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

// Toggle cart drawer
export function toggleCart() {
  cartOpen = !cartOpen;
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (!drawer) return;

  if (cartOpen) {
    drawer.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    gsap.fromTo(drawer, { x: '100%' }, { x: '0%', duration: 0.4, ease: 'power3.out' });
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3 });

    // Staggered animated entrance for cart items
    const items = drawer.querySelectorAll('.cart-item');
    if (items.length > 0) {
      // Animate item containers
      gsap.fromTo(items, 
        { x: 30, opacity: 0 }, 
        { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, delay: 0.2, ease: 'power2.out' }
      );
      
      // Animate item images with a popping effect
      const images = drawer.querySelectorAll('.cart-item__image');
      gsap.fromTo(images, 
        { scale: 0 }, 
        { scale: 1, duration: 0.6, stagger: 0.1, delay: 0.2, ease: 'back.out(1.7)' }
      );
    }
  } else {
    gsap.to(drawer, {
      x: '100%', duration: 0.3, ease: 'power2.in',
      onComplete: () => { drawer.classList.remove('active'); }
    });
    gsap.to(overlay, {
      opacity: 0, duration: 0.3,
      onComplete: () => { overlay.classList.remove('active'); }
    });
    document.body.style.overflow = '';
  }
}

export function closeCart() {
  if (cartOpen) toggleCart();
}

// Update all cart UI elements
function updateCartUI() {
  // Update badge count
  document.querySelectorAll('.nav__cart-count').forEach(el => {
    el.textContent = getCartCount();
  });

  // Update cart drawer contents
  renderCartDrawer();
}

function animateCartBadge() {
  const badges = document.querySelectorAll('.nav__cart-count');
  badges.forEach(badge => {
    gsap.fromTo(badge, { scale: 1.5 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
  });
}

function renderCartDrawer() {
  const itemsContainer = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total-price');
  const emptyEl = document.getElementById('cart-empty');
  const footerEl = document.getElementById('cart-footer');

  if (!itemsContainer) return;

  if (cart.length === 0) {
    itemsContainer.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'flex';
    if (footerEl) footerEl.style.display = 'none';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (footerEl) footerEl.style.display = 'block';

  itemsContainer.innerHTML = cart.map(item => {
    const product = getProductById(item.id);
    if (!product) return '';
    return `
      <div class="cart-item" data-id="${item.id}" data-size="${item.size}">
        <div class="cart-item__image">
          <img src="${product.images?.[0] || product.image}" alt="${product.name}" />
        </div>
        <div class="cart-item__details">
          <h4 class="cart-item__name">${product.name}</h4>
          <span class="cart-item__meta">${product.color} · Size ${item.size}</span>
          <div class="cart-item__bottom">
            <div class="cart-item__qty">
              <button class="cart-item__qty-btn" data-action="decrease" aria-label="Decrease quantity">−</button>
              <span class="cart-item__qty-value">${item.quantity}</span>
              <button class="cart-item__qty-btn" data-action="increase" aria-label="Increase quantity">+</button>
            </div>
            <span class="cart-item__price">${product.price * item.quantity} MAD</span>
          </div>
        </div>
        <button class="cart-item__remove" data-action="remove" aria-label="Remove item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `;
  }).join('');

  if (totalEl) {
    totalEl.textContent = `${getCartTotal()} MAD`;
  }

  // Attach event listeners
  itemsContainer.querySelectorAll('.cart-item__qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cartItem = e.target.closest('.cart-item');
      const id = cartItem.dataset.id;
      const size = cartItem.dataset.size;
      const item = cart.find(i => i.id === id && i.size === size);
      if (!item) return;

      if (btn.dataset.action === 'increase') {
        updateQuantity(id, size, item.quantity + 1);
      } else {
        updateQuantity(id, size, item.quantity - 1);
      }
    });
  });

  itemsContainer.querySelectorAll('.cart-item__remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cartItem = e.target.closest('.cart-item');
      const id = cartItem.dataset.id;
      const size = cartItem.dataset.size;

      gsap.to(cartItem, {
        x: 100, opacity: 0, height: 0, padding: 0, margin: 0,
        duration: 0.3, ease: 'power2.in',
        onComplete: () => removeFromCart(id, size)
      });
    });
  });
}

// Inject cart drawer HTML into page
export function initCartDrawer() {
  const drawerHTML = `
    <div class="cart-overlay" id="cart-overlay"></div>
    <aside class="cart-drawer" id="cart-drawer">
      <div class="cart-drawer__header">
        <h3 class="cart-drawer__title">Votre Panier</h3>
        <span class="cart-drawer__count">${getCartCount()} items</span>
        <button class="cart-drawer__close" id="cart-close-btn" aria-label="Close cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="cart-drawer__body">
        <div class="cart-empty" id="cart-empty" style="display: ${cart.length === 0 ? 'flex' : 'none'};">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 01-8 0"></path>
          </svg>
          <p>Votre panier est vide</p>
          <a href="/shop.html" class="btn btn--primary btn--sm">Acheter</a>
        </div>
        <div class="cart-items" id="cart-items"></div>
      </div>
      <div class="cart-drawer__footer" id="cart-footer" style="display: ${cart.length > 0 ? 'block' : 'none'};">
        <div class="cart-drawer__subtotal">
          <span>Subtotal</span>
          <span class="cart-drawer__total" id="cart-total-price">${getCartTotal()} MAD</span>
        </div>
        <p class="cart-drawer__shipping">Livraison offerte dès 550 MAD</p>
        <a href="/checkout.html" class="btn btn--primary cart-drawer__checkout-btn">Passer la Commande</a>
        <a href="/shop.html" class="cart-drawer__continue">Continuer mes Achats</a>
      </div>
    </aside>
  `;

  // Toast notification
  const toastHTML = `
    <div class="cart-toast" id="cart-toast">
      <div class="cart-toast__progress"><div class="cart-toast__progress-bar"></div></div>
      <div class="cart-toast__body">
        <div class="cart-toast__check">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <div class="cart-toast__image"><img src="" alt="" /></div>
        <div class="cart-toast__info">
          <div class="cart-toast__title"></div>
          <div class="cart-toast__detail"></div>
        </div>
      </div>
      <div class="cart-toast__actions">
        <button class="cart-toast__view-btn" id="toast-view-bag">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          Voir le Panier
        </button>
        <button class="cart-toast__continue-btn" id="toast-continue">Continuer</button>
      </div>
    </div>
  `;

  // Already-in-bag modal
  const modalHTML = `
    <div class="already-in-bag-modal" id="already-in-bag-modal">
      <div class="already-in-bag-modal__overlay"></div>
      <div class="already-in-bag-modal__card">
        <div class="already-in-bag-modal__accent"></div>
        <div class="already-in-bag-modal__content">
          <div class="already-in-bag-modal__icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          </div>
          <h3 class="already-in-bag-modal__title">Déjà dans votre Panier</h3>
          <p class="already-in-bag-modal__desc">Cet article est déjà dans votre panier. Souhaitez-vous en ajouter un autre ?</p>
          <div class="already-in-bag-modal__product-info">
            <div class="already-in-bag-modal__product-img"><img src="" alt="" /></div>
            <div class="already-in-bag-modal__product-details">
              <div class="already-in-bag-modal__product-name"></div>
              <div class="already-in-bag-modal__product-meta"></div>
            </div>
            <div class="already-in-bag-modal__qty-display"></div>
          </div>
          <div class="already-in-bag-modal__actions">
            <button class="already-in-bag-modal__add-btn">Oui, Ajouter</button>
            <button class="already-in-bag-modal__view-btn">Voir mon Panier</button>
            <button class="already-in-bag-modal__cancel-btn">Annuler</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', drawerHTML);
  document.body.insertAdjacentHTML('beforeend', toastHTML);
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  // Event listeners
  document.getElementById('cart-close-btn').addEventListener('click', toggleCart);
  document.getElementById('cart-overlay').addEventListener('click', toggleCart);
  document.getElementById('toast-view-bag').addEventListener('click', () => { dismissToast(); toggleCart(); });
  document.getElementById('toast-continue').addEventListener('click', dismissToast);

  // Cart button(s)
  document.querySelectorAll('#cart-btn, .nav__cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleCart();
    });
  });

  // Initial render
  renderCartDrawer();
}
