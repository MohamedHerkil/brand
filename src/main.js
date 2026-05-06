/* ============================================
   HERABELLA — Store Homepage JS
   ============================================ */

import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';
import { products } from './data.js';
import { addToCart, initCartDrawer, isInCart, showAlreadyInBagModal } from './cart.js';


// --- Register GSAP Plugins ---
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

// --- Lenis Smooth Scroll ---
const lenis = new Lenis({
  lerp: 0.06,
  duration: 1.8,
  smoothWheel: true,
  wheelMultiplier: 0.7,
  touchMultiplier: 1.5,
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// --- Mobile detection ---
const isMobile = window.matchMedia('(max-width: 768px)').matches;
const isSmallMobile = window.matchMedia('(max-width: 480px)').matches;

// --- Init cart drawer ---
initCartDrawer();



// --- Announcement bar rotation ---
const announceMsgs = document.querySelectorAll('.announcement__msg');
if (announceMsgs.length > 1) {
  let activeIdx = 0;
  setInterval(() => {
    announceMsgs[activeIdx].classList.remove('announcement__msg--active');
    activeIdx = (activeIdx + 1) % announceMsgs.length;
    announceMsgs[activeIdx].classList.add('announcement__msg--active');
  }, 3500);
}

// --- Navigation ---
const nav = document.getElementById('main-nav');
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
let menuOpen = false;

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

menuBtn.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle('active', menuOpen);
  menuBtn.classList.toggle('is-open', menuOpen);
  if (menuOpen) lenis.stop(); else lenis.start();
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-menu__link').forEach(link => {
  link.addEventListener('click', () => {
    menuOpen = false;
    mobileMenu.classList.remove('active');
    menuBtn.classList.remove('is-open');
    lenis.start();
    const href = link.getAttribute('href');
    if (href.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) lenis.scrollTo(target);
    }
  });
});

// Smooth scroll for nav links
document.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) lenis.scrollTo(target);
    }
  });
});

// ============================================
// RENDER PRODUCT GRIDS
// ============================================

function renderProductCard(product) {
  const isZeroPrice = !product.price || product.price <= 0;
  const priceDisplay = isZeroPrice ? 'Contactez-nous sur WhatsApp' : `${product.price} MAD`;
  const hasPromo = product.originalPrice && product.originalPrice > product.price && product.price > 0;
  const discountPercent = hasPromo ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  return `
    <a href="/product.html?id=${product.id}" class="shop-card" data-product-id="${product.id}">
      <div class="shop-card__image-wrap">
        <img src="${product.image}" alt="${product.name}" class="shop-card__image" loading="lazy" />
        ${product.badge ? `<span class="shop-card__badge shop-card__badge--${product.badge.toLowerCase().replace(/\s+/g, '-')}">${product.badge}</span>` : ''}
        ${!isZeroPrice ? `<div class="shop-card__actions">
          ${product.badge === 'Épuisé' ? `
            <div class="shop-card__quick-add" style="opacity:0.5;cursor:not-allowed;" onclick="event.preventDefault(); event.stopPropagation();">
              <span>Rupture de Stock</span>
            </div>
          ` : `
            <button class="shop-card__quick-add" data-id="${product.id}" aria-label="Add ${product.name} to bag">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 01-8 0"></path>
              </svg>
              <span>Ajouter au Panier</span>
            </button>
          `}
        </div>` : ''}
      </div>
      <div class="shop-card__info">
        <div class="shop-card__top-row">
          <span class="shop-card__category">${product.category}</span>
          <div class="shop-card__rating">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <span>${product.rating}</span>
            <span class="shop-card__review-count">(${product.reviews})</span>
          </div>
        </div>
        <h3 class="shop-card__name">${product.name}</h3>
        <div class="shop-card__price-row">
          ${hasPromo ? `<span class="shop-card__price-old">${product.originalPrice} MAD</span>` : ''}
          <span class="shop-card__price ${hasPromo ? 'shop-card__price--sale' : ''} ${isZeroPrice ? 'shop-card__price--whatsapp' : ''}">${priceDisplay}</span>
          ${hasPromo ? `<span class="shop-card__discount-tag">-${discountPercent}%</span>` : ''}
        </div>
        ${isZeroPrice ? `<div class="shop-card__whatsapp-note"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.612.638l4.72-1.264A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.24 0-4.31-.726-5.993-1.956l-.418-.312-2.838.76.772-2.822-.343-.544A9.95 9.95 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z"/></svg> Prix & disponibilité via WhatsApp</div>` : ''}
        ${hasPromo ? `<div class="shop-card__promo-label"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Offre limitée</div>` : ''}
      </div>
    </a>
  `;

}

function attachQuickAddListeners(container) {
  container.querySelectorAll('.shop-card__quick-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.id;
      if (!id) return;
      const existing = isInCart(id, 'M');

      if (existing) {
        const product = products.find(p => p.id === id);
        if (product) {
          showAlreadyInBagModal(product, 'M', existing.quantity, () => {
            addToCart(id, 'M', 1);
          });
        }
        return;
      }

      addToCart(id, 'M', 1);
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
}

// New Arrivals — custom manual collections
const newArrivalsData = [
  { id: 't-collection', name: 'Toscana Lounge Set', category: 'Cotton', price: 280, image: '/images/t.jpg', rating: 5.0, reviews: 10, badge: 'New' },
  { id: 's-collection', name: 'Sorrento Sleep Set', category: 'Cotton', price: 250, image: '/images/s.jpg', rating: 5.0, reviews: 10, badge: 'New' },
  { id: 'y-collection', name: 'Verona Cotton Set', category: 'Cotton', price: 250, image: '/images/y.jpg', rating: 5.0, reviews: 10, badge: 'New' },
  { id: 'q-collection', name: 'Milano Classic Set', category: 'Cotton', price: 250, image: '/images/q.jpg', rating: 5.0, reviews: 10, badge: 'New' },
  { id: 'o-collection', name: 'Olympia Silk Set', category: 'Silk', price: 250, image: '/images/o.png', rating: 5.0, reviews: 10, badge: 'New' },
  { id: 'tt-collection', name: 'Treviso Silk Sleepwear', category: 'Silk', price: 280, image: '/images/tt.png', rating: 5.0, reviews: 10, badge: 'New' },
  { id: 'u-collection', name: 'Umbria Classic Lounge', category: 'Cotton', price: 250, image: '/images/u.png', rating: 5.0, reviews: 10, badge: 'New' },
  { id: 'i-collection', name: 'Imperia Elegance Set', category: 'Cotton', price: 290, image: '/images/i.png', rating: 5.0, reviews: 10, badge: 'Épuisé' }
];

// Ensure they exist in the global products array for the cart logic to work
newArrivalsData.forEach(item => {
  if (!products.find(p => p.id === item.id)) {
    products.push(item);
  }
});

const newArrivals = newArrivalsData;

const newArrivalsGrid = document.getElementById('new-arrivals-grid');
newArrivalsGrid.innerHTML = newArrivals.map(renderProductCard).join('');
attachQuickAddListeners(newArrivalsGrid);

// Bestsellers — highest rated / most reviews
const bestsellers = [...products]
  .sort((a, b) => (b.reviews * b.rating) - (a.reviews * a.rating))
  .slice(0, 4);

const bestsellersGrid = document.getElementById('bestsellers-grid');
bestsellersGrid.innerHTML = bestsellers.map(renderProductCard).join('');
attachQuickAddListeners(bestsellersGrid);

// ============================================
// BLUR REVEAL — Scroll entrance animation
// ============================================

// Elements that get the blur-reveal entrance
const blurTargets = [
  '.trust-bar__item',
  '.product-section__header',
  '.product-section__header ~ .product-section__grid .shop-card',
  '.categories__header',
  '.promo-banner__inner',
  '.urgency-strip__inner',
  '.last-chance__inner',
  '.brand-header',
  '.brand-strip__pillar',
  '.reviews__header',
  '.reviews__featured',
  '.review-card',
  '.store-location__header',
  '.store-location__info',
  '.new-footer .footer-reveal',
].join(', ');

document.querySelectorAll(blurTargets).forEach(el => {
  // Skip elements inside the manifesto (it has its own animation)
  if (el.closest('#manifesto-trigger')) return;
  el.classList.add('blur-reveal');
});

// Batch reveal with GSAP ScrollTrigger
ScrollTrigger.batch('.blur-reveal', {
  onEnter: (batch) => {
    gsap.to(batch, {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.08,
      overwrite: true,
    });
  },
  start: 'top 88%',
  once: true,  // only animate once — don't re-blur on scroll back
});


// ============================================
// HERO — Italian Manifesto Scroll Animation
// ============================================

const mMask = document.getElementById('manifesto-mask');
const mImage1 = document.getElementById('manifesto-bg-1');
const mImage2 = document.getElementById('manifesto-bg-2');
const mImage3 = document.getElementById('manifesto-bg-3');
const mOverlay = document.getElementById('manifesto-bg-overlay');
const mPhrase1 = document.getElementById('m-phrase1');
const mPhrase2 = document.getElementById('m-phrase2');
const mPhrase3 = document.getElementById('m-phrase3');
const mExitText = document.getElementById('m-exit-text');
const mUl1 = document.getElementById('underline-1');
const mUl2 = document.getElementById('underline-2');
const mUl3 = document.getElementById('underline-3');

const mWords1 = mPhrase1?.querySelectorAll('[data-word]');
const mWords2 = mPhrase2?.querySelectorAll('[data-word]');
const mWords3 = mPhrase3?.querySelectorAll('[data-word]');
const mCta = mPhrase3?.querySelector('[data-cta]');
const mExitWords = mExitText?.querySelectorAll('[data-word]');

// Initial states — set all 3 images, show only #1
const heroInitCircle = isMobile ? 'circle(5% at 50% 50%)' : 'circle(3% at 50% 50%)';
const heroIntroLanded = isMobile ? 'circle(22% at 50% 50%)' : 'circle(15% at 50% 50%)';
const heroScrollDistance = isMobile ? 2800 : 4000;
const heroWordY = isMobile ? 40 : 60;

gsap.set(mMask, { clipPath: heroInitCircle });
// Image 1 — active from the start, starts blurry
gsap.set(mImage1, { scale: 1.3, filter: 'brightness(0.15) blur(16px)', opacity: 1 });
// Image 2 & 3 — hidden, start blurry
gsap.set(mImage2, { scale: 1.1, filter: 'brightness(0.45) blur(16px)', opacity: 0 });
gsap.set(mImage3, { scale: 1.05, filter: 'brightness(0.35) blur(16px)', opacity: 0 });
gsap.set(mOverlay, { opacity: 1 });
if (mWords1) gsap.set(mWords1, { y: heroWordY, opacity: 0, rotateX: isMobile ? -8 : -15 });
if (mWords2) gsap.set(mWords2, { y: heroWordY, opacity: 0, rotateX: isMobile ? -8 : -15 });
if (mWords3) gsap.set(mWords3, { y: heroWordY, opacity: 0, rotateX: isMobile ? -8 : -15 });
if (mCta) gsap.set(mCta, { y: 30, opacity: 0 });
if (mExitWords) gsap.set(mExitWords, { y: 30, opacity: 0 });
// DrawSVG Initial State (hidden)
if (mUl1) gsap.set(mUl1, { drawSVG: "0%" });
if (mUl2) gsap.set(mUl2, { drawSVG: "0%" });
if (mUl3) gsap.set(mUl3, { drawSVG: "0%" });

// ── AUTO-PLAY INTRO — Cinematic twixtor speed-ramp on page load ──
// Runs BEFORE any scroll. Circle expands + Phrase 1 appears with ease ramp.
const introTl = gsap.timeline({
  delay: 0.3,
  onComplete: () => {
    // After intro lands, enable the scroll-driven timeline
    ScrollTrigger.refresh();
  }
});

// Circle mask: tiny → Phase 1 size with slow-to-fast-to-smooth ramp
introTl.to(mMask, {
  clipPath: heroIntroLanded,
  duration: 2.0,
  ease: 'power4.out',   // fast burst → smooth deceleration = twixtor feel
}, 0);

// Image 1 Ken Burns: zoom + brighten + unblur with the same ramp
introTl.to(mImage1, {
  scale: 1.08,
  filter: 'brightness(0.45) blur(0px)',
  duration: 2.2,
  ease: 'power4.out',
}, 0);

// Phrase 1 words reveal — staggered pop-up after circle opens enough
if (mWords1) {
  introTl.to(mWords1, {
    y: 0,
    opacity: 1,
    rotateX: 0,
    stagger: 0.12,
    duration: 0.9,
    ease: 'power3.out',
  }, 1.1);  // starts midway through circle expansion
}

// Underline 1 draws in after text lands
if (mUl1) {
  introTl.to(mUl1, { drawSVG: "100%", duration: 0.7, ease: 'power2.inOut' }, 1.8);
}

// ── SCROLL-DRIVEN TIMELINE — picks up from Phrase 1 exit ──
const heroTl = gsap.timeline({
  scrollTrigger: {
    trigger: '#manifesto-trigger',
    start: 'top top',
    end: `+=${heroScrollDistance}`,
    scrub: isMobile ? 0.4 : 0.6,
    pin: true,
    anticipatePin: 1,
    refreshPriority: 10,
  }
});

// ── PHASE 1 (scroll): Exit Phrase 1, begin expanding (0 → 1.3)
if (mWords1) heroTl.to(mWords1, { y: -60, opacity: 0, stagger: 0.04, duration: 0.4, ease: 'power2.in' }, 0);
if (mUl1) heroTl.to(mUl1, { drawSVG: "0%", duration: 0.3, ease: 'power2.in' }, 0);

// ── PHASE 2: Expand + Cross-Fade to Image 2 (0.4 → 2)
heroTl.to(mMask, { clipPath: isMobile ? 'circle(50% at 50% 50%)' : 'circle(35% at 50% 50%)', duration: 0.8, ease: 'power2.inOut' }, 0.3);
// Fade Image 2 in over Image 1 (cross-dissolve)
heroTl.to(mImage2, { opacity: 1, duration: 0.7, ease: 'power2.inOut' }, 0.25);
heroTl.to(mImage1, { scale: 1.15, filter: 'brightness(0.2) blur(12px)', duration: 0.7, ease: 'power2.in' }, 0.25);
heroTl.to(mImage2, { scale: 1.04, filter: 'brightness(0.55) blur(0px)', duration: 1.2, ease: 'power2.out' }, 0.3);
if (mWords2) heroTl.to(mWords2, { y: 0, opacity: 1, rotateX: 0, stagger: 0.08, duration: 0.5, ease: 'power3.out' }, 0.6);
if (mUl2) {
  heroTl.to(mUl2, { drawSVG: "100%", duration: 0.5, ease: 'power2.inOut' }, 0.9);
}

// ── PHASE 3: Full Reveal + Cross-Fade to Image 3 (2 → 3.5)
if (mWords2) heroTl.to(mWords2, { y: -60, opacity: 0, stagger: 0.04, duration: 0.4, ease: 'power2.in' }, 1.7);
if (mUl2) heroTl.to(mUl2, { drawSVG: "0%", duration: 0.3, ease: 'power2.in' }, 1.7);
heroTl.to(mMask, { clipPath: 'circle(100% at 50% 50%)', duration: 1, ease: 'power2.inOut' }, 1.8);
// Fade Image 3 in over Image 2 (cross-dissolve) — warmest, most intimate shot
heroTl.to(mImage3, { opacity: 1, duration: 0.8, ease: 'power2.inOut' }, 1.8);
heroTl.to(mImage2, { scale: 1.12, filter: 'brightness(0.25) blur(12px)', duration: 0.8, ease: 'power2.in' }, 1.8);
heroTl.to(mImage3, { scale: 1.0, filter: 'brightness(0.4) blur(0px)', duration: 1.0, ease: 'power2.out' }, 1.8);
heroTl.to(mOverlay, { opacity: 0.3, duration: 0.8 }, 1.9);
if (mWords3) heroTl.to(mWords3, { y: 0, opacity: 1, rotateX: 0, stagger: 0.1, duration: 0.6, ease: 'power3.out' }, 2.1);
if (mUl3) {
  heroTl.to(mUl3, { drawSVG: "100%", duration: 0.6, ease: 'power2.inOut' }, 2.4);
}
if (mCta) heroTl.to(mCta, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 2.5);
heroTl.to({}, { duration: 0.4 }); // Hold

// ── PHASE 4: Exit — Reverse Circle Close (3.5 → 5)
if (mCta) heroTl.to(mCta, { y: -30, opacity: 0, duration: 0.3, ease: 'power2.in' }, 3.1);
if (mWords3) heroTl.to(mWords3, { y: -40, opacity: 0, stagger: 0.03, duration: 0.4, ease: 'power2.in' }, 3.2);
if (mUl3) heroTl.to(mUl3, { drawSVG: "0%", duration: 0.4, ease: 'power2.in' }, 3.2);
if (mExitWords) heroTl.to(mExitWords, { y: 0, opacity: 1, stagger: 0.1, duration: 0.5, ease: 'power3.out' }, 3.4);
heroTl.to({}, { duration: 0.4 }); // Hold on exit text
if (mExitWords) heroTl.to(mExitWords, { y: -30, opacity: 0, stagger: 0.05, duration: 0.4, ease: 'power2.in' }, 3.9);
heroTl.to(mMask, { clipPath: isMobile ? 'circle(50% at 50% 50%)' : 'circle(35% at 50% 50%)', duration: 0.6, ease: 'power2.inOut' }, 4.1);
heroTl.to(mMask, { clipPath: 'circle(0% at 50% 50%)', duration: 0.8, ease: 'power3.inOut' }, 4.5);
heroTl.to(mImage3, { scale: 1.18, filter: 'brightness(0.15) blur(16px)', duration: 1.2, ease: 'power2.inOut' }, 4.1);
heroTl.to(mOverlay, { opacity: 0.6, duration: 1, ease: 'power2.inOut' }, 4.3);
heroTl.to({}, { duration: 0.4 }); // Final hold

// ============================================
// TRUST BAR
// ============================================
gsap.from('.trust-bar__item', {
  opacity: 0,
  y: 20,
  stagger: 0.1,
  scrollTrigger: {
    trigger: '#trust-bar',
    start: 'top 90%',
    end: 'top 60%',
    scrub: 1,
  }
});

// ============================================
// CATEGORIES — Smooth Horizontal Gallery
// ============================================
const track = document.getElementById('categories-track');
const tiles = gsap.utils.toArray('.category-tile');

if (track && tiles.length) {
  // Staggered entrance: tiles fade up as section enters viewport
  gsap.from(tiles, {
    y: 60,
    opacity: 0,
    scale: 0.95,
    stagger: 0.08,
    duration: 1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#categories',
      start: 'top 80%',
      toggleActions: 'play none none none',
      invalidateOnRefresh: true,
    }
  });

  // Horizontal scroll — faster on mobile (less scroll distance needed)
  const getDistance = () => track.scrollWidth - window.innerWidth + (isMobile ? 40 : 80);
  const scrollMultiplier = isMobile ? 1.0 : 1.5;

  gsap.to(track, {
    x: () => -getDistance(),
    ease: 'none',
    scrollTrigger: {
      trigger: '#categories',
      start: 'top top',
      end: () => `+=${getDistance() * scrollMultiplier}`,
      scrub: isMobile ? 0.5 : 0.8,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      refreshPriority: -10,
    }
  });
}

// Categories header reveal
gsap.from('.categories__header .section-tag, .categories__title, .categories__subtitle', {
  opacity: 0,
  y: 40,
  stagger: 0.1,
  duration: 1,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#categories',
    start: 'top 85%',
    toggleActions: 'play none none none',
  }
});

// ============================================
// WARM CREAMY THEME SCRUB
// ============================================
gsap.to('html', {
  '--bg-primary': '#efeae2',
  '--bg-secondary': '#e6e0d6',
  '--bg-card': '#f7f4ee',
  '--text': '#36312e',
  '--text-muted': '#8f8883',
  '--border': 'rgba(54, 49, 46, 0.08)',
  '--border-strong': 'rgba(196, 146, 155, 0.25)',
  scrollTrigger: {
    trigger: '#new-arrivals',
    start: 'top 80%',
    end: 'top 20%',
    scrub: 1,
  }
});

// ============================================
// NEW ARRIVALS
// ============================================
gsap.from('#new-arrivals .section-tag, #new-arrivals .section-title, #new-arrivals .product-section__view-all', {
  opacity: 0,
  y: 24,
  stagger: 0.12,
  duration: 0.9,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#new-arrivals',
    start: 'top 82%',
    toggleActions: 'play none none none',
  }
});

gsap.fromTo('#new-arrivals-grid .shop-card',
  { opacity: 0, y: 50, scale: 0.97 },
  {
    opacity: 1, y: 0, scale: 1,
    stagger: 0.1,
    duration: 0.9,
    ease: 'power3.out',
    immediateRender: false,
    scrollTrigger: {
      trigger: '#new-arrivals-grid',
      start: 'top 100%',
      toggleActions: 'play none none none',
    }
  }
);

// ============================================
// URGENCY COUNTDOWN TIMER
// ============================================
function startCountdown() {
  const hEl = document.getElementById('countdown-hours');
  const mEl = document.getElementById('countdown-mins');
  const sEl = document.getElementById('countdown-secs');
  if (!hEl || !mEl || !sEl) return;

  // Sale ends at midnight tonight (resets daily for perpetual urgency)
  function update() {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const diff = endOfDay - now;

    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    hEl.textContent = String(h).padStart(2, '0');
    mEl.textContent = String(m).padStart(2, '0');
    sEl.textContent = String(s).padStart(2, '0');
  }
  update();
  setInterval(update, 1000);
}
startCountdown();

// Urgency strip scroll animation
gsap.from('.urgency-strip__inner', {
  opacity: 0,
  y: 30,
  scale: 0.98,
  duration: 0.8,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#urgency-strip',
    start: 'top 88%',
    toggleActions: 'play none none none',
  }
});

// ============================================
// PROMO BANNER
// ============================================
gsap.from('.promo-banner__text', {
  opacity: 0,
  x: -40,
  duration: 1,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#promo-banner',
    start: 'top 82%',
    toggleActions: 'play none none none',
  }
});

gsap.from('.promo-banner__image', {
  opacity: 0,
  x: 40,
  scale: 0.94,
  duration: 1.1,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#promo-banner',
    start: 'top 82%',
    toggleActions: 'play none none none',
  }
});

// ============================================
// BESTSELLERS
// ============================================
gsap.from('#bestsellers .section-tag, #bestsellers .section-title, #bestsellers .product-section__view-all', {
  opacity: 0,
  y: 24,
  stagger: 0.12,
  duration: 0.9,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#bestsellers',
    start: 'top 82%',
    toggleActions: 'play none none none',
  }
});

gsap.fromTo('#bestsellers-grid .shop-card',
  { opacity: 0, y: 50, scale: 0.97 },
  {
    opacity: 1, y: 0, scale: 1,
    stagger: 0.1,
    duration: 0.9,
    ease: 'power3.out',
    immediateRender: false,
    scrollTrigger: {
      trigger: '#bestsellers-grid',
      start: 'top 100%',
      toggleActions: 'play none none none',
    }
  }
);

// ============================================
// LAST CHANCE PROMO
// ============================================
gsap.from('.last-chance__image', {
  opacity: 0,
  x: -40,
  duration: 1,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#last-chance',
    start: 'top 80%',
    toggleActions: 'play none none none',
  }
});

gsap.from('.last-chance__eyebrow, .last-chance__title, .last-chance__desc', {
  opacity: 0,
  y: 30,
  stagger: 0.1,
  duration: 0.8,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#last-chance',
    start: 'top 78%',
    toggleActions: 'play none none none',
  }
});

gsap.from('.last-chance__perk', {
  opacity: 0,
  x: 20,
  stagger: 0.08,
  duration: 0.6,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '.last-chance__perks',
    start: 'top 90%',
    toggleActions: 'play none none none',
  }
});


// ============================================
// BRAND SECTION
// ============================================
const brandsRow1 = ['Brandeek', 'Binova', 'Masca', 'Bellagio', 'Opera', 'Sipario', 'Volare', 'Magistra'];
const brandsRow2 = ['Erika', 'Bella', 'Licia', 'Ylenia', 'Aqua', 'Cover', 'Frame', 'Lab'];

const renderBrands = (brands, variant) => {
  const repeated = [...brands, ...brands, ...brands];
  return repeated.map((brand) => `<span class="brand-item ${variant}">${brand}</span>`).join('');
};

const track1 = document.getElementById('track-1');
const track2 = document.getElementById('track-2');

if (track1 && track2) {
  track1.innerHTML = renderBrands(brandsRow1, 'primary');
  track2.innerHTML = renderBrands(brandsRow2, 'secondary');

  // 1. Header Blur Fade-In Animation
  const headerElements = ['#brand-eyebrow', '#brand-title', '#brand-subtitle'];

  headerElements.forEach((selector, i) => {
    gsap.set(selector, {
      opacity: 0,
      filter: 'blur(16px)',
      y: 30,
      scale: 1.05,
    });

    gsap.to(selector, {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      scale: 1,
      ease: 'power3.out',
      force3D: true,
      scrollTrigger: {
        trigger: '#brand-section',
        start: 'top 90%',
        end: 'top 40%',
        scrub: 0.8,
      }
    });
  });

  // 2. Scroll-Scrubbed Horizontal Parallax
  gsap.fromTo('#parallax-row-1',
    { xPercent: -3 },
    {
      xPercent: 3,
      ease: 'none',
      force3D: true,
      scrollTrigger: {
        trigger: '#brand-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 2,
      }
    }
  );

  gsap.fromTo('#parallax-row-2',
    { xPercent: 3 },
    {
      xPercent: -3,
      ease: 'none',
      force3D: true,
      scrollTrigger: {
        trigger: '#brand-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 2,
      }
    }
  );

  // 3. Infinite Marquee with Scroll Velocity Acceleration
  const tl1 = gsap.to(track1, {
    xPercent: -33.333,
    ease: 'none',
    duration: 50,
    repeat: -1,
  });

  const tl2 = gsap.fromTo(track2,
    { xPercent: -33.333 },
    {
      xPercent: 0,
      ease: 'none',
      duration: 55,
      repeat: -1,
    }
  );

  let velocityTween1 = null;
  let velocityTween2 = null;

  ScrollTrigger.create({
    trigger: document.documentElement,
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const velocity = self.getVelocity(); // positive = scroll down, negative = scroll up
      const normalised = velocity / 500;
      // Scroll down: speed up (max 3x), Scroll up: slow down (min 0.2x)
      const speedMultiplier = Math.max(0.2, Math.min(1 + normalised, 3));

      if (velocityTween1) velocityTween1.kill();
      if (velocityTween2) velocityTween2.kill();

      velocityTween1 = gsap.to(tl1, {
        timeScale: speedMultiplier,
        duration: 0.3,
        overwrite: true,
        onComplete: () => {
          gsap.to(tl1, { timeScale: 1, duration: 1.2, ease: 'power2.out' });
        }
      });

      velocityTween2 = gsap.to(tl2, {
        timeScale: speedMultiplier,
        duration: 0.3,
        overwrite: true,
        onComplete: () => {
          gsap.to(tl2, { timeScale: 1, duration: 1.2, ease: 'power2.out' });
        }
      });
    }
  });
}

// ============================================
// BRAND STRIP
// ============================================
gsap.from('.brand-strip__pillar', {
  opacity: 0,
  y: 40,
  stagger: 0.1,
  scrollTrigger: {
    trigger: '#about',
    start: 'top 80%',
    end: 'top 40%',
    scrub: 1,
  }
});

// ============================================
// REVIEWS
// ============================================
gsap.from('#reviews .section-tag, #reviews .section-title', {
  opacity: 0,
  y: 30,
  stagger: 0.1,
  scrollTrigger: {
    trigger: '#reviews',
    start: 'top 80%',
    toggleActions: 'play none none reverse'
  }
});

// Aggregate rating
gsap.from('.reviews__stats', {
  opacity: 0,
  y: 20,
  scale: 0.95,
  duration: 0.8,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#reviews',
    start: 'top 75%',
    toggleActions: 'play none none reverse'
  }
});

// Featured editorial quote
gsap.from('.reviews__featured-quote', {
  opacity: 0,
  y: 40,
  scale: 0.97,
  duration: 1,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#reviews-featured',
    start: 'top 82%',
    toggleActions: 'play none none reverse'
  }
});

// Review cards staggered reveal
gsap.from('.review-card', {
  opacity: 0,
  y: 50,
  stagger: 0.12,
  duration: 0.9,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#reviews-grid',
    start: 'top 85%',
    toggleActions: 'play none none reverse'
  }
});


// ============================================
// STORE LOCATION
// ============================================
gsap.from('.store-location__header .section-tag, .store-location__header .section-title, .store-location__subtitle', {
  opacity: 0,
  y: 30,
  stagger: 0.1,
  duration: 0.8,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#location',
    start: 'top 80%',
    toggleActions: 'play none none reverse'
  }
});

gsap.from('.store-location__detail', {
  opacity: 0,
  x: -20,
  stagger: 0.1,
  duration: 0.7,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#location-info',
    start: 'top 80%',
    toggleActions: 'play none none reverse'
  }
});

gsap.from('.store-location__actions', {
  opacity: 0,
  y: 20,
  duration: 0.6,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#location-info',
    start: 'top 70%',
    toggleActions: 'play none none reverse'
  }
});

gsap.from('#location-map', {
  opacity: 0,
  scale: 0.96,
  duration: 1.1,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#location',
    start: 'top 70%',
    toggleActions: 'play none none reverse'
  }
});


// ============================================
// NEWSLETTER
// ============================================
gsap.from('#newsletter-content', {
  opacity: 0,
  y: 50,
  scrollTrigger: {
    trigger: '#newsletter',
    start: 'top 80%',
    end: 'top 45%',
    scrub: 1,
  }
});

// Newsletter form handling
const newsletterForm = document.getElementById('newsletter-form');
if (newsletterForm) newsletterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('newsletter-email');
  if (email.value) {
    const btn = newsletterForm.querySelector('.newsletter__submit-btn');
    btn.innerHTML = '✓';
    gsap.fromTo(btn, { scale: 0.8 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
    email.value = '';
    email.placeholder = 'Thank you! ✨';
    setTimeout(() => {
      btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
      email.placeholder = 'Enter your email';
    }, 3000);
  }
});

// ============================================
// FOOTER
// ============================================
const clockEl = document.getElementById('footer-clock');
if (clockEl) {
  const updateTime = () => {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };
  updateTime();
  setInterval(updateTime, 1000);
}

// Staggered blur-fade reveal
gsap.fromTo('.footer-reveal',
  { y: 50, opacity: 0, filter: 'blur(8px)' },
  {
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    duration: 1,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#footer',
      start: 'top 85%',
      toggleActions: 'play none none reverse',
    }
  }
);

// Giant logo subtle parallax
gsap.fromTo('.new-footer__giant-logo h2',
  { yPercent: 20 },
  {
    yPercent: -10,
    ease: 'none',
    scrollTrigger: {
      trigger: '#footer',
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: 1.5,
    }
  }
);

// Divider line animation
gsap.fromTo('.new-footer__divider span',
  { scaleX: 0 },
  {
    scaleX: 1,
    duration: 1.2,
    ease: 'power2.inOut',
    scrollTrigger: {
      trigger: '.new-footer__divider',
      start: 'top 85%',
      toggleActions: 'play none none reverse',
    }
  }
);

// Scroll to top button
const scrollTopBtn = document.getElementById('scroll-top-btn');
if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    lenis.scrollTo(0, { duration: 2.5 });
  });
}

// ============================================
// MOBILE: Touch-friendly product cards
// ============================================
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  // On touch devices, always show the "Add to Bag" button
  const style = document.createElement('style');
  style.textContent = `
    .shop-card__actions {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
    .shop-card__quick-add {
      padding: 10px;
      font-size: 0.7rem;
    }
    /* Make category tile CTAs visible on touch */
    .category-tile__cta {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);
}

// ============================================
// REFRESH
// ============================================
window.addEventListener('load', () => {
  ScrollTrigger.refresh();
  // Secondary refresh after background images settle
  setTimeout(() => ScrollTrigger.refresh(), 500);
});
