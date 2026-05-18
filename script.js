'use strict';

// ===========================
// INVENTORY — source of truth
// ===========================
const INVENTORY = {
  // DROP 003
  1:  { remaining: 3,  total: 10, name: 'VOID OVERSIZED TEE',   code: '003-01' },
  2:  { remaining: 7,  total: 10, name: 'ANARCHY DROP TEE',     code: '003-02' },
  3:  { remaining: 4,  total: 10, name: 'CHAOS GRAPHIC TEE',    code: '003-03' },
  4:  { remaining: 0,  total: 10, name: 'EXILE LOGO TEE',       code: '003-04' },
  5:  { remaining: 6,  total: 10, name: 'RUPTURE HEAVY TEE',    code: '003-05' },
  6:  { remaining: 1,  total: 10, name: 'SACRED STATEMENT TEE', code: '003-06' },
  // DROP 004 — featured pieces
  7:  { remaining: 4,  total: 10, name: 'VOID DROP 001',        code: '004-01', price: '₹7,500' },
  8:  { remaining: 2,  total: 10, name: 'GHOST DROP 002',       code: '004-02', price: '₹6,000' },
  9:  { remaining: 6,  total: 10, name: 'STATIC DROP 003',      code: '004-03', price: '₹9,500' },
  10: { remaining: 1,  total: 10, name: 'NOIR DROP 004',        code: '004-04', price: '₹8,000' },
};

const CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai',
  'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Chandigarh',
  'Surat', 'Lucknow', 'Indore', 'Bhopal', 'Kochi',
];

// ===========================
// SCARCITY RENDERING
// ===========================
function renderScarcity() {
  document.querySelectorAll('[data-product-id]').forEach(card => {
    const id = parseInt(card.dataset.productId, 10);
    const inv = INVENTORY[id];
    if (!inv) return;

    const { remaining, total } = inv;
    const pct = (remaining / total) * 100;

    const fill   = card.querySelector('.scarcity-fill');
    const count  = card.querySelector('.scarcity-count');
    const gone   = card.querySelector('.scarcity-gone');

    if (remaining === 0) {
      card.classList.add('is-extinct');
      if (fill) fill.style.width = '100%';
      return;
    }

    // Fill bar — depleting left to right means we show how much is GONE
    const gonePct = ((total - remaining) / total) * 100;
    if (fill) {
      fill.style.width = gonePct + '%';
      fill.classList.remove('tier-safe', 'tier-mid', 'tier-urgent');
      if (remaining >= 7)      fill.classList.add('tier-safe');
      else if (remaining >= 4) fill.classList.add('tier-mid');
      else                     fill.classList.add('tier-urgent');
    }

    if (count) {
      count.textContent = `${remaining} OF ${total} REMAINING`;
      count.classList.toggle('critical', remaining <= 2);
    }

    if (gone) gone.style.display = 'none';
  });
}

// ===========================
// COUNTDOWN TIMER
// ===========================
// Drop 004 target: 28 days from now
const DROP_DATE = new Date();
DROP_DATE.setDate(DROP_DATE.getDate() + 28);
DROP_DATE.setHours(12, 0, 0, 0);

const cdDays  = document.getElementById('cdDays');
const cdHours = document.getElementById('cdHours');
const cdMins  = document.getElementById('cdMins');
const cdSecs  = document.getElementById('cdSecs');

function pad(n) { return String(n).padStart(2, '0'); }

function flashTick(el) {
  el.classList.add('tick');
  setTimeout(() => el.classList.remove('tick'), 300);
}

let lastSec = -1;
let lastMin  = -1;

function updateCountdown() {
  const now  = Date.now();
  const diff = DROP_DATE.getTime() - now;

  if (diff <= 0) {
    [cdDays, cdHours, cdMins, cdSecs].forEach(el => { if (el) el.textContent = '00'; });
    return;
  }

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000)  / 60000);
  const s = Math.floor((diff % 60000)    / 1000);

  if (cdDays)  cdDays.textContent  = pad(d);
  if (cdHours) cdHours.textContent = pad(h);
  if (cdMins)  cdMins.textContent  = pad(m);

  if (cdSecs && s !== lastSec) {
    cdSecs.textContent = pad(s);
    flashTick(cdSecs);
    lastSec = s;
  }

  if (cdMins && m !== lastMin) {
    flashTick(cdMins);
    lastMin = m;
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ===========================
// LIVE VIEWER TICKER
// ===========================
const viewerEl = document.getElementById('viewerMessage');
const productNames = Object.values(INVENTORY).map(i => i.name);

function randomBetween(a, b) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

function randomCity()    { return CITIES[Math.floor(Math.random() * CITIES.length)]; }
function randomProduct() { return productNames[Math.floor(Math.random() * productNames.length)]; }

function buildViewerMessages() {
  const viewers = randomBetween(4, 19);
  const city    = randomCity();
  const product = randomProduct();
  const mins    = randomBetween(2, 11);

  return [
    `${viewers} people are viewing this drop right now`,
    `Someone in ${city} is looking at ${product}`,
    `Last claim was ${mins} minutes ago — from ${city}`,
    `${randomBetween(2, 8)} people are watching SACRED STATEMENT TEE`,
    `${randomBetween(1, 3)} units of VOID TEE left — eyes on it from ${city}`,
    `EXILE LOGO TEE went EXTINCT ${randomBetween(3, 14)} hours ago`,
    `${randomBetween(12, 31)} people viewed this drop today`,
    `Someone in ${randomCity()} just checked stock on CHAOS GRAPHIC TEE`,
  ];
}

let msgQueue = [];

function cycleViewerMessage() {
  if (!viewerEl) return;

  if (msgQueue.length === 0) msgQueue = buildViewerMessages().sort(() => Math.random() - 0.5);

  const msg = msgQueue.shift();

  viewerEl.classList.add('fading');
  setTimeout(() => {
    viewerEl.textContent = msg;
    viewerEl.classList.remove('fading');
  }, 400);
}

cycleViewerMessage();
setInterval(cycleViewerMessage, 5000);

// ===========================
// ACTIVITY TOAST
// ===========================
const toastContainer = document.getElementById('toastContainer');

const TOAST_EVENTS = [
  (city, product) => ({ city, body: `just claimed <strong>${product}</strong>` }),
  (city, product) => ({ city, body: `is the last person to own <strong>${product}</strong>` }),
  (city)          => ({ city, body: `secured <strong>SACRED STATEMENT TEE</strong> — <strong>1 left</strong>` }),
  (city, product) => ({ city, body: `— <strong>${product}</strong> claimed. Unit gone.` }),
  (city)          => ({ city, body: `just watched <strong>EXILE LOGO TEE</strong> go EXTINCT` }),
];

function showToast() {
  if (!toastContainer) return;

  const city    = randomCity();
  const product = randomProduct();
  const event   = TOAST_EVENTS[Math.floor(Math.random() * TOAST_EVENTS.length)](city, product);

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <div class="toast-city">${event.city}</div>
    <div class="toast-body">${event.body}</div>
  `;

  toastContainer.appendChild(toast);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }, 4500);
}

// Stagger initial toasts so they don't all fire at load
setTimeout(() => showToast(), 6000);
setTimeout(() => showToast(), 14000);
setInterval(() => showToast(), randomBetween(18000, 35000));

// ===========================
// NAVBAR COUNTDOWN (compact)
// ===========================
const navCdTime = document.getElementById('navCdTime');

function updateNavCountdown() {
  if (!navCdTime) return;
  const diff = DROP_DATE.getTime() - Date.now();
  if (diff <= 0) { navCdTime.textContent = 'LIVE NOW'; return; }

  const d  = Math.floor(diff / 86400000);
  const h  = Math.floor((diff % 86400000) / 3600000);
  const m  = Math.floor((diff % 3600000) / 60000);
  const s  = Math.floor((diff % 60000) / 1000);

  navCdTime.textContent = d > 0
    ? `${d}D ${pad(h)}:${pad(m)}:${pad(s)}`
    : `${pad(h)}:${pad(m)}:${pad(s)}`;
}

updateNavCountdown();
setInterval(updateNavCountdown, 1000);

// ===========================
// NAVBAR SCROLL
// ===========================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 80);
}, { passive: true });

// ===========================
// MOBILE MENU
// ===========================
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.add('open');
  document.body.style.overflow = 'hidden';
});

mobileClose.addEventListener('click', () => {
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ===========================
// SCROLL REVEAL
// ===========================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.07, rootMargin: '0px 0px -32px 0px' });

// Elements that animate up (default)
const revealUpSelectors = [
  '.section-header', '.editorial-strip', '.brand-statement',
  '.sizing-inner', '.newsletter-inner', '.archive-footer',
  '.manifesto-top', '.manifesto-pull', '.manifesto-footer',
  '.pieces-header', '.archive-header', '.countdown-inner',
  '.footer-brand', '.footer-col', '.footer-final-strip',
];

// Grid items staggered by index
const revealGridSelectors = [
  '.product-card', '.piece-card', '.look-item',
  '.archive-card', '.editorial-stat', '.manifesto-stat',
];

revealUpSelectors.forEach(sel => {
  document.querySelectorAll(sel).forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
});

revealGridSelectors.forEach(sel => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger within each parent grid — cap at 5 to avoid long waits
    const siblingIndex = Array.from(el.parentElement?.children ?? []).indexOf(el);
    el.style.transitionDelay = `${Math.min(siblingIndex, 5) * 0.08}s`;
    revealObserver.observe(el);
  });
});

// Left/right reveals for manifesto body sides
document.querySelectorAll('.manifesto-rule-line').forEach(el => {
  el.classList.add('reveal-left');
  revealObserver.observe(el);
});
document.querySelectorAll('.manifesto-body').forEach(el => {
  el.classList.add('reveal-right');
  revealObserver.observe(el);
});

// ===========================
// COLOR SWATCH SWITCHER
// ===========================
document.querySelectorAll('.product-colors').forEach(container => {
  container.querySelectorAll('.color-dot').forEach(dot => {
    dot.addEventListener('click', function () {
      container.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
      this.classList.add('active');
    });
  });
});

// ===========================
// NEWSLETTER FORM
// ===========================
const nlForm    = document.getElementById('nlForm');
const nlConfirm = document.getElementById('nlConfirm');

if (nlForm) {
  nlForm.addEventListener('submit', e => {
    e.preventDefault();
    nlForm.style.display = 'none';
    nlConfirm.classList.add('show');
  });
}

// ===========================
// HERO PARALLAX
// ===========================
const heroBgText  = document.querySelector('.hero-bg-text');
const heroContent = document.querySelector('.hero-content');

window.addEventListener('scroll', () => {
  const sy = window.scrollY;
  if (sy >= window.innerHeight) return;
  if (heroBgText)  heroBgText.style.transform  = `translate(-50%, calc(-50% + ${sy * 0.3}px))`;
  if (heroContent) {
    heroContent.style.transform = `translateY(${sy * 0.12}px)`;
    heroContent.style.opacity   = `${1 - sy / (window.innerHeight * 0.7)}`;
  }
}, { passive: true });

// ===========================
// PRODUCT CARD TILT
// ===========================
document.querySelectorAll('.product-card:not(.is-extinct)').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left)  / r.width  - 0.5;
    const y = (e.clientY - r.top)   / r.height - 0.5;
    card.style.transition = 'transform 0.1s ease';
    card.style.transform  = `perspective(800px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transition = 'transform 0.4s ease';
    card.style.transform  = 'perspective(800px) rotateY(0deg) rotateX(0deg)';
  });
});

// ===========================
// CURSOR GLOW (desktop)
// ===========================
if (window.matchMedia('(hover: hover)').matches) {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed;width:320px;height:320px;border-radius:50%;
    background:radial-gradient(circle,rgba(192,57,43,0.07) 0%,transparent 70%);
    pointer-events:none;z-index:9999;transform:translate(-50%,-50%);
    transition:opacity 0.3s;will-change:transform;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0, gx = 0, gy = 0;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; glow.style.opacity = '1'; });
  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });

  (function loop() {
    gx += (mx - gx) * 0.1;
    gy += (my - gy) * 0.1;
    glow.style.left = gx + 'px';
    glow.style.top  = gy + 'px';
    requestAnimationFrame(loop);
  })();
}

// ===========================
// SMOOTH ANCHORS
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// ===========================
// TICKER DUPLICATE
// ===========================
const ticker = document.getElementById('ticker');
if (ticker) {
  const orig  = ticker.querySelector('span');
  if (orig) ticker.appendChild(orig.cloneNode(true));
}

// ===========================
// SCARCITY PILL BADGES (on images)
// ===========================
function renderPills() {
  [7, 8, 9, 10].forEach(id => {
    const pill = document.getElementById(`pill-${id}`);
    if (!pill) return;
    const inv = INVENTORY[id];
    if (!inv) return;
    const textEl = pill.querySelector('.pill-text');
    if (inv.remaining === 0) {
      if (textEl) textEl.textContent = 'GONE FOREVER';
      pill.classList.add('critical');
    } else {
      if (textEl) textEl.textContent = `${inv.remaining} OF ${inv.total}`;
      if (inv.remaining <= 2) pill.classList.add('critical');
    }
  });
}

// ===========================
// PIECE SCARCITY (featured 2x2 grid)
// ===========================
function renderPieceScarcity() {
  document.querySelectorAll('.piece-scarcity[data-product-id]').forEach(block => {
    const id  = parseInt(block.dataset.productId, 10);
    const inv = INVENTORY[id];
    if (!inv) return;

    const { remaining, total } = inv;
    const card  = block.closest('.piece-card');
    const fill  = block.querySelector('.piece-scarcity-fill');
    const count = block.querySelector('.piece-count');
    const gone  = block.querySelector('.piece-gone');

    if (remaining === 0) {
      if (card) card.classList.add('is-extinct');
      if (fill) { fill.style.width = '100%'; fill.style.background = '#333'; }
      return;
    }

    const gonePct = ((total - remaining) / total) * 100;
    if (fill) {
      fill.style.width = gonePct + '%';
      fill.classList.remove('tier-safe', 'tier-mid', 'tier-urgent');
      if (remaining >= 7)      fill.classList.add('tier-safe');
      else if (remaining >= 4) fill.classList.add('tier-mid');
      else                     fill.classList.add('tier-urgent');
    }

    if (count) {
      count.textContent = `${remaining} OF ${total} REMAINING`;
      count.classList.toggle('critical', remaining <= 2);
    }

    if (gone) gone.style.display = 'none';
  });
}

// ===========================
// CLAIM MODAL
// ===========================
const backdrop        = document.getElementById('claimModalBackdrop');
const modalCloseBtn   = document.getElementById('modalCloseBtn');
const modalCloseAfter = document.getElementById('modalCloseAfterBtn');
const claimForm       = document.getElementById('claimForm');
const formState       = document.getElementById('modalFormState');
const successState    = document.getElementById('modalSuccessState');
const modalProductName  = document.getElementById('modalProductName');
const modalProductPrice = document.getElementById('modalProductPrice');
const modalScarcityFill = document.getElementById('modalScarcityFill');
const modalScarcityText = document.getElementById('modalScarcityText');
const successProductEl  = document.getElementById('successProductName');
const emailInput  = document.getElementById('claimEmail');
const phoneInput  = document.getElementById('claimPhone');
const emailError  = document.getElementById('emailError');
const phoneError  = document.getElementById('phoneError');

function openModal(productId) {
  const inv = INVENTORY[productId];
  if (!inv) return;

  // Populate header
  modalProductName.textContent  = inv.name;
  modalProductPrice.textContent = inv.price || '';

  // Populate scarcity strip
  const gonePct = ((inv.total - inv.remaining) / inv.total) * 100;
  if (modalScarcityFill) modalScarcityFill.style.width = gonePct + '%';
  if (modalScarcityText) {
    modalScarcityText.textContent = inv.remaining === 0
      ? 'GONE FOREVER — EXTINCT'
      : `${inv.remaining} OF ${inv.total} REMAINING`;
  }

  // Reset form to default state
  formState.hidden   = false;
  successState.hidden = true;
  claimForm.reset();
  clearErrors();

  // Show backdrop
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => backdrop.classList.add('modal-visible'));
  });
  document.body.style.overflow = 'hidden';

  // Focus first field after animation
  setTimeout(() => { if (emailInput) emailInput.focus(); }, 350);
}

function closeModal() {
  backdrop.classList.remove('modal-visible');
  backdrop.addEventListener('transitionend', () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  }, { once: true });
}

function clearErrors() {
  [emailInput, phoneInput].forEach(el => { if (el) el.classList.remove('has-error'); });
  [emailError, phoneError].forEach(el => { if (el) el.classList.remove('show'); });
}

// Wire CLAIM YOURS buttons
document.querySelectorAll('.claim-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = parseInt(btn.dataset.productId, 10);
    openModal(id);
  });
});

// Close triggers
modalCloseBtn?.addEventListener('click', closeModal);
modalCloseAfter?.addEventListener('click', closeModal);

backdrop?.addEventListener('click', e => {
  if (e.target === backdrop) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !backdrop?.hidden) closeModal();
});

// Form validation + submission
claimForm?.addEventListener('submit', e => {
  e.preventDefault();
  clearErrors();

  const emailVal = emailInput?.value.trim() ?? '';
  const phoneVal = phoneInput?.value.replace(/\s/g, '') ?? '';
  const emailRe  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRe  = /^[6-9][0-9]{9}$/;

  let valid = true;

  if (!emailRe.test(emailVal)) {
    emailInput?.classList.add('has-error');
    emailError?.classList.add('show');
    valid = false;
  }

  if (!phoneRe.test(phoneVal)) {
    phoneInput?.classList.add('has-error');
    phoneError?.classList.add('show');
    valid = false;
  }

  if (!valid) return;

  // Simulate submission
  const submitBtn = document.getElementById('modalSubmitBtn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'REGISTERING...';
  }

  setTimeout(() => {
    formState.hidden    = true;
    successState.hidden = false;
    if (successProductEl) successProductEl.textContent = modalProductName?.textContent ?? '';
    if (submitBtn) { submitBtn.disabled = false; submitBtn.querySelector('span').textContent = 'REGISTER MY CLAIM'; }
  }, 900);
});

// Phone — digits only
phoneInput?.addEventListener('input', () => {
  phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
});

// ===========================
// INIT
// ===========================
renderScarcity();
renderPieceScarcity();
renderPills();

// ===========================
// PRODUCT META & IMAGES
// ===========================
const PRODUCT_META = {
  1:  { price: '₹6,500',  priceNum: 6500,  drop: 'DROP 003', sizes: ['XS','S','M','L','XL','2XL','3XL'] },
  2:  { price: '₹7,200',  priceNum: 7200,  drop: 'DROP 003', sizes: ['S','M','L','XL','2XL'] },
  3:  { price: '₹5,800',  priceNum: 5800,  drop: 'DROP 003', sizes: ['XS','S','M','L','XL','2XL','3XL'] },
  4:  { price: '₹9,500',  priceNum: 9500,  drop: 'DROP 003', sizes: ['M','L','XL'] },
  5:  { price: '₹8,000',  priceNum: 8000,  drop: 'DROP 003', sizes: ['S','M','L','XL','2XL','3XL'] },
  6:  { price: '₹10,000', priceNum: 10000, drop: 'DROP 003', sizes: ['XS','S','M','L','XL','2XL'] },
  7:  { price: '₹7,500',  priceNum: 7500,  drop: 'DROP 004', sizes: ['XS','S','M','L','XL','2XL','3XL'] },
  8:  { price: '₹6,000',  priceNum: 6000,  drop: 'DROP 004', sizes: ['S','M','L','XL','2XL'] },
  9:  { price: '₹9,500',  priceNum: 9500,  drop: 'DROP 004', sizes: ['XS','S','M','L','XL','2XL','3XL'] },
  10: { price: '₹8,000',  priceNum: 8000,  drop: 'DROP 004', sizes: ['M','L','XL','2XL'] },
};

const PRODUCT_IMAGES = {
  1:  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80',
  2:  'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80',
  3:  'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&q=80',
  4:  'https://images.unsplash.com/photo-1499336315816-097655dcfbda?w=600&q=80',
  5:  'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80',
  6:  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=80',
  7:  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80',
  8:  'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80',
  9:  'https://images.unsplash.com/photo-1554568218-0f1715e72254?w=600&q=80',
  10: 'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=600&q=80',
};

// ===========================
// CART — localStorage
// ===========================
const CART_KEY = 'bambuuCart';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(productId, size) {
  const id   = parseInt(productId, 10);
  const inv  = INVENTORY[id];
  const meta = PRODUCT_META[id];
  if (!inv || !meta || inv.remaining === 0) return false;

  const cart   = getCart();
  const exists = cart.find(i => i.id === id && i.size === size);
  if (exists) return 'exists';

  cart.push({
    id, size,
    name:      inv.name,
    code:      inv.code,
    price:     meta.price,
    priceNum:  meta.priceNum,
    drop:      meta.drop,
    image:     PRODUCT_IMAGES[id] || '',
    remaining: inv.remaining,
  });

  saveCart(cart);
  updateCartCount();
  return true;
}

function removeFromCart(id, size) {
  saveCart(getCart().filter(i => !(i.id === id && i.size === size)));
  updateCartCount();
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().length;
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.classList.toggle('has-items', count > 0);
  });
}

// Run on every page load
updateCartCount();

// ===========================
// PRODUCT CARD → DETAIL PAGE
// ===========================
document.querySelectorAll('.product-card[data-product-id]').forEach(card => {
  const id = card.dataset.productId;
  card.style.cursor = 'pointer';
  card.addEventListener('click', e => {
    if (e.target.closest('.color-dot') || e.target.closest('.scarcity-block')) return;
    window.location.href = `product.html?id=${id}`;
  });
});

// ===========================
// CART TOAST NOTIFICATION
// ===========================
function showCartToast(name, size, alreadyIn) {
  const existing = document.querySelector('.cart-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'cart-toast';
  toast.innerHTML = alreadyIn
    ? `<span class="ct-msg">Already in cart — ${size}</span>`
    : `<span class="ct-msg">Added: <strong>${name}</strong> / ${size}</span>
       <a class="ct-link" href="cart.html">View Cart →</a>`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }, 3200);
}

// Expose globals for inline use across pages
window.INVENTORY     = INVENTORY;
window.PRODUCT_META  = PRODUCT_META;
window.PRODUCT_IMAGES = PRODUCT_IMAGES;
window.getCart       = getCart;
window.saveCart      = saveCart;
window.addToCart     = addToCart;
window.removeFromCart = removeFromCart;
window.clearCart     = clearCart;
window.updateCartCount = updateCartCount;
window.showCartToast = showCartToast;
