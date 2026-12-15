// Aurelia Grand Resort, Goa — Main App Controller, Scroll-Synced Motion & Guest Portal

(function () {
  const ICONS = {
    wifi: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
    sparkles: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
    car: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>',
    plane: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    utensils: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    shirt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    dumbbell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
  };

  let toastTimer = null;
  window.showToast = function (msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3800);
  };

  window.HotelApp = {
    state: null,
    revealObserver: null,

    init() {
      this.state = window.loadHotelState();
      this.syncBranding();
      this.renderFacilities();
      this.initHeroSlideshow();
      this.initStoryScrollTour();
      this.bindNavigationAndModals();
      this.bindGuestSelfService();
      this.initScrollEffects();

      window.HotelBooking.init(this.state);
      window.HotelOwner.init(this.state);

      this.tagStaticReveals();
      this.observeReveals(document);
    },

    syncBranding() {
      const s = this.state.settings;
      document.getElementById('hdr-hotel-name').textContent = s.hotelName;
      document.getElementById('ftr-hotel-name').textContent = s.hotelName;
      document.getElementById('ftr-address').textContent = s.address;
      document.getElementById('ftr-contact').textContent = `Concierge: ${s.phone} · ${s.email}`;
      document.getElementById('contact-address-line').textContent = `${s.address} · ${s.phone}`;
      document.getElementById('policy-checkin').textContent = s.checkInTime;
      document.getElementById('policy-checkout').textContent = s.checkOutTime;
      const utilAddr = document.getElementById('util-address');
      const utilPhone = document.getElementById('util-phone');
      if (utilAddr) utilAddr.textContent = s.address;
      if (utilPhone) utilPhone.textContent = `24/7 Concierge: ${s.phone}`;
    },

    initHeroSlideshow() {
      const slides = window.DEFAULT_HOTEL_DATA.heroSlides || [];
      const wrap = document.getElementById('hero-slideshow');
      const dotsWrap = document.getElementById('hero-slide-dots');
      const captionEl = document.getElementById('hero-slide-caption');
      if (!wrap || !slides.length) return;

      wrap.innerHTML = slides.map((s, i) => `
        <img src="${s.image}" onerror="this.onerror=null;this.src='${s.fallback}';" alt="${s.caption}" class="hero-bg ${i === 0 ? 'active' : ''}" />
      `).join('');

      dotsWrap.innerHTML = slides.map((s, i) => `
        <button type="button" class="slide-dot ${i === 0 ? 'active' : ''}" data-hero-dot="${i}" aria-label="${s.caption}"></button>
      `).join('');

      let current = 0;
      const imgs = wrap.querySelectorAll('.hero-bg');
      const dots = dotsWrap.querySelectorAll('.slide-dot');

      const goToSlide = (idx) => {
        current = ((idx % slides.length) + slides.length) % slides.length;
        imgs.forEach((im, i) => im.classList.toggle('active', i === current));
        dots.forEach((dt, i) => dt.classList.toggle('active', i === current));
        if (captionEl) captionEl.textContent = slides[current].caption;
      };

      dots.forEach((d) => {
        d.addEventListener('click', () => goToSlide(Number(d.dataset.heroDot)));
      });

      setInterval(() => goToSlide(current + 1), 5200);
      this.setHeroSlide = goToSlide;
    },

    initStoryScrollTour() {
      const chapters = window.DEFAULT_HOTEL_DATA.storyChapters || [];
      const chWrap = document.getElementById('story-chapters');
      const imgWrap = document.getElementById('story-images');
      const badgeEl = document.getElementById('story-active-badge');
      const numEl = document.getElementById('story-active-num');
      const titleEl = document.getElementById('story-active-title');
      if (!chWrap || !imgWrap || !chapters.length) return;

      chWrap.innerHTML = chapters.map((c, i) => `
        <article class="story-chapter ${i === 0 ? 'active' : ''}" data-story-idx="${i}">
          <span class="story-chapter-num">${c.num} · ${c.eyebrow}</span>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
        </article>
      `).join('');

      imgWrap.innerHTML = chapters.map((c, i) => `
        <img src="${c.image}" onerror="this.onerror=null;this.src='${c.fallback}';" alt="${c.title}" class="story-img ${i === 0 ? 'active' : ''}" />
      `).join('');

      const chEls = chWrap.querySelectorAll('.story-chapter');
      const imgEls = imgWrap.querySelectorAll('.story-img');
      let activeIdx = 0;

      const activateChapter = (idx) => {
        if (idx === activeIdx && chEls[idx]?.classList.contains('active')) return;
        activeIdx = idx;
        chEls.forEach((el, i) => el.classList.toggle('active', i === idx));
        imgEls.forEach((el, i) => el.classList.toggle('active', i === idx));
        const ch = chapters[idx];
        if (ch) {
          badgeEl.textContent = ch.badge;
          numEl.textContent = `${ch.num} / 0${chapters.length}`;
          titleEl.textContent = ch.title;
        }
      };

      chEls.forEach((el, i) => {
        el.addEventListener('click', () => activateChapter(i));
      });

      if ('IntersectionObserver' in window) {
        const storyObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateChapter(Number(entry.target.dataset.storyIdx));
            }
          });
        }, { rootMargin: '-38% 0px -38% 0px', threshold: 0.1 });

        chEls.forEach((el) => storyObs.observe(el));
      }
    },

    initScrollEffects() {
      const header = document.querySelector('.site-header');
      const progressBar = document.getElementById('scroll-progress-bar');
      const heroSlideshow = document.getElementById('hero-slideshow');
      const floatingDock = document.getElementById('floating-dock');

      let ticking = false;
      const updateOnScroll = () => {
        const scrollY = window.scrollY || window.pageYOffset;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (progressBar) {
          progressBar.style.width = `${Math.min(100, (scrollY / maxScroll) * 100)}%`;
        }
        if (header) {
          header.classList.toggle('is-scrolled', scrollY > 36);
        }
        if (floatingDock) {
          floatingDock.classList.toggle('visible', scrollY > 480);
        }
        if (heroSlideshow && scrollY < 750) {
          heroSlideshow.style.transform = `translate3d(0, ${scrollY * 0.16}px, 0)`;
        }
        ticking = false;
      };

      window.addEventListener('scroll', () => {
        if (!ticking) {
          window.requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      }, { passive: true });

      document.getElementById('btn-scroll-top')?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.getElementById('btn-float-reserve')?.addEventListener('click', () => {
        window.HotelBooking.startBooking(this.state.rooms[0].id);
      });
    },

    tagStaticReveals() {
      document.querySelectorAll('.section-header, .highlight-item, .facility-card, .need-card, .portal-split > .card, .policies-grid > .card').forEach((el, idx) => {
        el.setAttribute('data-reveal', '');
        el.style.transitionDelay = `${(idx % 4) * 70}ms`;
      });
    },

    observeReveals(root) {
      const targets = (root || document).querySelectorAll('[data-reveal]');
      if (!('IntersectionObserver' in window)) {
        targets.forEach((t) => t.classList.add('revealed'));
        return;
      }
      if (!this.revealObserver) {
        this.revealObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              this.revealObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      }
      targets.forEach((t) => this.revealObserver.observe(t));
    },

    renderFacilities() {
      const featEl = document.getElementById('facilities-featured');
      featEl.innerHTML = window.DEFAULT_HOTEL_DATA.facilities.map((f) => `
        <article class="facility-card">
          <img src="${f.image}" onerror="this.onerror=null;this.src='${f.fallbackImage || 'assets/images/facility-spa.svg'}';" alt="${f.title}" />
          <div class="facility-card-body">
            <span class="badge badge-dark" style="align-self:flex-start;">${f.badge}</span>
            <h3>${f.title}</h3>
            <div class="facility-hours">Open Daily · ${f.hours}</div>
            <p style="font-size:0.9rem; color:var(--text-muted);">${f.desc}</p>
          </div>
        </article>
      `).join('');

      const needsEl = document.getElementById('basic-needs-grid');
      needsEl.innerHTML = window.DEFAULT_HOTEL_DATA.basicNeeds.map((n) => `
        <div class="need-card">
          <div class="need-icon">${ICONS[n.icon] || ''}</div>
          <h4>${n.title}</h4>
          <p>${n.desc}</p>
        </div>
      `).join('');
    },

    bindNavigationAndModals() {
      const custView = document.getElementById('customer-view');
      const ownerView = document.getElementById('owner-view');
      const custLinks = document.getElementById('customer-nav-links');
      const toggleBtn = document.getElementById('btn-toggle-owner');
      const floatingDock = document.getElementById('floating-dock');

      const showCustomer = () => {
        ownerView.classList.add('hidden');
        custView.classList.remove('hidden');
        custLinks.classList.remove('hidden');
        toggleBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Owner Console';
      };

      const showOwner = () => {
        custView.classList.add('hidden');
        ownerView.classList.remove('hidden');
        custLinks.classList.add('hidden');
        floatingDock?.classList.remove('visible');
        toggleBtn.textContent = 'Guest Website';
        if (window.HotelOwner.unlocked) {
          window.HotelOwner.renderDashboard();
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      toggleBtn.addEventListener('click', () => {
        if (ownerView.classList.contains('hidden')) showOwner();
        else showCustomer();
      });

      document.getElementById('btn-back-to-site').addEventListener('click', showCustomer);
      document.getElementById('brand-link').addEventListener('click', showCustomer);

      document.getElementById('btn-header-book').addEventListener('click', () => {
        showCustomer();
        window.HotelBooking.startBooking(this.state.rooms[0].id);
      });

      document.addEventListener('click', (e) => {
        const closeTarget = e.target.closest('[data-close-modal]');
        if (closeTarget) {
          document.getElementById(closeTarget.dataset.closeModal).classList.add('hidden');
          return;
        }
        if (e.target.classList.contains('modal-backdrop')) {
          e.target.classList.add('hidden');
        }
      });
    },

    bindGuestSelfService() {
      document.getElementById('lookup-booking-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const ref = document.getElementById('lookup-ref-input').value.trim().toUpperCase();
        this.lookupBooking(ref);
      });

      document.querySelectorAll('.sample-ref-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.getElementById('lookup-ref-input').value = btn.dataset.ref;
          this.lookupBooking(btn.dataset.ref);
        });
      });

      document.getElementById('guest-request-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const ref = document.getElementById('req-ref').value.trim().toUpperCase();
        const guestName = document.getElementById('req-guest').value.trim();
        const category = document.getElementById('req-category').value;
        const notes = document.getElementById('req-notes').value.trim();

        const req = {
          id: `REQ-${Math.floor(100 + Math.random() * 900)}`,
          bookingRef: ref,
          guestName,
          roomName: '',
          category,
          notes,
          status: 'Pending',
          createdAt: `${window.formatDateISO(new Date())} ${new Date().toTimeString().slice(0, 5)}`
        };

        this.state.requests.unshift(req);
        window.saveHotelState(this.state);
        if (window.HotelOwner.unlocked) window.HotelOwner.renderDashboard();
        e.target.reset();
        window.showToast(`Request ${req.id} sent to housekeeping & front desk!`);
      });

      document.getElementById('contact-inquiry-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('inq-name').value.trim();
        const email = document.getElementById('inq-email').value.trim();
        const message = document.getElementById('inq-message').value.trim();

        this.state.inquiries.unshift({
          id: `INQ-${Date.now()}`,
          name,
          email,
          message,
          createdAt: window.formatDateISO(new Date())
        });
        window.saveHotelState(this.state);
        if (window.HotelOwner.unlocked) window.HotelOwner.renderDashboard();
        e.target.reset();
        window.showToast('Dhanyawad! Your message has been delivered to our front desk.');
      });
    },

    lookupBooking(ref) {
      const box = document.getElementById('lookup-booking-result');
      const b = this.state.bookings.find((x) => x.ref.toUpperCase() === ref.toUpperCase());
      if (!b) {
        box.innerHTML = `<div class="booking-found-box" style="color:var(--danger);">No reservation found matching <strong>${window.HotelBooking.escapeHtml(ref)}</strong>.</div>`;
        return;
      }

      const esc = window.HotelBooking.escapeHtml;
      box.innerHTML = `
        <div class="booking-found-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <strong>${esc(b.ref)} · ${esc(b.guestName)}</strong>
            <span class="badge ${b.status === 'Cancelled' ? 'badge-sold' : 'badge-avail'}">${esc(b.status)}</span>
          </div>
          <div class="kv-list">
            <div><span>Room</span><strong>${esc(b.roomName)}</strong></div>
            <div><span>Dates</span><strong>${b.checkIn} → ${b.checkOut}</strong></div>
            <div><span>Total (INR)</span><strong>${window.HotelBooking.formatMoney(b.totalAmount)}</strong></div>
            <div><span>Payment</span><strong>${esc(b.paymentStatus)} (${esc(b.paymentMethod)})</strong></div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
            <button type="button" class="btn btn-outline btn-sm" id="mb-view-receipt">View / Print Receipt</button>
            <button type="button" class="btn btn-dark btn-sm" id="mb-prefill-req">Request Room Service</button>
            ${b.status === 'Confirmed' ? `<button type="button" class="btn btn-danger btn-sm" id="mb-cancel-booking">Cancel Reservation</button>` : ''}
          </div>
        </div>
      `;

      document.getElementById('mb-view-receipt').addEventListener('click', () => {
        document.getElementById('receipt-modal-body').innerHTML = `
          ${window.HotelBooking.buildReceiptHtml(b)}
          <div class="no-print" style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
            <button type="button" class="btn btn-outline" onclick="window.print()">Print / Save PDF</button>
            <button type="button" class="btn btn-primary" data-close-modal="receipt-modal">Close</button>
          </div>
        `;
        document.getElementById('receipt-modal').classList.remove('hidden');
      });

      document.getElementById('mb-prefill-req').addEventListener('click', () => {
        document.getElementById('req-ref').value = b.ref;
        document.getElementById('req-guest').value = b.guestName;
        document.getElementById('req-notes').focus();
      });

      const cancelBtn = document.getElementById('mb-cancel-booking');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          b.status = 'Cancelled';
          window.saveHotelState(this.state);
          window.HotelBooking.renderRooms();
          this.lookupBooking(b.ref);
          window.showToast(`Reservation ${b.ref} cancelled. Room availability updated.`);
        });
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.HotelApp.init();
  });
})();
