/* ══════════════════════════════════════
   Dana Al Tawash – Main Script
══════════════════════════════════════ */

// ── State ──
const state = {
  cart: [],
  wishlist: [],
  bookingService: '',
  testimonialIdx: 0,
  totalSlides: 0,
  testimonialTimer: null,
  bmService: '',
};

// ── Preloader ──
window.addEventListener('load', () => {
  setTimeout(() => {
    const pl = document.getElementById('preloader');
    if (pl) pl.classList.add('hidden');
  }, 1600);
});

// ── Header scroll effect ──
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}, { passive: true });

// ── Mobile Menu ──
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-menu__link, .mobile-menu__book').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

// ── Smooth Scroll for nav links ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = document.getElementById('header').offsetHeight;
      window.scrollTo({ top: target.offsetTop - offset - 10, behavior: 'smooth' });
    }
  });
});

// ── Search ──
function openSearch() {
  document.getElementById('searchOverlay').classList.add('open');
  document.getElementById('searchModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('searchInput').focus(), 300);
}
function closeSearch() {
  document.getElementById('searchOverlay').classList.remove('open');
  document.getElementById('searchModal').classList.remove('open');
  document.body.style.overflow = '';
}
document.getElementById('searchBtn').addEventListener('click', openSearch);

const searchData = [
  { name: 'Housemaid', desc: 'Trained domestic helpers for daily home management' },
  { name: 'Nanny', desc: 'Professional childcare for your children' },
  { name: 'Home Nursing', desc: 'Qualified nurses for home medical care' },
  { name: 'Driver', desc: 'Licensed personal drivers for daily commutes' },
  { name: 'Private Chef', desc: 'Expert chefs for your home kitchen' },
  { name: 'Cleaning', desc: 'Deep cleaning and regular home maintenance' },
  { name: 'Elderly Care', desc: 'Compassionate care for elderly family members' },
];

function handleSearch(query) {
  const input = document.getElementById('searchInput');
  if (input) input.value = query;
  const container = document.getElementById('searchResults');
  if (!query.trim()) {
    container.innerHTML = `
      <div class="search-modal__suggestions">
        <p>Popular searches:</p>
        <div class="search-tags">
          <button onclick="handleSearch('Housemaid')">Housemaid</button>
          <button onclick="handleSearch('Nanny')">Nanny</button>
          <button onclick="handleSearch('Nurse')">Home Nurse</button>
          <button onclick="handleSearch('Driver')">Driver</button>
          <button onclick="handleSearch('Chef')">Chef</button>
        </div>
      </div>`;
    return;
  }
  const results = searchData.filter(item =>
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.desc.toLowerCase().includes(query.toLowerCase())
  );
  if (!results.length) {
    container.innerHTML = `<p style="padding:10px;color:var(--gray-400);text-align:center">No results found for "<strong>${query}</strong>"</p>`;
    return;
  }
  container.innerHTML = results.map(r => `
    <div class="search-result-item" onclick="closeSearch(); document.getElementById('services').scrollIntoView({behavior:'smooth'})">
      <div style="font-weight:700;color:var(--navy)">${r.name}</div>
      <div style="font-size:13px;color:var(--gray-500)">${r.desc}</div>
    </div>
  `).join('');
}

// Add style for search result items dynamically
const srStyle = document.createElement('style');
srStyle.textContent = `.search-result-item{padding:12px;border-radius:8px;cursor:pointer;transition:background .2s}.search-result-item:hover{background:var(--gray-50)}`;
document.head.appendChild(srStyle);

// ── Cart ──
function openCart() {
  document.getElementById('cartOverlay').classList.add('open');
  document.getElementById('cartSidebar').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cartOverlay').classList.remove('open');
  document.getElementById('cartSidebar').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('cartBtn').addEventListener('click', openCart);

function addToCart(name, price) {
  const existing = state.cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    state.cart.push({ name, price, qty: 1 });
  }
  updateCartUI();
  showToast(`<i class="fas fa-check-circle"></i> ${name} added to cart`, 'success');
  openCart();
}

function removeFromCart(name) {
  state.cart = state.cart.filter(i => i.name !== name);
  updateCartUI();
}

function changeQty(name, delta) {
  const item = state.cart.find(i => i.name === name);
  if (item) {
    item.qty = Math.max(1, item.qty + delta);
    if (item.qty === 0) removeFromCart(name);
    else updateCartUI();
  }
}

function clearCart() {
  state.cart = [];
  updateCartUI();
}

function updateCartUI() {
  const badge = document.getElementById('cartBadge');
  const total = state.cart.reduce((s, i) => s + i.qty, 0);
  badge.textContent = total;
  badge.classList.add('bump');
  setTimeout(() => badge.classList.remove('bump'), 300);

  const cartEmpty = document.getElementById('cartEmpty');
  const cartItemsEl = document.getElementById('cartItems');
  const cartFooter = document.getElementById('cartFooter');
  const cartTotal = document.getElementById('cartTotal');

  if (state.cart.length === 0) {
    cartEmpty.style.display = 'flex';
    cartItemsEl.innerHTML = '';
    cartFooter.style.display = 'none';
  } else {
    cartEmpty.style.display = 'none';
    cartItemsEl.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <div class="cart-item__icon"><i class="fas fa-concierge-bell"></i></div>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name}</div>
          <div class="cart-item__price">AED ${(item.price * item.qty).toLocaleString()}/month</div>
        </div>
        <div class="cart-item__qty">
          <button onclick="changeQty('${item.name}', -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${item.name}', 1)">+</button>
        </div>
        <button class="cart-item__remove" onclick="removeFromCart('${item.name}')">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `).join('');
    cartFooter.style.display = 'flex';
    const grandTotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    cartTotal.textContent = `AED ${grandTotal.toLocaleString()}`;
  }
}

// ── Wishlist ──
function toggleWishlist(btn, name) {
  const isActive = btn.classList.toggle('active');
  if (isActive) {
    state.wishlist.push(name);
    showToast(`<i class="fas fa-heart"></i> ${name} saved to wishlist`, 'success');
  } else {
    state.wishlist = state.wishlist.filter(n => n !== name);
    showToast(`${name} removed from wishlist`);
  }
}

// ── Service Filter ──
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.service-card').forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ── Packages Billing Toggle ──
function switchBilling(type) {
  document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`${type}Btn`).classList.add('active');
  document.querySelectorAll('.package-card__amount').forEach(el => {
    const val = parseInt(el.dataset[type]);
    el.textContent = val.toLocaleString();
  });
}

// ── Booking Modal ──
function openBookingModal(service = '') {
  state.bmService = service;
  if (service) {
    const opts = document.querySelectorAll('.bm-service-option');
    opts.forEach(o => {
      if (o.textContent.trim().toLowerCase().includes(service.toLowerCase())) {
        o.classList.add('selected');
        state.bmService = service;
        document.getElementById('bmNextBtn1').disabled = false;
      }
    });
  }
  document.getElementById('bookingOverlay').classList.add('open');
  document.getElementById('bookingModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  closeCart();
}

function closeBookingModal() {
  document.getElementById('bookingOverlay').classList.remove('open');
  document.getElementById('bookingModal').classList.remove('open');
  document.body.style.overflow = '';
  resetBooking();
}

function resetBooking() {
  document.querySelectorAll('.bm-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('bmPanel1').classList.add('active');
  document.querySelectorAll('.bm-step').forEach(s => s.classList.remove('active', 'done'));
  document.getElementById('bmStep1').classList.add('active');
  document.querySelectorAll('.bm-service-option').forEach(o => o.classList.remove('selected'));
  document.getElementById('bmNextBtn1').disabled = true;
  state.bmService = '';
}

function selectBmService(el, name) {
  document.querySelectorAll('.bm-service-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  state.bmService = name;
  document.getElementById('bmNextBtn1').disabled = false;
}

function bmNext(currentStep) {
  const panels = ['bmPanel1', 'bmPanel2', 'bmPanel3'];
  const steps = ['bmStep1', 'bmStep2', 'bmStep3'];

  if (currentStep === 2) {
    const name = document.getElementById('bmName').value.trim();
    const phone = document.getElementById('bmPhone').value.trim();
    if (!name || !phone) {
      showToast('<i class="fas fa-exclamation-circle"></i> Please fill in all required fields', 'error');
      return;
    }
  }

  if (currentStep === 2) {
    const name = document.getElementById('bmName').value.trim();
    const emirate = document.getElementById('bmEmirate').value;
    const date = document.getElementById('bmDate').value;
    document.getElementById('bmSummary').innerHTML = `
      <strong>Service:</strong> ${state.bmService}<br>
      <strong>Name:</strong> ${name}<br>
      <strong>Location:</strong> ${emirate}<br>
      ${date ? `<strong>Start Date:</strong> ${new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}<br>` : ''}
    `;
  }

  document.getElementById(panels[currentStep - 1]).classList.remove('active');
  document.getElementById(steps[currentStep - 1]).classList.remove('active');
  document.getElementById(steps[currentStep - 1]).classList.add('done');

  document.getElementById(panels[currentStep]).classList.add('active');
  document.getElementById(steps[currentStep]).classList.add('active');
}

function bmPrev(currentStep) {
  const panels = ['bmPanel1', 'bmPanel2', 'bmPanel3'];
  const steps = ['bmStep1', 'bmStep2', 'bmStep3'];
  document.getElementById(panels[currentStep - 1]).classList.remove('active');
  document.getElementById(steps[currentStep - 1]).classList.remove('active', 'done');
  document.getElementById(panels[currentStep - 2]).classList.add('active');
  document.getElementById(steps[currentStep - 2]).classList.add('active');
  document.getElementById(steps[currentStep - 2]).classList.remove('done');
}

function submitBooking() {
  document.querySelector('#bmPanel3 .bm-confirm').innerHTML = `
    <div class="bm-confirm__icon" style="color:var(--green)"><i class="fas fa-check-circle"></i></div>
    <h3>Booking Confirmed!</h3>
    <p style="color:var(--gray-500);margin-bottom:20px">Thank you! Our team will contact you within <strong>30 minutes</strong> via WhatsApp to finalize your booking.</p>
    <button class="btn btn--primary btn--full" onclick="closeBookingModal()">
      <i class="fas fa-home"></i> Back to Home
    </button>
    <a href="https://wa.me/971500000000?text=Hello%20Dana%20Al%20Tawash%2C%20I%20just%20booked%20${encodeURIComponent(state.bmService || 'a service')}%20through%20your%20website." class="bm-whatsapp-alt" target="_blank">
      <i class="fab fa-whatsapp"></i> Track via WhatsApp
    </a>
  `;
  showToast('<i class="fas fa-rocket"></i> Booking submitted! We\'ll call you soon.', 'success');
}

function selectPackage(name, price) {
  openBookingModal();
  showToast(`<i class="fas fa-crown"></i> ${name} Plan selected — AED ${price.toLocaleString()}/month`, 'success');
}

// ── Contact Form ──
function submitContactForm(e) {
  e.preventDefault();
  e.target.innerHTML = `
    <div style="text-align:center;padding:40px 20px">
      <div style="font-size:48px;color:var(--green);margin-bottom:16px"><i class="fas fa-check-circle"></i></div>
      <h3 style="color:var(--navy);margin-bottom:8px">Message Received!</h3>
      <p style="color:var(--gray-500)">We'll contact you within 30 minutes via phone or WhatsApp.</p>
    </div>
  `;
  showToast('<i class="fas fa-paper-plane"></i> Inquiry sent! We\'ll be in touch soon.', 'success');
}

// ── Toast ──
let toastTimer;
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.innerHTML = msg;
  toast.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// ── Testimonials Slider ──
function initTestimonials() {
  const slider = document.getElementById('testimonialSlider');
  const cards = slider.querySelectorAll('.testimonial-card');
  const dotsContainer = document.getElementById('testimonialDots');
  state.totalSlides = Math.max(0, cards.length - 2);

  dotsContainer.innerHTML = '';
  for (let i = 0; i <= state.totalSlides; i++) {
    const dot = document.createElement('button');
    dot.className = 'testimonials__dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  document.getElementById('prevBtn').addEventListener('click', () => {
    goToSlide(Math.max(0, state.testimonialIdx - 1));
  });
  document.getElementById('nextBtn').addEventListener('click', () => {
    goToSlide(state.testimonialIdx >= state.totalSlides ? 0 : state.testimonialIdx + 1);
  });

  autoSlide();
}

function goToSlide(idx) {
  state.testimonialIdx = idx;
  const slider = document.getElementById('testimonialSlider');
  const cardWidth = slider.querySelector('.testimonial-card').offsetWidth + 24;
  slider.style.transform = `translateX(-${idx * cardWidth}px)`;
  document.querySelectorAll('.testimonials__dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === idx);
  });
  resetAutoSlide();
}

function autoSlide() {
  clearInterval(state.testimonialTimer);
  state.testimonialTimer = setInterval(() => {
    const next = state.testimonialIdx >= state.totalSlides ? 0 : state.testimonialIdx + 1;
    goToSlide(next);
  }, 4500);
}

function resetAutoSlide() {
  clearInterval(state.testimonialTimer);
  autoSlide();
}

// ── Countdown Timer ──
function initCountdown() {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 7);

  function update() {
    const now = new Date();
    const diff = endDate - now;
    if (diff <= 0) return;

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    const fmt = n => String(n).padStart(2, '0');
    const dEl = document.getElementById('cdDays');
    const hEl = document.getElementById('cdHours');
    const mEl = document.getElementById('cdMins');
    const sEl = document.getElementById('cdSecs');
    if (dEl) dEl.textContent = fmt(days);
    if (hEl) hEl.textContent = fmt(hours);
    if (mEl) mEl.textContent = fmt(mins);
    if (sEl) sEl.textContent = fmt(secs);
  }
  update();
  setInterval(update, 1000);
}

// ── Intersection Observer (Scroll Animations) ──
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('[data-animate]').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });
}

// Staggered grid items
function initGridStagger() {
  const grids = ['.services__grid', '.packages__grid', '.why-us__grid', '.steps'];
  grids.forEach(selector => {
    const container = document.querySelector(selector);
    if (!container) return;
    const children = container.children;
    Array.from(children).forEach((child, i) => {
      child.style.transitionDelay = `${i * 70}ms`;
    });
  });
}

// ── Counter Animation ──
function animateCounters() {
  const counters = document.querySelectorAll('.why-us__stat strong');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const text = el.textContent;
        const num = parseFloat(text);
        const suffix = text.replace(/[\d.]/g, '');
        let current = 0;
        const step = num / 40;
        const timer = setInterval(() => {
          current = Math.min(current + step, num);
          el.textContent = (Number.isInteger(num) ? Math.floor(current) : current.toFixed(1)) + suffix;
          if (current >= num) clearInterval(timer);
        }, 30);
        observer.unobserve(el);
      }
    });
  }, { threshold: .5 });
  counters.forEach(el => observer.observe(el));
}

// ── Nav Active Link on Scroll ──
function initActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 120) {
        current = section.getAttribute('id');
      }
    });
    document.querySelectorAll('.nav__link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) link.classList.add('active');
    });
  }, { passive: true });
}

const navLinkActiveStyle = document.createElement('style');
navLinkActiveStyle.textContent = `.nav__link.active{color:var(--navy)!important;background:var(--gray-100);}`;
document.head.appendChild(navLinkActiveStyle);

// ── Keyboard navigation ──
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeSearch();
    closeBookingModal();
    closeCart();
  }
});

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initGridStagger();
  initTestimonials();
  initCountdown();
  animateCounters();
  initActiveNavLink();
  updateCartUI();
});
