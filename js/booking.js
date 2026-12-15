// Aurelia Grand Hotel — Room Availability, Filtering, Booking & Payment Checkout

(function () {
  window.HotelBooking = {
    state: null,
    search: {
      checkIn: '',
      checkOut: '',
      adults: 2,
      children: 0,
      promoCode: '',
      category: 'All'
    },
    draft: null,

    init(appState) {
      this.state = appState;
      const today = window.formatDateISO(new Date());
      const tomorrow = window.addDaysISO(today, 1);

      const inEl = document.getElementById('search-checkin');
      const outEl = document.getElementById('search-checkout');
      inEl.min = today;
      inEl.value = today;
      outEl.min = tomorrow;
      outEl.value = window.addDaysISO(today, 2);

      this.search.checkIn = inEl.value;
      this.search.checkOut = outEl.value;

      inEl.addEventListener('change', () => {
        const minOut = window.addDaysISO(inEl.value, 1);
        outEl.min = minOut;
        if (outEl.value <= inEl.value) {
          outEl.value = minOut;
        }
      });

      document.getElementById('availability-form').addEventListener('submit', (e) => {
        e.preventDefault();
        this.applySearchFromForm();
      });

      document.getElementById('room-category-filters').addEventListener('click', (e) => {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        document.querySelectorAll('#room-category-filters .pill-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.search.category = btn.dataset.cat;
        this.renderRooms();
      });

      this.renderRooms();
      this.updateSearchStrip();
    },

    applySearchFromForm() {
      const checkIn = document.getElementById('search-checkin').value;
      const checkOut = document.getElementById('search-checkout').value;
      const adults = Number(document.getElementById('search-adults').value);
      const children = Number(document.getElementById('search-children').value);
      const promoCode = document.getElementById('search-promo').value.trim().toUpperCase();

      if (!checkIn || !checkOut || checkIn >= checkOut) {
        window.showToast('Check-out date must be after check-in date.');
        return;
      }

      this.search.checkIn = checkIn;
      this.search.checkOut = checkOut;
      this.search.adults = adults;
      this.search.children = children;
      this.search.promoCode = promoCode;

      this.updateSearchStrip();
      this.renderRooms();

      const roomsSection = document.getElementById('rooms');
      if (roomsSection) roomsSection.scrollIntoView({ behavior: 'smooth' });

      if (promoCode && !window.DEFAULT_HOTEL_DATA.promoCodes[promoCode]) {
        window.showToast('Promo code not recognized. Try WELCOME10 or LONGSTAY15.');
      } else {
        window.showToast(`Live availability updated for ${window.diffNights(checkIn, checkOut)} night(s).`);
      }
    },

    updateSearchStrip() {
      const nights = window.diffNights(this.search.checkIn, this.search.checkOut);
      const guests = this.search.adults + this.search.children;
      const strip = document.getElementById('availability-status-text');
      const promo = window.DEFAULT_HOTEL_DATA.promoCodes[this.search.promoCode];
      const promoNote = promo ? ` · Promo applied: ${promo.label}` : '';
      strip.innerHTML = `Showing live availability for <strong>${this.search.checkIn}</strong> to <strong>${this.search.checkOut}</strong> (${nights} night${nights > 1 ? 's' : ''}) · ${guests} guest${guests > 1 ? 's' : ''}${promoNote}`;
    },

    formatMoney(amount) {
      const sym = this.state.settings.currencySymbol || '₹';
      const num = Math.round(Number(amount) * 100) / 100;
      const hasDecimals = Math.abs(num % 1) > 0.001;
      return `${sym}${num.toLocaleString('en-IN', {
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: hasDecimals ? 2 : 0
      })}`;
    },

    renderRooms() {
      const grid = document.getElementById('rooms-grid');
      const nights = Math.max(1, window.diffNights(this.search.checkIn, this.search.checkOut));
      const rooms = this.state.rooms.filter((r) => {
        if (this.search.category !== 'All' && r.category !== this.search.category) return false;
        return true;
      });

      grid.innerHTML = rooms.map((room) => {
        const avail = window.getRoomAvailability(this.state, room.id, this.search.checkIn, this.search.checkOut);
        const fitsGuests = this.search.adults <= room.maxAdults && (this.search.adults + this.search.children) <= (room.maxAdults + room.maxChildren);

        let availBadge = `<span class="badge badge-avail">${avail} room${avail === 1 ? '' : 's'} available</span>`;
        if (avail === 0) {
          availBadge = `<span class="badge badge-sold">Sold Out for Dates</span>`;
        } else if (avail <= 2) {
          availBadge = `<span class="badge badge-low">Only ${avail} left</span>`;
        }

        const totalEst = room.pricePerNight * nights;
        const capacityNote = !fitsGuests
          ? `<span class="badge badge-low" style="margin-top:4px;">Max ${room.maxAdults} adults, ${room.maxChildren} kids</span>`
          : '';

        const gallery = (room.gallery && room.gallery.length) ? room.gallery : [room.image];
        return `
          <article class="room-card" data-reveal data-room-card="${room.id}">
            <div class="room-media" data-room-detail="${room.id}">
              <img src="${this.escapeHtml(gallery[0])}" onerror="this.onerror=null;this.src='${this.escapeHtml(room.fallbackImage || 'assets/images/room-classic.svg')}';" alt="${this.escapeHtml(room.name)}" class="room-card-img" />
              <div class="room-badges">
                <span class="badge badge-dark">${this.escapeHtml(room.category)}</span>
                ${availBadge}
              </div>
              <div class="room-gallery-dots">
                ${gallery.map((g, idx) => `<button type="button" class="room-gal-dot ${idx === 0 ? 'active' : ''}" data-gal-idx="${idx}" aria-label="View photo ${idx + 1}"></button>`).join('')}
              </div>
              <span class="room-photo-hint">View Suite &rarr;</span>
            </div>
            <div class="room-body">
              <div class="room-title-row">
                <div>
                  <h3>${this.escapeHtml(room.name)}</h3>
                  <span class="room-view-sub">${this.escapeHtml(room.view)}</span>
                  ${capacityNote}
                </div>
                <div class="room-price">
                  <strong>${this.formatMoney(room.pricePerNight)}</strong>
                  <span>per night · ${this.formatMoney(totalEst)} / ${nights}n</span>
                </div>
              </div>
              <div class="room-specs">
                <span class="room-spec-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                  ${room.sizeSqFt} sq ft
                </span>
                <span class="room-spec-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 18v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"/><path d="M4 11V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M2 18h20"/></svg>
                  ${this.escapeHtml(room.bedType)}
                </span>
                <span class="room-spec-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>
                  Up to ${room.maxAdults}A, ${room.maxChildren}C
                </span>
              </div>
              <p class="room-desc">${this.escapeHtml(room.shortDesc)}</p>
              <div class="amenity-list-clean">
                ${room.amenities.slice(0, 4).map((a) => `
                  <span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
                    ${this.escapeHtml(a)}
                  </span>
                `).join('')}
              </div>
              <div class="room-footer">
                <button type="button" class="btn btn-outline btn-sm" data-room-detail="${room.id}">Suite Details</button>
                <button type="button" class="btn btn-primary btn-sm" data-book-room="${room.id}" ${avail === 0 ? 'disabled' : ''}>
                  ${avail === 0 ? 'Sold Out' : 'Reserve Room'}
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');

      grid.querySelectorAll('[data-room-detail]').forEach((el) => {
        el.addEventListener('click', (e) => {
          if (e.target.closest('.room-gal-dot')) return;
          this.openRoomDetailModal(el.dataset.roomDetail);
        });
      });
      grid.querySelectorAll('[data-book-room]').forEach((el) => {
        el.addEventListener('click', () => this.startBooking(el.dataset.bookRoom));
      });
      this.bindRoomCardGalleries(grid);
      if (window.HotelApp && window.HotelApp.observeReveals) {
        window.HotelApp.observeReveals(grid);
      }
    },

    bindRoomCardGalleries(grid) {
      grid.querySelectorAll('[data-room-card]').forEach((card) => {
        const room = this.state.rooms.find((r) => r.id === card.dataset.roomCard);
        if (!room) return;
        const gallery = (room.gallery && room.gallery.length) ? room.gallery : [room.image];
        const imgEl = card.querySelector('.room-card-img');
        const dots = card.querySelectorAll('.room-gal-dot');
        let idx = 0;
        let timer = null;

        const setSlide = (nextIdx) => {
          idx = nextIdx % gallery.length;
          imgEl.style.opacity = '0.35';
          setTimeout(() => {
            imgEl.src = gallery[idx];
            imgEl.style.opacity = '1';
          }, 140);
          dots.forEach((d, i) => d.classList.toggle('active', i === idx));
        };

        dots.forEach((dot) => {
          dot.addEventListener('click', (e) => {
            e.stopPropagation();
            setSlide(Number(dot.dataset.galIdx));
          });
        });

        card.addEventListener('mouseenter', () => {
          if (gallery.length < 2) return;
          clearInterval(timer);
          timer = setInterval(() => setSlide(idx + 1), 1800);
        });
        card.addEventListener('mouseleave', () => {
          clearInterval(timer);
        });
      });
    },

    openRoomDetailModal(roomId) {
      const room = this.state.rooms.find((r) => r.id === roomId);
      if (!room) return;
      const avail = window.getRoomAvailability(this.state, room.id, this.search.checkIn, this.search.checkOut);
      document.getElementById('rd-title').textContent = room.name;
      document.getElementById('rd-body').innerHTML = `
        <img src="${this.escapeHtml(room.image)}" alt="${this.escapeHtml(room.name)}" style="width:100%; max-height:360px; object-fit:cover; border-radius:12px; margin-bottom:18px;" />
        <div class="kv-list" style="background:var(--surface-soft); padding:16px; border-radius:10px;">
          <div><span>Nightly Rate</span><strong>${this.formatMoney(room.pricePerNight)} / night</strong></div>
          <div><span>Availability (${this.search.checkIn} → ${this.search.checkOut})</span><strong>${avail} of ${room.totalUnits} rooms ready</strong></div>
          <div><span>Size &amp; Bed</span><strong>${room.sizeSqFt} sq ft · ${this.escapeHtml(room.bedType)}</strong></div>
          <div><span>Max Occupancy</span><strong>${room.maxAdults} Adults, ${room.maxChildren} Children</strong></div>
        </div>
        <p style="margin:14px 0; color:var(--text-muted);">${this.escapeHtml(room.shortDesc)}</p>
        <h4 style="margin-bottom:10px;">Included Room Amenities &amp; Everyday Needs</h4>
        <div class="amenity-chips" style="margin-bottom:20px;">
          ${room.amenities.map((a) => `<span class="chip">${this.escapeHtml(a)}</span>`).join('')}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-outline" data-close-modal="room-detail-modal">Close</button>
          <button type="button" class="btn btn-primary" id="rd-book-btn" ${avail === 0 ? 'disabled' : ''}>
            ${avail === 0 ? 'Sold Out for Selected Dates' : 'Reserve This Room'}
          </button>
        </div>
      `;
      document.getElementById('room-detail-modal').classList.remove('hidden');
      const bookBtn = document.getElementById('rd-book-btn');
      if (bookBtn && avail > 0) {
        bookBtn.addEventListener('click', () => {
          document.getElementById('room-detail-modal').classList.add('hidden');
          this.startBooking(room.id);
        });
      }
    },

    startBooking(roomId, isWalkIn = false) {
      const room = this.state.rooms.find((r) => r.id === roomId) || this.state.rooms[0];
      const checkIn = this.search.checkIn || window.formatDateISO(new Date());
      const checkOut = this.search.checkOut || window.addDaysISO(checkIn, 2);

      this.draft = {
        step: 1,
        isWalkIn,
        roomId: room.id,
        checkIn,
        checkOut,
        adults: Math.min(this.search.adults, room.maxAdults),
        children: Math.min(this.search.children, room.maxChildren),
        addons: [],
        promoCode: this.search.promoCode || '',
        guestName: '',
        guestEmail: '',
        guestPhone: '',
        guestCountry: 'India',
        arrivalTime: '14:00',
        specialRequests: '',
        paymentMethodTab: 'upi',
        confirmedBooking: null
      };

      document.getElementById('bm-title').textContent = isWalkIn ? 'New Walk-In / Phone Reservation' : 'Complete Your Reservation';
      document.getElementById('booking-modal').classList.remove('hidden');
      this.renderBookingStep();
    },

    calculateDraftTotals() {
      const d = this.draft;
      const room = this.state.rooms.find((r) => r.id === d.roomId);
      const nights = Math.max(1, window.diffNights(d.checkIn, d.checkOut));
      const roomSubtotal = room.pricePerNight * nights;

      let addonsTotal = 0;
      d.addons.forEach((aid) => {
        const ad = window.DEFAULT_HOTEL_DATA.addons.find((a) => a.id === aid);
        if (ad) {
          addonsTotal += ad.per === 'night' ? ad.price * nights : ad.price;
        }
      });

      let discountAmount = 0;
      const promo = window.DEFAULT_HOTEL_DATA.promoCodes[(d.promoCode || '').toUpperCase()];
      if (promo && nights >= promo.minNights) {
        discountAmount = Math.round((roomSubtotal * (promo.discountPct / 100)) * 100) / 100;
      }

      const taxable = Math.max(0, roomSubtotal - discountAmount + addonsTotal);
      const taxPct = Number(this.state.settings.taxRate ?? 0.12);
      const cityFee = Number(this.state.settings.cityFeePerNight ?? 0) * nights;
      const taxesAndFees = Math.round((taxable * taxPct + cityFee) * 100) / 100;
      const totalAmount = Math.round((taxable + taxesAndFees) * 100) / 100;

      return { room, nights, roomSubtotal, addonsTotal, discountAmount, taxesAndFees, totalAmount, promo };
    },

    renderSummarySidebar(calc) {
      const d = this.draft;
      const avail = window.getRoomAvailability(this.state, calc.room.id, d.checkIn, d.checkOut);
      return `
        <aside class="summary-box">
          <img src="${this.escapeHtml(calc.room.image)}" alt="${this.escapeHtml(calc.room.name)}" style="width:100%; height:130px; object-fit:cover; border-radius:8px; margin-bottom:12px;" />
          <h4 style="font-family:var(--font-serif); margin-bottom:4px;">${this.escapeHtml(calc.room.name)}</h4>
          <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:12px;">
            ${d.checkIn} → ${d.checkOut} (${calc.nights} night${calc.nights > 1 ? 's' : ''}) · ${avail} left
          </p>
          <div class="summary-line">
            <span>Room (${calc.nights} × ${this.formatMoney(calc.room.pricePerNight)})</span>
            <span>${this.formatMoney(calc.roomSubtotal)}</span>
          </div>
          ${calc.addonsTotal > 0 ? `<div class="summary-line"><span>Selected Add-Ons</span><span>${this.formatMoney(calc.addonsTotal)}</span></div>` : ''}
          ${calc.discountAmount > 0 ? `<div class="summary-line" style="color:var(--success);"><span>Promo (${this.escapeHtml(d.promoCode.toUpperCase())})</span><span>-${this.formatMoney(calc.discountAmount)}</span></div>` : ''}
          <div class="summary-line">
            <span>GST (${Math.round((this.state.settings.taxRate ?? 0.12) * 100)}%)</span>
            <span>${this.formatMoney(calc.taxesAndFees)}</span>
          </div>
          <div class="summary-total">
            <span>Total (INR)</span>
            <span>${this.formatMoney(calc.totalAmount)}</span>
          </div>
        </aside>
      `;
    },

    renderBookingStep() {
      const d = this.draft;
      const body = document.getElementById('bm-body');

      if (d.step === 4 && d.confirmedBooking) {
        body.innerHTML = `
          <div class="stepper no-print">
            <div class="step-item done">1. Stay &amp; Add-Ons</div>
            <div class="step-item done">2. Guest Info</div>
            <div class="step-item done">3. Payment</div>
            <div class="step-item active">4. Confirmed</div>
          </div>
          ${this.buildReceiptHtml(d.confirmedBooking)}
          <div class="no-print" style="display:flex; justify-content:space-between; gap:10px; margin-top:18px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline" onclick="window.print()">Print / Save Receipt PDF</button>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn btn-dark" id="bm-goto-mybooking">Manage in My Booking</button>
              <button type="button" class="btn btn-primary" data-close-modal="booking-modal">Done</button>
            </div>
          </div>
        `;
        document.getElementById('bm-goto-mybooking').addEventListener('click', () => {
          document.getElementById('booking-modal').classList.add('hidden');
          if (!d.isWalkIn) {
            document.getElementById('lookup-ref-input').value = d.confirmedBooking.ref;
            window.HotelApp.lookupBooking(d.confirmedBooking.ref);
            document.getElementById('my-booking').scrollIntoView({ behavior: 'smooth' });
          }
        });
        return;
      }

      const calc = this.calculateDraftTotals();
      const stepperHtml = `
        <div class="stepper">
          <div class="step-item ${d.step === 1 ? 'active' : d.step > 1 ? 'done' : ''}">1. Stay &amp; Add-Ons</div>
          <div class="step-item ${d.step === 2 ? 'active' : d.step > 2 ? 'done' : ''}">2. Guest Info</div>
          <div class="step-item ${d.step === 3 ? 'active' : d.step > 3 ? 'done' : ''}">3. Payment</div>
          <div class="step-item">4. Confirmed</div>
        </div>
      `;

      if (d.step === 1) {
        const roomOptions = this.state.rooms.map((r) => {
          const av = window.getRoomAvailability(this.state, r.id, d.checkIn, d.checkOut);
          return `<option value="${r.id}" ${r.id === d.roomId ? 'selected' : ''} ${av === 0 ? 'disabled' : ''}>${this.escapeHtml(r.name)} (${this.formatMoney(r.pricePerNight)}/n · ${av} left)</option>`;
        }).join('');

        body.innerHTML = `
          ${stepperHtml}
          <div class="checkout-layout">
            <div>
              <h4 style="margin-bottom:12px;">Dates, Room &amp; Guests</h4>
              <div class="form-grid-2" style="margin-bottom:14px;">
                <div class="field">
                  <label>Room Category</label>
                  <select id="b-room">${roomOptions}</select>
                </div>
                <div class="field">
                  <label>Promo Code</label>
                  <input type="text" id="b-promo" value="${this.escapeHtml(d.promoCode)}" placeholder="WELCOME10 / LONGSTAY15" />
                </div>
                <div class="field">
                  <label>Check-In</label>
                  <input type="date" id="b-checkin" value="${d.checkIn}" min="${window.formatDateISO(new Date())}" />
                </div>
                <div class="field">
                  <label>Check-Out</label>
                  <input type="date" id="b-checkout" value="${d.checkOut}" min="${window.addDaysISO(d.checkIn, 1)}" />
                </div>
                <div class="field">
                  <label>Adults</label>
                  <input type="number" id="b-adults" min="1" max="${calc.room.maxAdults}" value="${d.adults}" />
                </div>
                <div class="field">
                  <label>Children</label>
                  <input type="number" id="b-children" min="0" max="${calc.room.maxChildren}" value="${d.children}" />
                </div>
              </div>

              <h4 style="margin:18px 0 10px;">Enhance Your Stay (Optional Add-Ons)</h4>
              ${window.DEFAULT_HOTEL_DATA.addons.map((ad) => {
                const checked = d.addons.includes(ad.id) ? 'checked' : '';
                return `
                  <label class="addon-row">
                    <div>
                      <strong>${this.escapeHtml(ad.name)}</strong>
                      <div style="font-size:0.8rem; color:var(--text-muted);">${this.escapeHtml(ad.desc)}</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px; white-space:nowrap;">
                      <strong>+${this.formatMoney(ad.price)}/${ad.per}</strong>
                      <input type="checkbox" class="b-addon-cb" value="${ad.id}" ${checked} />
                    </div>
                  </label>
                `;
              }).join('')}

              <div style="display:flex; justify-content:flex-end; margin-top:16px;">
                <button type="button" class="btn btn-primary" id="b-step1-next">Continue to Guest Details →</button>
              </div>
            </div>
            ${this.renderSummarySidebar(calc)}
          </div>
        `;

        const syncStep1 = () => {
          d.roomId = document.getElementById('b-room').value;
          d.checkIn = document.getElementById('b-checkin').value;
          d.checkOut = document.getElementById('b-checkout').value;
          if (d.checkOut <= d.checkIn) d.checkOut = window.addDaysISO(d.checkIn, 1);
          d.adults = Math.max(1, Number(document.getElementById('b-adults').value));
          d.children = Math.max(0, Number(document.getElementById('b-children').value));
          d.promoCode = document.getElementById('b-promo').value.trim().toUpperCase();
          d.addons = Array.from(document.querySelectorAll('.b-addon-cb:checked')).map((el) => el.value);
          this.renderBookingStep();
        };

        ['b-room', 'b-checkin', 'b-checkout', 'b-adults', 'b-children', 'b-promo'].forEach((id) => {
          document.getElementById(id).addEventListener('change', syncStep1);
        });
        document.querySelectorAll('.b-addon-cb').forEach((cb) => cb.addEventListener('change', syncStep1));

        document.getElementById('b-step1-next').addEventListener('click', () => {
          const av = window.getRoomAvailability(this.state, d.roomId, d.checkIn, d.checkOut);
          if (av <= 0) {
            window.showToast('Selected room is sold out for those dates. Please pick another room or date.');
            return;
          }
          d.step = 2;
          this.renderBookingStep();
        });
        return;
      }

      if (d.step === 2) {
        body.innerHTML = `
          ${stepperHtml}
          <div class="checkout-layout">
            <form id="b-step2-form">
              <h4 style="margin-bottom:12px;">Primary Guest Information</h4>
              <div class="form-grid-2" style="margin-bottom:12px;">
                <div class="field">
                  <label>Full Name *</label>
                  <input type="text" id="g-name" required value="${this.escapeHtml(d.guestName)}" placeholder="e.g. Aarav Sharma" />
                </div>
                <div class="field">
                  <label>Email Address *</label>
                  <input type="email" id="g-email" required value="${this.escapeHtml(d.guestEmail)}" placeholder="aarav@example.in" />
                </div>
                <div class="field">
                  <label>Mobile / WhatsApp *</label>
                  <input type="tel" id="g-phone" required value="${this.escapeHtml(d.guestPhone)}" placeholder="+91 98201 12345" />
                </div>
                <div class="field">
                  <label>Country / State</label>
                  <input type="text" id="g-country" value="${this.escapeHtml(d.guestCountry)}" />
                </div>
                <div class="field">
                  <label>Estimated Arrival Time</label>
                  <select id="g-arrival">
                    <option value="12:00" ${d.arrivalTime === '12:00' ? 'selected' : ''}>12:00 PM (Early Request)</option>
                    <option value="14:00" ${d.arrivalTime === '14:00' ? 'selected' : ''}>2:00 PM (Standard Check-In)</option>
                    <option value="18:00" ${d.arrivalTime === '18:00' ? 'selected' : ''}>6:00 PM</option>
                    <option value="21:00" ${d.arrivalTime === '21:00' ? 'selected' : ''}>9:00 PM or Later</option>
                  </select>
                </div>
              </div>
              <div class="field" style="margin-bottom:16px;">
                <label>Special Requests (Extra pillows, high floor, dietary needs, baby crib)</label>
                <textarea id="g-requests" rows="3" placeholder="Let us know any preferences...">${this.escapeHtml(d.specialRequests)}</textarea>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <button type="button" class="btn btn-outline" id="b-step2-back">← Back</button>
                <button type="submit" class="btn btn-primary">Continue to Payment →</button>
              </div>
            </form>
            ${this.renderSummarySidebar(calc)}
          </div>
        `;

        document.getElementById('b-step2-back').addEventListener('click', () => {
          d.step = 1;
          this.renderBookingStep();
        });

        document.getElementById('b-step2-form').addEventListener('submit', (e) => {
          e.preventDefault();
          d.guestName = document.getElementById('g-name').value.trim();
          d.guestEmail = document.getElementById('g-email').value.trim();
          d.guestPhone = document.getElementById('g-phone').value.trim();
          d.guestCountry = document.getElementById('g-country').value.trim() || 'Not specified';
          d.arrivalTime = document.getElementById('g-arrival').value;
          d.specialRequests = document.getElementById('g-requests').value.trim();
          d.step = 3;
          this.renderBookingStep();
        });
        return;
      }

      if (d.step === 3) {
        const tab = d.paymentMethodTab;
        body.innerHTML = `
          ${stepperHtml}
          <div class="checkout-layout">
            <div>
              <h4 style="margin-bottom:10px;">Select Payment Method (INR ₹)</h4>
              <div class="payment-tabs">
                <button type="button" class="pay-tab ${tab === 'upi' ? 'active' : ''}" data-paytab="upi">UPI / QR Pay</button>
                <button type="button" class="pay-tab ${tab === 'card' ? 'active' : ''}" data-paytab="card">RuPay / Visa / MC</button>
                <button type="button" class="pay-tab ${tab === 'hotel' ? 'active' : ''}" data-paytab="hotel">Pay at Hotel</button>
              </div>

              <form id="b-payment-form">
                ${tab === 'card' ? `
                  <div class="card" style="padding:16px; background:#FCFBF9;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                      <span style="font-size:0.82rem; font-weight:700; color:var(--text-muted);">Secured INR Card Checkout</span>
                      <span id="card-brand-badge" class="chip">RuPay / Visa / Mastercard</span>
                    </div>
                    <div class="field" style="margin-bottom:10px;">
                      <label>Name on Card *</label>
                      <input type="text" id="p-card-name" required value="${this.escapeHtml(d.guestName)}" />
                    </div>
                    <div class="field" style="margin-bottom:10px;">
                      <label>Card Number *</label>
                      <input type="text" id="p-card-num" required maxlength="19" placeholder="4242 4242 4242 4242" />
                    </div>
                    <div class="form-grid-2">
                      <div class="field">
                        <label>Expiry (MM/YY) *</label>
                        <input type="text" id="p-card-exp" required maxlength="5" placeholder="08/29" />
                      </div>
                      <div class="field">
                        <label>CVV *</label>
                        <input type="password" id="p-card-cvv" required maxlength="4" placeholder="123" />
                      </div>
                    </div>
                  </div>
                ` : ''}

                ${tab === 'upi' ? `
                  <div class="card" style="padding:16px; background:#FCFBF9;">
                    <p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:12px;">
                      Pay <strong>${this.formatMoney(calc.totalAmount)}</strong> instantly using any UPI app (GPay, PhonePe, Paytm, BHIM).
                    </p>
                    <div class="field" style="margin-bottom:12px;">
                      <label>Your UPI ID *</label>
                      <input type="text" id="p-upi-id" required placeholder="yourname@okaxis" />
                    </div>
                    <div style="padding:12px; border:1px dashed var(--border); border-radius:8px; background:#fff; font-size:0.82rem; color:var(--text-muted);">
                      Merchant VPA: <strong>aureliagrand@hdfcbank</strong> · Instant confirmation upon verification.
                    </div>
                  </div>
                ` : ''}

                ${tab === 'hotel' ? `
                  <div class="card" style="padding:16px; background:#FCFBF9;">
                    <h4 style="margin-bottom:6px;">Reserve Now, Pay at Front Desk</h4>
                    <p style="font-size:0.88rem; color:var(--text-muted);">
                      Your room is reserved immediately. Please present a valid photo ID and settle <strong>${this.formatMoney(calc.totalAmount)}</strong> via Card, UPI, or Cash upon check-in.
                    </p>
                  </div>
                ` : ''}

                <div style="display:flex; justify-content:space-between; margin-top:18px;">
                  <button type="button" class="btn btn-outline" id="b-step3-back">← Back</button>
                  <button type="submit" class="btn btn-primary">
                    ${tab === 'hotel' ? `Confirm Reservation (${this.formatMoney(calc.totalAmount)} Due at Check-In)` : `Pay ${this.formatMoney(calc.totalAmount)} & Confirm`}
                  </button>
                </div>
              </form>
            </div>
            ${this.renderSummarySidebar(calc)}
          </div>
        `;

        document.querySelectorAll('.pay-tab').forEach((t) => {
          t.addEventListener('click', () => {
            d.paymentMethodTab = t.dataset.paytab;
            this.renderBookingStep();
          });
        });

        document.getElementById('b-step3-back').addEventListener('click', () => {
          d.step = 2;
          this.renderBookingStep();
        });

        if (tab === 'card') {
          const numEl = document.getElementById('p-card-num');
          const expEl = document.getElementById('p-card-exp');
          numEl.addEventListener('input', () => {
            const digits = numEl.value.replace(/\D/g, '').slice(0, 16);
            numEl.value = digits.replace(/(.{4})/g, '$1 ').trim();
            const badge = document.getElementById('card-brand-badge');
            if (digits.startsWith('4')) badge.textContent = 'Visa';
            else if (/^5[1-5]/.test(digits)) badge.textContent = 'Mastercard';
            else if (/^(60|6521|81|82)/.test(digits)) badge.textContent = 'RuPay';
            else if (/^3[47]/.test(digits)) badge.textContent = 'Amex';
            else badge.textContent = 'Card';
          });
          expEl.addEventListener('input', () => {
            const dgt = expEl.value.replace(/\D/g, '').slice(0, 4);
            expEl.value = dgt.length > 2 ? `${dgt.slice(0, 2)}/${dgt.slice(2)}` : dgt;
          });
        }

        document.getElementById('b-payment-form').addEventListener('submit', (e) => {
          e.preventDefault();
          this.finalizePaymentAndBook(calc);
        });
      }
    },

    luhnValid(numStr) {
      const digits = numStr.replace(/\D/g, '');
      if (digits.length < 13 || digits.length > 19) return false;
      let sum = 0;
      let dbl = false;
      for (let i = digits.length - 1; i >= 0; i--) {
        let n = parseInt(digits[i], 10);
        if (dbl) {
          n *= 2;
          if (n > 9) n -= 9;
        }
        sum += n;
        dbl = !dbl;
      }
      return sum % 10 === 0;
    },

    finalizePaymentAndBook(calc) {
      const d = this.draft;
      // Double-check live inventory right before confirming
      const avail = window.getRoomAvailability(this.state, d.roomId, d.checkIn, d.checkOut);
      if (avail <= 0) {
        window.showToast('Sorry, the last unit was just booked! Please select another room.');
        d.step = 1;
        this.renderBookingStep();
        return;
      }

      let paymentMethod = 'Pay at Hotel';
      let paymentStatus = 'Pending';

      if (d.paymentMethodTab === 'card') {
        const num = document.getElementById('p-card-num').value;
        const exp = document.getElementById('p-card-exp').value;
        const cvv = document.getElementById('p-card-cvv').value;
        const digits = num.replace(/\D/g, '');
        if (!this.luhnValid(digits)) {
          window.showToast('Please enter a valid card number (demo test card: 4242 4242 4242 4242).');
          return;
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) {
          window.showToast('Please enter expiry in MM/YY format.');
          return;
        }
        if (!/^\d{3,4}$/.test(cvv)) {
          window.showToast('Please enter a 3 or 4 digit CVV.');
          return;
        }
        const brand = digits.startsWith('4') ? 'Visa' : /^5[1-5]/.test(digits) ? 'Mastercard' : /^(60|6521|81|82)/.test(digits) ? 'RuPay' : 'Card';
        paymentMethod = `Card (${brand} •••• ${digits.slice(-4)})`;
        paymentStatus = 'Paid';
      } else if (d.paymentMethodTab === 'upi') {
        const upi = document.getElementById('p-upi-id').value.trim();
        if (!upi.includes('@') || upi.length < 5) {
          window.showToast('Please enter a valid UPI ID (e.g. name@okaxis).');
          return;
        }
        paymentMethod = `UPI (${upi})`;
        paymentStatus = 'Paid';
      }

      const refNum = Math.floor(1000 + Math.random() * 9000);
      const year = new Date().getFullYear();
      const booking = {
        ref: `AUR-${year}-${refNum}`,
        roomId: calc.room.id,
        roomName: calc.room.name,
        checkIn: d.checkIn,
        checkOut: d.checkOut,
        nights: calc.nights,
        adults: d.adults,
        children: d.children,
        guestName: d.guestName,
        guestEmail: d.guestEmail,
        guestPhone: d.guestPhone,
        guestCountry: d.guestCountry,
        arrivalTime: d.arrivalTime,
        specialRequests: d.specialRequests || 'None',
        addons: [...d.addons],
        promoCode: calc.discountAmount > 0 ? d.promoCode.toUpperCase() : '',
        roomSubtotal: calc.roomSubtotal,
        addonsTotal: calc.addonsTotal,
        discountAmount: calc.discountAmount,
        taxesAndFees: calc.taxesAndFees,
        totalAmount: calc.totalAmount,
        paymentMethod,
        paymentStatus,
        status: 'Confirmed',
        createdAt: window.formatDateISO(new Date())
      };

      this.state.bookings.unshift(booking);
      window.saveHotelState(this.state);

      d.confirmedBooking = booking;
      d.step = 4;
      this.renderBookingStep();
      this.renderRooms();
      if (window.HotelOwner && !document.getElementById('owner-view').classList.contains('hidden')) {
        window.HotelOwner.renderDashboard();
      }
      window.showToast(`Booking ${booking.ref} confirmed!`);
    },

    buildReceiptHtml(b) {
      const addonNames = (b.addons || []).map((id) => {
        const found = window.DEFAULT_HOTEL_DATA.addons.find((a) => a.id === id);
        return found ? found.name : id;
      });
      return `
        <div class="receipt-box">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; border-bottom:1px solid var(--border); padding-bottom:14px; margin-bottom:14px;">
            <div>
              <span class="section-eyebrow">${this.escapeHtml(this.state.settings.hotelName)}</span>
              <h3 style="font-family:var(--font-serif);">Reservation Confirmed</h3>
              <p style="font-size:0.85rem; color:var(--text-muted);">${this.escapeHtml(this.state.settings.address)}</p>
            </div>
            <div style="text-align:right;">
              <span style="font-size:0.75rem; color:var(--text-muted); display:block;">BOOKING REFERENCE</span>
              <strong style="font-size:1.25rem; letter-spacing:0.04em;">${this.escapeHtml(b.ref)}</strong>
              <div style="margin-top:4px;">
                <span class="badge ${b.paymentStatus === 'Paid' ? 'badge-avail' : 'badge-low'}">${this.escapeHtml(b.paymentStatus)} · ${this.escapeHtml(b.status)}</span>
              </div>
            </div>
          </div>

          <div class="kv-list">
            <div><span>Guest Name</span><strong>${this.escapeHtml(b.guestName)}</strong></div>
            <div><span>Email &amp; Phone</span><strong>${this.escapeHtml(b.guestEmail)} · ${this.escapeHtml(b.guestPhone)}</strong></div>
            <div><span>Room Type</span><strong>${this.escapeHtml(b.roomName)}</strong></div>
            <div><span>Party</span><strong>${b.adults} Adult(s), ${b.children} Child(ren)</strong></div>
            <div><span>Check-In</span><strong>${b.checkIn} (from ${this.state.settings.checkInTime})</strong></div>
            <div><span>Check-Out</span><strong>${b.checkOut} (by ${this.state.settings.checkOutTime})</strong></div>
            <div><span>Payment Method</span><strong>${this.escapeHtml(b.paymentMethod)}</strong></div>
            <div><span>Add-Ons</span><strong>${addonNames.length ? this.escapeHtml(addonNames.join(', ')) : 'None'}</strong></div>
          </div>

          <div style="border-top:1px solid var(--border); padding-top:12px; margin-top:12px;">
            <div class="summary-line"><span>Room Charges (${b.nights} nights)</span><span>${this.formatMoney(b.roomSubtotal)}</span></div>
            ${b.addonsTotal > 0 ? `<div class="summary-line"><span>Add-Ons</span><span>${this.formatMoney(b.addonsTotal)}</span></div>` : ''}
            ${b.discountAmount > 0 ? `<div class="summary-line" style="color:var(--success);"><span>Promo Discount (${this.escapeHtml(b.promoCode)})</span><span>-${this.formatMoney(b.discountAmount)}</span></div>` : ''}
            <div class="summary-line"><span>GST (${Math.round((this.state.settings.taxRate ?? 0.12) * 100)}%)</span><span>${this.formatMoney(b.taxesAndFees)}</span></div>
            <div class="summary-total"><span>Total Paid / Payable (INR)</span><span>${this.formatMoney(b.totalAmount)}</span></div>
          </div>
        </div>
      `;
    },

    escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
  };
})();
