/* ============================================
   WA RIIIDER — Product Detail Page JS
   ============================================ */

import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { products, getProductById } from './data.js';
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

// --- Get product from URL ---
const params = new URLSearchParams(window.location.search);
const productId = params.get('id');
const product = getProductById(productId);

if (!product) {
  window.location.href = '/shop.html';
}

// --- State ---
let selectedSize = product.sizes[Math.floor(product.sizes.length / 2)]; // Default to middle size
let quantity = 1;
let currentImageIndex = 0;
let isAnimating = false;

// --- Populate page ---
function populatePage() {
  document.title = `${product.name} — WA RIIIDER`;

  // Breadcrumb
  document.getElementById('breadcrumb-name').textContent = product.name;

  // Gallery images
  const images = product.images;
  document.getElementById('pdp-img').src = images[0];
  document.getElementById('pdp-img').alt = product.name;

  // Render thumbnails
  const thumbsContainer = document.getElementById('pdp-thumbs');
  const imagesContainer = document.getElementById('pdp-images');
  if (images.length > 1) {
    thumbsContainer.innerHTML = images.map((img, i) => `
      <button class="pdp__thumb ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="View image ${i + 1}">
        <img src="${img}" alt="${product.name} - View ${i + 1}" loading="lazy" />
      </button>
    `).join('');
    thumbsContainer.style.display = 'flex';
  } else {
    thumbsContainer.style.display = 'none';
    imagesContainer.style.gridTemplateColumns = '1fr';
  }

  // Badge
  const badgeEl = document.getElementById('pdp-badge');
  if (product.badge) {
    badgeEl.textContent = product.badge;
    badgeEl.className = `pdp__badge pdp__badge--${product.badge.toLowerCase()}`;
    badgeEl.style.display = 'block';
  } else {
    badgeEl.style.display = 'none';
  }

  // Info
  document.getElementById('pdp-category').textContent = `${product.category} Collection`;
  document.getElementById('pdp-name').textContent = product.name;
  document.getElementById('pdp-description').textContent = product.description;

  // Rating
  const starsHTML = Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.round(product.rating);
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>`;
  }).join('');
  document.getElementById('pdp-stars').innerHTML = starsHTML;
  document.getElementById('pdp-review-count').textContent = `${product.rating} (${product.reviews} reviews)`;

  // Price
  const isZeroPrice = !product.price || product.price <= 0;
  const hasPromo = product.originalPrice && product.originalPrice > product.price && product.price > 0;
  const priceEl = document.getElementById('pdp-price');
  if (isZeroPrice) {
    priceEl.textContent = 'Contact us on WhatsApp';
    priceEl.classList.add('pdp__price--whatsapp');
  } else {
    priceEl.textContent = `${product.price} MAD`;
    if (hasPromo) priceEl.classList.add('pdp__price--sale');
  }

  const oldPrice = document.getElementById('pdp-price-old');
  const savedEl = document.getElementById('pdp-price-saved');
  if (hasPromo) {
    oldPrice.textContent = `${product.originalPrice} MAD`;
    oldPrice.style.display = 'inline';
    const savings = product.originalPrice - product.price;
    const discountPercent = Math.round((savings / product.originalPrice) * 100);
    if (savedEl && savings > 0) {
      savedEl.textContent = `SAVE ${savings} MAD`;
      savedEl.style.display = 'inline-block';
    }
    // Discount badge
    const priceRow = document.getElementById('pdp-price-row');
    const badge = document.createElement('span');
    badge.className = 'pdp__discount-badge';
    badge.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> -${discountPercent}% OFF`;
    priceRow.appendChild(badge);

    // Urgency bar
    const urgencyBar = document.createElement('div');
    urgencyBar.className = 'pdp__urgency-bar';
    urgencyBar.innerHTML = `
      <div class="pdp__urgency-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      </div>
      <div class="pdp__urgency-content">
        <div class="pdp__urgency-text">Hurry! This deal ends soon</div>
        <div class="pdp__urgency-subtext">Was ${product.originalPrice} MAD — Save ${savings} MAD today</div>
      </div>
      <div class="pdp__urgency-countdown" id="pdp-countdown">
        <div class="pdp__countdown-unit"><span class="pdp__countdown-num" id="cd-hrs">00</span><span class="pdp__countdown-label">Hrs</span></div>
        <div class="pdp__countdown-unit"><span class="pdp__countdown-num" id="cd-min">00</span><span class="pdp__countdown-label">Min</span></div>
        <div class="pdp__countdown-unit"><span class="pdp__countdown-num" id="cd-sec">00</span><span class="pdp__countdown-label">Sec</span></div>
      </div>
    `;
    priceRow.appendChild(urgencyBar);
    startCountdown();
  } else {
    oldPrice.style.display = 'none';
    if (savedEl) savedEl.style.display = 'none';
  }

  // Color
  document.getElementById('pdp-color-name').textContent = product.color;
  document.getElementById('pdp-colors').innerHTML = `
    <button class="pdp__color-swatch active" style="background: ${product.colorHex};" aria-label="${product.color}"></button>
  `;

  // Sizes
  document.getElementById('pdp-sizes').innerHTML = product.sizes.map(size => `
    <button class="pdp__size-btn ${size === selectedSize ? 'active' : ''}" data-size="${size}">${size}</button>
  `).join('');

  // Features
  document.getElementById('pdp-features').innerHTML = product.features.map(f => `
    <div class="pdp__feature-item">
      <span class="pdp__feature-icon">✦</span>
      <span>${f}</span>
    </div>
  `).join('');

  // Details accordion
  document.getElementById('pdp-material').textContent = `Material: ${product.material}`;
  document.getElementById('pdp-care').textContent = `Care: ${product.care}`;

  // Add button price
  updateAddButtonPrice();
}

function updateAddButtonPrice() {
  const addBtn = document.getElementById('pdp-add-btn');
  const addPriceEl = document.getElementById('pdp-add-price');
  const isZeroPrice = !product.price || product.price <= 0;
  const isOutOfStock = product.badge === 'Sold Out';

  if (isOutOfStock) {
    addBtn.innerHTML = `Out of Stock`;
    addBtn.style.opacity = '0.5';
    addBtn.style.cursor = 'not-allowed';
    addBtn.disabled = true;
    addBtn.removeAttribute('id');
  } else if (isZeroPrice) {
    addBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.612.638l4.72-1.264A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.24 0-4.31-.726-5.993-1.956l-.418-.312-2.838.76.772-2.822-.343-.544A9.95 9.95 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z"/></svg> Ask Price on WhatsApp`;
    addBtn.classList.add('pdp__add-btn--whatsapp');
    // Override click to open WhatsApp
    addBtn.removeAttribute('id');
    addBtn.addEventListener('click', () => {
      const msg = encodeURIComponent(`Hi, I'm interested in the product "${product.name}". Could you share the price and availability?`);
      window.open(`https://wa.me/212610700090?text=${msg}`, '_blank');
    });
  } else if (addPriceEl) {
    addPriceEl.textContent = `${product.price * quantity} MAD`;
  }
}

// --- Size selector ---
document.getElementById('pdp-sizes').addEventListener('click', (e) => {
  const btn = e.target.closest('.pdp__size-btn');
  if (!btn) return;
  selectedSize = btn.dataset.size;
  document.querySelectorAll('.pdp__size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.2, ease: 'back.out(2)' });
});

// --- Quantity ---
document.getElementById('qty-decrease').addEventListener('click', () => {
  if (quantity > 1) {
    quantity--;
    document.getElementById('qty-value').textContent = quantity;
    updateAddButtonPrice();
    updateShippingProgress();
  }
});

document.getElementById('qty-increase').addEventListener('click', () => {
  quantity++;
  document.getElementById('qty-value').textContent = quantity;
  updateAddButtonPrice();
  updateShippingProgress();
});

// --- Countdown timer for urgency ---
function startCountdown() {
  // Set end to midnight tonight
  function tick() {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    const diff = Math.max(0, end - now);
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const hEl = document.getElementById('cd-hrs');
    const mEl = document.getElementById('cd-min');
    const sEl = document.getElementById('cd-sec');
    if (hEl) hEl.textContent = String(h).padStart(2, '0');
    if (mEl) mEl.textContent = String(m).padStart(2, '0');
    if (sEl) sEl.textContent = String(s).padStart(2, '0');
  }
  tick();
  setInterval(tick, 1000);
}

// --- Add to bag (with duplicate check) ---
document.getElementById('pdp-add-btn').addEventListener('click', () => {
  const existing = isInCart(product.id, selectedSize);

  if (existing) {
    showAlreadyInBagModal(product, selectedSize, existing.quantity, () => {
      addToCart(product.id, selectedSize, quantity);
      showAddedFeedback();
    });
    return;
  }

  addToCart(product.id, selectedSize, quantity);
  showAddedFeedback();
});

function showAddedFeedback() {
  const btn = document.getElementById('pdp-add-btn');
  if (btn.classList.contains('added')) return;
  
  const originalWidth = btn.offsetWidth;
  const originalHeight = btn.offsetHeight;
  
  // Set fixed width to allow GSAP to animate it, and remove flex-grow
  gsap.set(btn, { width: originalWidth, flexGrow: 0 });
  btn.classList.add('added');
  
  // Replace text with SVG checkmark
  btn.innerHTML = `
    <svg class="morph-check-svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  `;
  
  const checkSvg = btn.querySelector('.morph-check-svg polyline');
  const length = 22; // rough length of the polyline
  gsap.set(checkSvg, { strokeDasharray: length, strokeDashoffset: length });

  // Morph into a circle
  gsap.to(btn, {
    width: originalHeight,
    padding: 0,
    duration: 0.6,
    ease: "power4.inOut",
    onComplete: () => {
      // Draw the checkmark
      gsap.to(checkSvg, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" });
    }
  });

  setTimeout(() => {
    // Reverse checkmark
    gsap.to(checkSvg, { strokeDashoffset: length, duration: 0.2 });
    
    // Morph back to pill shape
    gsap.to(btn, {
      width: originalWidth,
      padding: '0 24px',
      duration: 0.6,
      delay: 0.2,
      ease: "power4.inOut",
      onComplete: () => {
        btn.innerHTML = `Add to Bag — <span id="pdp-add-price">${product.price * quantity} MAD</span>`;
        btn.classList.remove('added');
        gsap.set(btn, { width: '', flexGrow: '', padding: '' }); // Clear inline styles
      }
    });
  }, 2500);
}

// --- Accordions ---
document.querySelectorAll('.pdp__accordion-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const target = document.getElementById(trigger.dataset.target);
    const isOpen = trigger.classList.contains('open');

    if (isOpen) {
      gsap.to(target, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.in' });
      trigger.classList.remove('open');
    } else {
      gsap.set(target, { height: 'auto', opacity: 1 });
      const h = target.offsetHeight;
      gsap.fromTo(target, { height: 0, opacity: 0 }, { height: h, opacity: 1, duration: 0.4, ease: 'power2.out' });
      trigger.classList.add('open');
    }
  });
});

// --- Gallery: Thumbnail Click Handler ---
document.getElementById('pdp-thumbs').addEventListener('click', (e) => {
  const thumb = e.target.closest('.pdp__thumb');
  if (!thumb || isAnimating) return;

  const index = parseInt(thumb.dataset.index);
  if (index === currentImageIndex) return;

  isAnimating = true;
  currentImageIndex = index;

  // Update active thumb
  document.querySelectorAll('.pdp__thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
  gsap.fromTo(thumb, { scale: 0.9 }, { scale: 1, duration: 0.25, ease: 'back.out(2)' });

  // Crossfade main image
  const currentImg = document.getElementById('pdp-img');
  const nextImg = document.getElementById('pdp-img-next');
  const newSrc = product.images[index];

  nextImg.src = newSrc;
  nextImg.alt = `${product.name} - View ${index + 1}`;
  gsap.set(nextImg, { opacity: 0 });

  const crossfadeTl = gsap.timeline({
    onComplete: () => {
      currentImg.src = newSrc;
      currentImg.alt = nextImg.alt;
      gsap.set(currentImg, { opacity: 1 });
      gsap.set(nextImg, { opacity: 0 });
      isAnimating = false;
    }
  });

  crossfadeTl
    .to(currentImg, { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
    .to(nextImg, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0.1);
});

// --- Related Products ---
function renderRelated() {
  const related = products.filter(p => p.id !== product.id).slice(0, 4);
  const grid = document.getElementById('related-grid');

  grid.innerHTML = related.map(p => `
    <a href="/product.html?id=${p.id}" class="shop-card">
      <div class="shop-card__image-wrap">
        <img src="${p.images[0]}" alt="${p.name}" class="shop-card__image" loading="lazy" />
        ${p.badge ? `<span class="shop-card__badge shop-card__badge--${p.badge.toLowerCase()}">${p.badge}</span>` : ''}
      </div>
      <div class="shop-card__info">
        <div class="shop-card__top-row">
          <span class="shop-card__category">${p.category}</span>
          <div class="shop-card__rating">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <span>${p.rating}</span>
          </div>
        </div>
        <h3 class="shop-card__name">${p.name}</h3>
        <div class="shop-card__price-row">
          ${p.price <= 0
            ? `<span class="shop-card__price shop-card__price--inquiry">Price on request</span>`
            : `${p.originalPrice ? `<span class="shop-card__price-old">${p.originalPrice} MAD</span>` : ''}
               <span class="shop-card__price">${p.price} MAD</span>`
          }
        </div>
      </div>
    </a>
  `).join('');

  // Animate related
  gsap.from(grid.querySelectorAll('.shop-card'), {
    opacity: 0,
    y: 40,
    stagger: 0.1,
    scrollTrigger: {
      trigger: '#related',
      start: 'top 75%',
      end: 'top 40%',
      scrub: 1,
    }
  });
}

// --- Frequently Bought Together ---
function renderBundle() {
  const bundleItems = document.getElementById('bundle-items');
  const bundleSummary = document.getElementById('bundle-summary');
  const bundleCard = document.getElementById('bundle-card');
  const bundleSection = document.getElementById('upsell-bundle');
  if (!bundleItems || !bundleSummary) return;

  if (product.badge === 'Sold Out') {
    if (bundleSection) bundleSection.style.display = 'none';
    return;
  }

  const complementary = products.find(p => p.id !== product.id && p.price > 0 && p.badge !== 'Sold Out' && p.category !== product.category)
    || products.find(p => p.id !== product.id && p.price > 0 && p.badge !== 'Sold Out');
  if (!complementary) {
    if (bundleSection) bundleSection.style.display = 'none';
    return;
  }

  const bundleTotal = product.price + complementary.price;
  const bundleDiscount = Math.round(bundleTotal * 0.1);
  const bundleFinal = bundleTotal - bundleDiscount;
  const bundleDiscountPercent = Math.round((bundleDiscount / bundleTotal) * 100);

  // Add ribbon
  if (bundleCard) {
    const ribbon = document.createElement('div');
    ribbon.className = 'upsell-bundle__ribbon';
    ribbon.textContent = `SAVE ${bundleDiscountPercent}%`;
    bundleCard.appendChild(ribbon);
  }

  bundleItems.innerHTML = `
    <a href="/product.html?id=${product.id}" class="upsell-bundle__product">
      <div class="upsell-bundle__product-img">
        <img src="${product.images[0]}" alt="${product.name}" />
      </div>
      <div>
        <div class="upsell-bundle__product-name">${product.name}</div>
        <div class="upsell-bundle__product-price">${product.price} MAD</div>
      </div>
    </a>
    <div class="upsell-bundle__plus">+</div>
    <a href="/product.html?id=${complementary.id}" class="upsell-bundle__product">
      <div class="upsell-bundle__product-img">
        <img src="${complementary.images[0]}" alt="${complementary.name}" />
      </div>
      <div>
        <div class="upsell-bundle__product-name">${complementary.name}</div>
        <div class="upsell-bundle__product-price">${complementary.price} MAD</div>
      </div>
    </a>
  `;

  bundleSummary.innerHTML = `
    <div class="upsell-bundle__total">
      <div class="upsell-bundle__total-label">Bundle Price</div>
      <div>
        <span class="upsell-bundle__total-price">${bundleFinal} MAD</span>
        <span class="upsell-bundle__total-old">${bundleTotal} MAD</span>
      </div>
    </div>
    <span class="upsell-bundle__savings">SAVE ${bundleDiscount} MAD · ${bundleDiscountPercent}% OFF</span>
    <button class="upsell-bundle__add-btn" id="bundle-add-btn">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
      Add Both to Bag
    </button>
  `;

  document.getElementById('bundle-add-btn').addEventListener('click', () => {
    addToCart(product.id, selectedSize, 1);
    addToCart(complementary.id, complementary.sizes[Math.floor(complementary.sizes.length / 2)], 1);
    const btn = document.getElementById('bundle-add-btn');
    btn.innerHTML = 'Both Added ✓';
    gsap.fromTo(btn, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
    setTimeout(() => {
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> Add Both to Bag`;
    }, 2000);
  });

  gsap.from('#upsell-bundle', {
    opacity: 0, y: 30, duration: 0.7,
    scrollTrigger: { trigger: '#upsell-bundle', start: 'top 85%' }
  });
}

// --- Free Shipping Progress ---
function updateShippingProgress() {
  const threshold = 550;
  const currentTotal = product.price * quantity;
  const remaining = Math.max(0, threshold - currentTotal);
  const percent = Math.min(100, (currentTotal / threshold) * 100);

  const msgEl = document.getElementById('shipping-msg');
  const fillEl = document.getElementById('shipping-fill');
  if (!msgEl || !fillEl) return;

  if (remaining <= 0) {
    msgEl.innerHTML = `🎉 You've unlocked <strong>FREE shipping!</strong>`;
  } else {
    msgEl.innerHTML = `Add <strong>${remaining} MAD</strong> more for <strong>FREE shipping</strong>`;
  }
  fillEl.style.width = `${percent}%`;
}

// --- Complete Your Set (Addons) ---
function renderAddons() {
  const track = document.getElementById('addon-track');
  if (!track) return;

  const addons = products
    .filter(p => p.id !== product.id && p.price > 0 && p.badge !== 'Sold Out')
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);

  track.innerHTML = addons.map(p => {
    const hasPromo = p.originalPrice && p.originalPrice > p.price;
    return `
    <div class="addon-card">
      <a href="/product.html?id=${p.id}" class="addon-card__image">
        <img src="${p.images[0]}" alt="${p.name}" loading="lazy" />
      </a>
      <div class="addon-card__info">
        <div class="addon-card__name">${p.name}</div>
        <div class="addon-card__price">
          ${hasPromo ? `<span style="text-decoration:line-through;color:var(--text-dim);font-size:0.75rem;margin-right:6px">${p.originalPrice} MAD</span>` : ''}
          <span ${hasPromo ? 'style="color:var(--accent);font-weight:600"' : ''}>${p.price} MAD</span>
        </div>
        <button class="addon-card__add" data-id="${p.id}" data-size="${p.sizes[Math.floor(p.sizes.length / 2)]}">+ Add</button>
      </div>
    </div>
  `}).join('');

  // Addon add-to-bag with duplicate check
  track.querySelectorAll('.addon-card__add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const addonId = btn.dataset.id;
      const addonSize = btn.dataset.size;
      const existing = isInCart(addonId, addonSize);

      if (existing) {
        const addonProduct = products.find(pp => pp.id === addonId);
        if (addonProduct) {
          showAlreadyInBagModal(addonProduct, addonSize, existing.quantity, () => {
            addToCart(addonId, addonSize, 1);
          });
        }
        return;
      }

      addToCart(addonId, addonSize, 1);
      btn.textContent = 'Added ✓';
      btn.classList.add('added');
      gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.25, ease: 'back.out(2)' });
      setTimeout(() => {
        btn.textContent = '+ Add';
        btn.classList.remove('added');
      }, 1800);
    });
  });

  gsap.from('.addon-card', {
    opacity: 0, y: 20, stagger: 0.08, duration: 0.6,
    scrollTrigger: { trigger: '#upsell-addons', start: 'top 80%' }
  });
}

// --- Entry animations — Premium staggered reveal ---
const entryTl = gsap.timeline({ delay: 0.15 });

// Image gallery — scale up from slightly smaller with a Ken Burns vibe
entryTl.from('#pdp-images', {
  opacity: 0, scale: 0.95, y: 30,
  duration: 1.0, ease: 'power3.out',
}, 0);

// Info column elements cascade in with stagger
entryTl.from('#pdp-info .pdp__category', {
  opacity: 0, y: 20, duration: 0.5, ease: 'power3.out',
}, 0.2);
entryTl.from('#pdp-info .pdp__name', {
  opacity: 0, y: 30, duration: 0.6, ease: 'power3.out',
}, 0.3);
entryTl.from('#pdp-info .pdp__rating', {
  opacity: 0, y: 15, duration: 0.4, ease: 'power3.out',
}, 0.4);
entryTl.from('#pdp-info .pdp__price-row', {
  opacity: 0, y: 15, duration: 0.4, ease: 'power3.out',
}, 0.45);
entryTl.from('#pdp-info .pdp__description', {
  opacity: 0, y: 15, duration: 0.4, ease: 'power3.out',
}, 0.5);
entryTl.from('#pdp-info .pdp__option', {
  opacity: 0, y: 15, stagger: 0.08, duration: 0.4, ease: 'power3.out',
}, 0.55);
entryTl.from('#pdp-info .pdp__add-row', {
  opacity: 0, y: 20, duration: 0.5, ease: 'power3.out',
}, 0.65);
entryTl.from('#pdp-info .pdp__trust-row', {
  opacity: 0, y: 15, duration: 0.4, ease: 'power3.out',
}, 0.75);
entryTl.from('#pdp-info .pdp__features-wrap, #pdp-info .pdp__accordions', {
  opacity: 0, y: 15, stagger: 0.08, duration: 0.4, ease: 'power3.out',
}, 0.8);

// --- Init ---
populatePage();
renderRelated();
renderBundle();
updateShippingProgress();
renderAddons();
window.addEventListener('load', () => ScrollTrigger.refresh());
