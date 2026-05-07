/* ============================================
   HERABELLA — Checkout Page JS (Morocco COD)
   ============================================ */

import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { getCart, getCartTotal, getCartCount, initCartDrawer, addToCart } from './cart.js';
import { getProductById, products } from './data.js';
import { supabase } from './supabase.js';
import { escapeHTML } from './security.js';
import './analytics.js';

gsap.registerPlugin(ScrollTrigger);

// --- Lenis smooth scroll ---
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
  menuBtn.classList.toggle('is-open', menuOpen);
  if (menuOpen) lenis.stop(); else lenis.start();
});

// ============================================
//  STATE
// ============================================
let currentStep = 1;
const SHIPPING_CASABLANCA = 30;
const SHIPPING_OTHER = 50;
const FREE_SHIPPING_THRESHOLD = 550;
let shippingCost = SHIPPING_OTHER; // default until city is selected
let selectedCity = ''; // track selected city for recalculation

// ============================================
//  ELEMENTS
// ============================================
const checkoutEl = document.getElementById('checkout');
const stepperEl = document.getElementById('checkout-stepper');
const panels = document.querySelectorAll('.checkout__panel');
const summaryEl = document.getElementById('checkout-summary');
const emptyEl = document.getElementById('checkout-empty');
const successEl = document.getElementById('checkout-success');

// ============================================
//  INIT — Check for empty cart
// ============================================
function init() {
  const cart = getCart();

  if (cart.length === 0) {
    document.querySelector('.checkout__form-col').querySelectorAll('.checkout__panel, .checkout__stepper').forEach(el => {
      el.style.display = 'none';
    });
    summaryEl.style.display = 'none';
    emptyEl.style.display = 'flex';
    gsap.from(emptyEl, { opacity: 0, y: 30, duration: 0.6, ease: 'power3.out', delay: 0.2 });
    return;
  }

  renderSummary();
  renderUpsell();
  setupFormListeners();
  animateEntrance();
}

// ============================================
//  CHECKOUT UPSELL
// ============================================
function renderUpsell() {
  const cart = getCart();
  const upsellContainer = document.getElementById('checkout-upsell');
  if (!upsellContainer) return;

  // Find a product not in the cart
  const availableUpsells = products.filter(p => !cart.some(item => item.id === p.id) && p.price > 0 && p.badge !== 'Épuisé');
  
  if (availableUpsells.length === 0) {
    upsellContainer.style.display = 'none';
    return;
  }

  // Pick a random upsell (or just the first one)
  const upsell = availableUpsells[Math.floor(Math.random() * availableUpsells.length)];

  upsellContainer.innerHTML = `
    <div class="checkout__upsell-header">
      <h4>Complétez votre commande</h4>
    </div>
    <div class="checkout__upsell-item">
      <img src="${upsell.images[0]}" alt="${upsell.name}" class="checkout__upsell-img" />
      <div class="checkout__upsell-info">
        <span class="checkout__upsell-name">${upsell.name}</span>
        <span class="checkout__upsell-price">${upsell.price} MAD</span>
      </div>
      <button class="checkout__upsell-add-btn" data-id="${upsell.id}" data-size="${upsell.sizes[Math.floor(upsell.sizes.length/2)]}">Ajouter</button>
    </div>
  `;
  upsellContainer.style.display = 'block';

  // Attach event listener
  const addBtn = upsellContainer.querySelector('.checkout__upsell-add-btn');
  addBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const id = addBtn.dataset.id;
    const size = addBtn.dataset.size;
    
    // Add to cart
    addToCart(id, size, 1);
    
    // Button animation
    addBtn.textContent = 'Ajouté ✓';
    gsap.fromTo(addBtn, { scale: 0.9 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
    
    // Update summary and render a new upsell
    setTimeout(() => {
      renderSummary();
      renderUpsell();
      // Update shipping price badge in case free shipping threshold was reached
      const priceDisplay = document.getElementById('shipping-price-display');
      if (priceDisplay) priceDisplay.textContent = shippingCost === 0 ? 'Gratuit' : `${shippingCost} MAD`;
      gsap.from(upsellContainer, { opacity: 0, y: 10, duration: 0.4 });
    }, 800);
  });
}

// ============================================
//  ORDER SUMMARY RENDERING
// ============================================
function renderSummary() {
  const cart = getCart();
  const itemsContainer = document.getElementById('summary-items');

  itemsContainer.innerHTML = cart.map(item => {
    const product = getProductById(item.id);
    if (!product) return '';
    return `
      <div class="checkout__summary-item">
        <div class="checkout__summary-item-img">
          <img src="${product.images?.[0] || product.image}" alt="${product.name}" />
          <span class="checkout__summary-item-qty">${item.quantity}</span>
        </div>
        <div class="checkout__summary-item-info">
          <span class="checkout__summary-item-name">${product.name}</span>
          <span class="checkout__summary-item-meta">${product.color} · Taille ${item.size}</span>
        </div>
        <span class="checkout__summary-item-price">${product.price * item.quantity} MAD</span>
      </div>
    `;
  }).join('');

  updateTotals();
}

function updateTotals() {
  const subtotal = getCartTotal();
  // Free shipping if subtotal >= threshold
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    shippingCost = 0;
  } else {
    shippingCost = selectedCity === 'Casablanca' ? SHIPPING_CASABLANCA : SHIPPING_OTHER;
  }
  const shipping = shippingCost;
  const total = subtotal + shipping;

  const subtotalEl = document.getElementById('summary-subtotal');
  const shippingEl = document.getElementById('summary-shipping');
  const totalEl = document.getElementById('summary-total');

  gsap.to([subtotalEl, shippingEl, totalEl], {
    opacity: 0, y: -4, duration: 0.15, ease: 'power2.in',
    onComplete: () => {
      subtotalEl.textContent = `${subtotal} MAD`;
      shippingEl.textContent = shipping === 0 ? 'Gratuit' : `${shipping} MAD`;
      totalEl.textContent = `${total} MAD`;
      gsap.to([subtotalEl, shippingEl, totalEl], {
        opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', stagger: 0.04
      });
    }
  });
}

// ============================================
//  STEP NAVIGATION (2 steps only)
// ============================================
function goToStep(step) {
  if (step < 1 || step > 2) return;

  const prevStep = currentStep;
  const direction = step > prevStep ? 1 : -1;
  currentStep = step;

  // Update stepper UI
  stepperEl.querySelectorAll('.checkout__step-item').forEach(el => {
    const s = parseInt(el.dataset.step);
    el.classList.remove('active', 'completed');
    if (s < currentStep) el.classList.add('completed');
    if (s === currentStep) el.classList.add('active');
  });

  // Animate line fills
  stepperEl.querySelectorAll('.checkout__step-line-fill').forEach((fill, i) => {
    const targetWidth = (i + 1) < currentStep ? '100%' : '0%';
    gsap.to(fill, { width: targetWidth, duration: 0.5, ease: 'power3.inOut' });
  });

  // Animate panels
  const outPanel = document.querySelector(`.checkout__panel[data-step="${prevStep}"]`);
  const inPanel = document.querySelector(`.checkout__panel[data-step="${step}"]`);

  gsap.to(outPanel, {
    opacity: 0, x: -40 * direction, duration: 0.3, ease: 'power2.in',
    onComplete: () => {
      outPanel.classList.remove('active');
      outPanel.style.display = 'none';

      inPanel.style.display = 'block';
      inPanel.classList.add('active');

      gsap.fromTo(inPanel,
        { opacity: 0, x: 40 * direction },
        { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }
      );

      const fields = inPanel.querySelectorAll('.checkout__field, .checkout__radio-card, .checkout__review-card, .checkout__sub-heading, .checkout__shipping-methods');
      gsap.fromTo(fields,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, stagger: 0.04, duration: 0.35, ease: 'power2.out', delay: 0.15 }
      );
    }
  });

  // Populate review step
  if (step === 2) {
    populateReview();
  }

  lenis.scrollTo(0, { immediate: true });
}

// ============================================
//  FORM VALIDATION
// ============================================
function validateStep() {
  const form = document.getElementById('form-shipping');
  const inputs = form.querySelectorAll('input[required], select[required]');
  let valid = true;

  inputs.forEach(input => {
    input.classList.remove('checkout__input-error');
    if (!input.value.trim()) {
      valid = false;
      input.classList.add('checkout__input-error');
      gsap.fromTo(input, { x: -4 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
    }
  });

  // Phone validation (Moroccan format)
  const phone = document.getElementById('ship-phone');
  const phoneVal = phone.value.replace(/\s/g, '');
  if (phoneVal && !/^(0[567]\d{8}|\+212[567]\d{8})$/.test(phoneVal)) {
    valid = false;
    phone.classList.add('checkout__input-error');
  }

  // "Autre" city — check if other city is filled
  const citySelect = document.getElementById('ship-city');
  if (citySelect.value === 'Autre') {
    const otherCity = document.getElementById('ship-other-city');
    if (!otherCity.value.trim()) {
      valid = false;
      otherCity.classList.add('checkout__input-error');
      gsap.fromTo(otherCity, { x: -4 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
    }
  }

  return valid;
}

// ============================================
//  SETUP FORM EVENT LISTENERS
// ============================================
function setupFormListeners() {
  // Step 1 → Step 2
  document.getElementById('form-shipping').addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateStep()) goToStep(2);
  });

  // Back button
  document.getElementById('review-back').addEventListener('click', () => goToStep(1));

  // Edit buttons in review
  document.querySelectorAll('.checkout__review-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      goToStep(1);
    });
  });

  // City change → update shipping cost
  const citySelect = document.getElementById('ship-city');
  const otherField = document.getElementById('field-other-city');
  citySelect.addEventListener('change', () => {
    if (citySelect.value === 'Autre') {
      otherField.style.display = 'flex';
    } else {
      otherField.style.display = 'none';
    }
    selectedCity = citySelect.value === 'Casablanca' ? 'Casablanca' : 'other';
    updateTotals();
    // Update visible shipping price badge
    const priceDisplay = document.getElementById('shipping-price-display');
    if (priceDisplay) priceDisplay.textContent = shippingCost === 0 ? 'Gratuit' : `${shippingCost} MAD`;
  });

  // Promo code
  document.getElementById('promo-apply').addEventListener('click', () => {
    const input = document.getElementById('promo-code');
    const btn = document.getElementById('promo-apply');
    if (!input.value.trim()) return;

    btn.textContent = 'Appliqué ✓';
    btn.classList.add('checkout__promo-btn--applied');
    gsap.fromTo(btn, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });

    setTimeout(() => {
      btn.textContent = 'Appliquer';
      btn.classList.remove('checkout__promo-btn--applied');
    }, 2000);
  });

  // Place order
  document.getElementById('place-order-btn').addEventListener('click', () => {
    placeOrder();
  });

  // Input focus animations
  document.querySelectorAll('.checkout__field input, .checkout__field select').forEach(input => {
    input.addEventListener('focus', () => {
      input.closest('.checkout__field').classList.add('focused');
    });
    input.addEventListener('blur', () => {
      input.closest('.checkout__field').classList.remove('focused');
    });
  });
}

// ============================================
//  POPULATE REVIEW
// ============================================
function populateReview() {
  const first = document.getElementById('ship-first').value;
  const last = document.getElementById('ship-last').value;
  const phone = document.getElementById('ship-phone').value;
  const address = document.getElementById('ship-address').value;
  const citySelect = document.getElementById('ship-city');
  const city = citySelect.value === 'Autre'
    ? document.getElementById('ship-other-city').value
    : citySelect.value;

  const shippingMethod = city === 'Casablanca' ? 'Livraison Casablanca (30 MAD)' : `Livraison Hors Casablanca (50 MAD)`;

  document.getElementById('review-shipping').innerHTML = `
    <p><strong>${escapeHTML(first)} ${escapeHTML(last)}</strong></p>
    <p>${escapeHTML(address)}</p>
    <p>${escapeHTML(city)}, Maroc</p>
    <p class="checkout__review-highlight">${escapeHTML(phone)}</p>
    <p class="checkout__review-method">${escapeHTML(shippingMethod)}</p>
  `;

  // Items review
  const cart = getCart();
  const reviewItems = document.getElementById('review-items');
  document.getElementById('review-item-count').textContent = `${getCartCount()} articles`;

  reviewItems.innerHTML = cart.map(item => {
    const product = getProductById(item.id);
    if (!product) return '';
    return `
      <div class="checkout__review-item">
        <img src="${escapeHTML(product.images?.[0] || product.image)}" alt="${escapeHTML(product.name)}" />
        <div>
          <span class="checkout__review-item-name">${escapeHTML(product.name)}</span>
          <span class="checkout__review-item-meta">${escapeHTML(product.color)} · Taille ${escapeHTML(item.size)} · Qté ${Number(item.quantity)}</span>
        </div>
        <span class="checkout__review-item-price">${Number(product.price) * Number(item.quantity)} MAD</span>
      </div>
    `;
  }).join('');
}

// ============================================
//  CONFETTI ANIMATION
// ============================================
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  const colors = ['#c4929b', '#d4a373', '#7dab8e', '#e0c4c8', '#a8d5ba', '#f0e0d6'];
  const particles = [];

  for (let i = 0; i < 80; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      w: Math.random() * 8 + 4,
      h: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 2 + 1.5,
      drift: (Math.random() - 0.5) * 1.5,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 6,
      opacity: Math.random() * 0.6 + 0.4,
    });
  }

  let frame = 0;
  const maxFrames = 200;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.opacity * (1 - frame / maxFrames);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();

      p.y += p.speed;
      p.x += p.drift;
      p.rotation += p.rotSpeed;
    });

    frame++;
    if (frame < maxFrames) requestAnimationFrame(draw);
  }

  draw();
}

// ============================================
//  PLACE ORDER — Save to Supabase
// ============================================
async function placeOrder() {
  const btn = document.getElementById('place-order-btn');
  btn.disabled = true;
  btn.innerHTML = `
    <span class="checkout__spinner"></span>
    Traitement...
  `;

  // Gather order data
  const first = document.getElementById('ship-first').value;
  const last = document.getElementById('ship-last').value;
  const phone = document.getElementById('ship-phone').value;
  const address = document.getElementById('ship-address').value;
  const citySelect = document.getElementById('ship-city');
  const city = citySelect.value === 'Autre'
    ? document.getElementById('ship-other-city').value
    : citySelect.value;

  const cart = getCart();
  const subtotal = getCartTotal();
  const total = subtotal + shippingCost;
  const orderId = 'HB-' + Math.random().toString(36).substring(2, 8).toUpperCase();

  const items = cart.map(item => {
    const product = getProductById(item.id);
    return {
      product_id: item.id,
      name: product?.name || 'Unknown',
      color: product?.color || '',
      size: item.size,
      quantity: item.quantity,
      price: product?.price || 0,
      image: product?.images?.[0] || product?.image || '',
    };
  });

  // Save to Supabase
  const { data: orderData, error: orderError } = await supabase.from('orders').insert({
    order_id: orderId,
    first_name: first,
    last_name: last,
    phone: phone,
    address: address,
    city: city,
    shipping_method: city === 'Casablanca' ? 'casablanca' : 'hors-casablanca',
    payment_method: 'cod',
    items: items,
    subtotal: subtotal,
    shipping_cost: shippingCost,
    total: total,
    status: 'pending',
  });

  if (orderError) {
    console.error('Order save error:', orderError.message, orderError);
    btn.disabled = false;
    btn.innerHTML = 'Confirmer la commande';
    return;
  }

  console.log('Order saved successfully:', orderId);

  // --- Facebook Pixel: Purchase Event ---
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Purchase', {
      value: total,
      currency: 'MAD',
      contents: items.map(item => ({
        id: item.product_id,
        quantity: item.quantity,
      })),
      content_type: 'product',
      order_id: orderId,
    });
  }
    
  // Show success immediately (no delay)
  const stepper = document.getElementById('checkout-stepper');

  gsap.to([...panels, stepper], {
    opacity: 0, y: -20, duration: 0.3, ease: 'power2.in',
    onComplete: () => {
      panels.forEach(p => p.style.display = 'none');
      stepper.style.display = 'none';
      summaryEl.style.display = 'none';

      // Populate success data
      document.getElementById('success-phone').textContent = phone;
      document.getElementById('success-order-id').textContent = '#' + orderId;

      // Estimated delivery date
      const isExpress = false;
      const deliveryDays = isExpress ? 2 : 5;
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + deliveryDays);
      const options = { weekday: 'long', day: 'numeric', month: 'long' };
      const deliveryEl = document.getElementById('success-delivery');
      if (deliveryEl) {
        deliveryEl.textContent = deliveryDate.toLocaleDateString('fr-FR', options);
      }

      successEl.style.display = 'flex';
      launchConfetti();

      const badge = successEl.querySelector('.checkout__success-badge');
      gsap.fromTo(badge,
        { scale: 0, rotation: -180 },
        { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.5)', delay: 0.1 }
      );

      const elements = successEl.querySelectorAll(
        '.checkout__success-tag, .checkout__success-title, .checkout__success-desc, .checkout__success-cards, .checkout__success-order-badge, .checkout__success-divider, .checkout__success-actions'
      );
      gsap.fromTo(elements,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, stagger: 0.08, duration: 0.5, ease: 'power3.out', delay: 0.4 }
      );

      const cards = successEl.querySelectorAll('.checkout__success-card');
      gsap.fromTo(cards,
        { opacity: 0, y: 16, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, stagger: 0.1, duration: 0.4, ease: 'power2.out', delay: 0.7 }
      );

      localStorage.removeItem('herabella-cart');

      // WhatsApp 3-second Popup Modal
      setTimeout(() => {
        const waPhone = '212610700090';

        const productsText = items.map(item => {
          const imgUrl = item.image.startsWith('http') ? item.image : `https://herabella.store${item.image.startsWith('/') ? '' : '/'}${item.image}`;
          const colorText = item.color ? ` - ${item.color}` : '';
          return `▪ *${item.name}*${colorText}\n  📏 Taille: *${item.size}*\n  📦 Quantité: *${item.quantity}* pcs\n  🖼️ Image: ${imgUrl}`;
        }).join('\n');

        const waMsg = `Bonjour, je viens de passer une commande sur Herabella.\n\n` +
          `📦 Réf: *${orderId}*\n` +
          `👤 Nom: ${first} ${last}\n` +
          `📞 Tél: ${phone}\n` +
          `📍 Ville: ${city}\n\n` +
          `🛍️ *Articles*:\n${productsText}\n\n` +
          `💰 Total: *${total} MAD*\n\n` +
          `Merci de confirmer ma commande.`;
        
        const waUrl = `https://api.whatsapp.com/send/?phone=${waPhone}&text=${encodeURIComponent(waMsg)}&type=phone_number&app_absent=0`;
        
        const modal = document.getElementById('wa-modal');
        const modalBtn = document.getElementById('wa-modal-btn');
        const modalClose = document.getElementById('wa-modal-close');
        
        if (modal && modalBtn && modalClose) {
          modalBtn.href = waUrl;
          modal.style.display = 'flex';
          modal.style.pointerEvents = 'auto';
          
          gsap.to(modal, { opacity: 1, duration: 0.3, ease: 'power2.out' });
          gsap.to(modal.querySelector('.checkout__wa-modal'), { 
            opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.5)', delay: 0.1 
          });

          // Close handlers
          const closeModal = () => {
            modal.style.pointerEvents = 'none';
            gsap.to(modal, { opacity: 0, duration: 0.3, onComplete: () => modal.style.display = 'none' });
            gsap.to(modal.querySelector('.checkout__wa-modal'), { y: 20, scale: 0.95, duration: 0.3 });
          };

          modalClose.addEventListener('click', closeModal);
          modalBtn.addEventListener('click', closeModal); // close modal when they click the link
        }
      }, 1000);
    }
  });
}

// ============================================
//  ENTRANCE ANIMATIONS
// ============================================
function animateEntrance() {
  gsap.from(stepperEl, { opacity: 0, y: -20, duration: 0.5, ease: 'power3.out', delay: 0.1 });

  const firstPanel = document.querySelector('.checkout__panel.active');
  gsap.from(firstPanel.querySelector('.checkout__panel-header'), {
    opacity: 0, y: 30, duration: 0.6, ease: 'power3.out', delay: 0.2
  });

  const fields = firstPanel.querySelectorAll('.checkout__field, .checkout__radio-card, .checkout__sub-heading');
  gsap.fromTo(fields,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, stagger: 0.04, duration: 0.4, ease: 'power2.out', delay: 0.35 }
  );

  gsap.from('.checkout__nav-buttons', { opacity: 0, y: 20, duration: 0.5, ease: 'power3.out', delay: 0.5 });

  gsap.from('.checkout__summary-inner', { opacity: 0, y: 30, duration: 0.6, ease: 'power3.out', delay: 0.3 });

  const summaryItems = document.querySelectorAll('.checkout__summary-item');
  gsap.fromTo(summaryItems,
    { opacity: 0, x: 20 },
    { opacity: 1, x: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out', delay: 0.5 }
  );

  gsap.from('.checkout__trust-badges', { opacity: 0, y: 20, duration: 0.5, ease: 'power3.out', delay: 0.7 });
}

// ============================================
//  INIT
// ============================================
init();

window.addEventListener('load', () => ScrollTrigger.refresh());
