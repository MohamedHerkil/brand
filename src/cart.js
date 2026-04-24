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
        <h3 class="cart-drawer__title">Your Bag</h3>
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
          <p>Your bag is empty</p>
          <a href="/shop.html" class="btn btn--primary btn--sm">Shop Now</a>
        </div>
        <div class="cart-items" id="cart-items"></div>
      </div>
      <div class="cart-drawer__footer" id="cart-footer" style="display: ${cart.length > 0 ? 'block' : 'none'};">
        <div class="cart-drawer__subtotal">
          <span>Subtotal</span>
          <span class="cart-drawer__total" id="cart-total-price">${getCartTotal()} MAD</span>
        </div>
        <p class="cart-drawer__shipping">Free shipping on orders over 200 MAD</p>
        <a href="/checkout.html" class="btn btn--primary cart-drawer__checkout-btn">Checkout</a>
        <a href="/shop.html" class="cart-drawer__continue">Continue Shopping</a>
      </div>
    </aside>
  `;

  document.body.insertAdjacentHTML('beforeend', drawerHTML);

  // Event listeners
  document.getElementById('cart-close-btn').addEventListener('click', toggleCart);
  document.getElementById('cart-overlay').addEventListener('click', toggleCart);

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
