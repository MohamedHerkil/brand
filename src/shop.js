/* ============================================
   HERABELLA — Shop Page JS
   ============================================ */

import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { products, getProductsByCategory, sortProducts } from './data.js';
import { addToCart, initCartDrawer, isInCart, showAlreadyInBagModal } from './cart.js';

import './analytics.js';


gsap.registerPlugin(ScrollTrigger);

// --- Lenis ---
const lenis = new Lenis({ lerp: 0.06, duration: 1.8, smoothWheel: true, wheelMultiplier: 0.7, touchMultiplier: 1.5 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// --- Init cart drawer ---
initCartDrawer();

// --- Mobile menu ---
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
let menuOpen = false;
menuBtn.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle('active', menuOpen);
  if (menuOpen) lenis.stop(); else lenis.start();
});

// --- State ---
let currentCategory = 'All';
let currentSort = 'featured';

// --- Render product grid ---
function renderProducts(productList) {
  const grid = document.getElementById('shop-grid');
  const empty = document.getElementById('shop-empty');

  if (productList.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';

  grid.innerHTML = productList.map((product, index) => {
    const hasPromo = product.originalPrice && product.originalPrice > product.price;
    const discountPercent = hasPromo ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

    return `
    <a href="/product.html?id=${product.id}" class="shop-card" data-index="${index}">
      <div class="shop-card__image-wrap">
        <img src="${product.images[0]}" alt="${product.name}" class="shop-card__image" loading="lazy" />
        ${product.badge ? `<span class="shop-card__badge shop-card__badge--${product.badge.toLowerCase()}">${product.badge}</span>` : ''}
        <div class="shop-card__actions">
          <button class="shop-card__quick-add" data-id="${product.id}" aria-label="Add ${product.name} to bag">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 01-8 0"></path>
            </svg>
            <span>Ajouter au Panier</span>
          </button>
        </div>
      </div>
      <div class="shop-card__info">
        <div class="shop-card__top-row">
          <span class="shop-card__category">${product.category}</span>
          <div class="shop-card__rating">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            <span>${product.rating}</span>
            <span class="shop-card__review-count">(${product.reviews})</span>
          </div>
        </div>
        <h3 class="shop-card__name">${product.name}</h3>
        <div class="shop-card__color-row">
          <span class="shop-card__color-swatch" style="background: ${product.colorHex};"></span>
          <span class="shop-card__color-name">${product.color}</span>
        </div>
        <div class="shop-card__price-row">
          ${product.price <= 0
            ? `<span class="shop-card__price shop-card__price--inquiry">Prix sur demande</span>`
            : `${hasPromo ? `<span class="shop-card__price-old">${product.originalPrice} MAD</span>` : ''}
               <span class="shop-card__price ${hasPromo ? 'shop-card__price--sale' : ''}">${product.price} MAD</span>
               ${hasPromo ? `<span class="shop-card__discount-tag">-${discountPercent}%</span>` : ''}`
          }
        </div>
        ${hasPromo ? `<div class="shop-card__promo-label"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Offre limitée</div>` : ''}
      </div>
    </a>
  `}).join('');

  // Quick add buttons — with duplicate check
  grid.querySelectorAll('.shop-card__quick-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.id;
      const existing = isInCart(id, 'M');

      if (existing) {
        const product = productList.find(p => p.id === id);
        if (product) {
          showAlreadyInBagModal(product, 'M', existing.quantity, () => {
            addToCart(id, 'M', 1);
          });
        }
        return;
      }

      addToCart(id, 'M', 1);

      // Visual feedback
      const span = btn.querySelector('span');
      const original = span.textContent;
      span.textContent = 'Ajouté ✓';
      btn.classList.add('added');
      gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
      setTimeout(() => {
        span.textContent = original;
        btn.classList.remove('added');
      }, 1500);
    });
  });

  // Animate cards in with blur reveal
  gsap.fromTo(grid.querySelectorAll('.shop-card'),
    { opacity: 0, y: 30, filter: 'blur(10px)' },
    {
      opacity: 1, y: 0, filter: 'blur(0px)',
      stagger: 0.06,
      duration: 0.7,
      ease: 'power3.out',
    }
  );
}

// --- Filter buttons ---
const filterBtns = document.querySelectorAll('.shop-filter');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.category;
    applyFilters();
  });
});

// --- Sort select ---
const sortSelect = document.getElementById('sort-select');
sortSelect.addEventListener('change', () => {
  currentSort = sortSelect.value;
  applyFilters();
});

function applyFilters() {
  let filtered = getProductsByCategory(currentCategory);
  filtered = sortProducts(filtered, currentSort);
  renderProducts(filtered);
}

// --- Hero animation with blur ---
gsap.from('.shop-hero__title', {
  opacity: 0, y: 40, filter: 'blur(10px)', duration: 0.9, delay: 0.2, ease: 'power3.out'
});
gsap.from('.shop-hero__desc', {
  opacity: 0, y: 30, filter: 'blur(8px)', duration: 0.8, delay: 0.4, ease: 'power3.out'
});
gsap.from('.section-tag', {
  opacity: 0, x: -20, filter: 'blur(6px)', duration: 0.7, delay: 0.1, ease: 'power3.out'
});

// --- Read category from URL ---
const urlParams = new URLSearchParams(window.location.search);
const urlCategory = urlParams.get('category');
if (urlCategory) {
  currentCategory = urlCategory;
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === urlCategory);
  });
}

// --- Initial render ---
applyFilters();

// Refresh ScrollTrigger
window.addEventListener('load', () => ScrollTrigger.refresh());
