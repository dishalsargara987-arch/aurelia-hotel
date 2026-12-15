// Aurelia Grand Hotel — Owner / Front-Desk Management Portal

(function () {
  window.HotelOwner = {
    state: null,
    unlocked: false,
    activeTab: 'bookings',
    filterStatus: 'All',
    searchQuery: '',

    init(appState) {
      this.state = appState;

      document.getElementById('btn-demo-pin').addEventListener('click', () => {
        document.getElementById('owner-pin-input').value = this.state.settings.ownerPin || '1234';
        this.tryUnlock();
      });

      document.getElementById('owner-pin-form').addEventListener('submit', (e) => {
        e.preventDefault();
        this.tryUnlock();
      });

      document.getElementById('owner-tabs').addEventListener('click', (e) => {
        const btn = e.target.closest('.pill-btn');
        if (!btn) return;
        document.querySelectorAll('#owner-tabs .pill-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeTab = btn.dataset.tab;
        this.renderTab();
      });

      document.getElementById('btn-owner-walkin').addEventListener('click', () => {
        window.HotelBooking.startBooking(this.state.rooms[0].id, true);
      });
    },

    tryUnlock() {
      const entered = document.getElementById('owner-pin-input').value.trim();
      const validPin = this.state.settings.ownerPin || '1234';
      if (entered === validPin) {
        this.unlocked = true;
        document.getElementById('owner-pin-gate').classList.add('hidden');
        document.getElementById('owner-dashboard').classList.remove('hidden');
        this.renderDashboard();
      } else {
        window.showToast('Incorrect PIN. Demo PIN is 1234.');
      }
    },

    renderDashboard() {
      if (!this.unlocked) return;
      this.renderKPIs();
      this.renderTab();
    },

    renderKPIs() {
      const today = window.formatDateISO(new Date());
      const tomorrow = window.addDaysISO(today, 1);

      const totalSellable = this.state.rooms.reduce((sum, r) => sum + Math.max(0, Number(r.totalUnits) - Number(r.maintenanceUnits || 0)), 0);
      const availTonight = this.state.rooms.reduce((sum, r) => sum + window.getRoomAvailability(this.state, r.id, today, tomorrow), 0);
      const occupiedTonight = Math.max(0, totalSellable - availTonight);
      const occPct = totalSellable > 0 ? Math.round((occupiedTonight / totalSellable) * 100) : 0;

      const checkInsToday = this.state.bookings.filter((b) => b.checkIn === today && b.status === 'Confirmed').length;
      const checkOutsToday = this.state.bookings.filter((b) => b.checkOut === today && b.status === 'Checked-In').length;

      const paidRevenue = this.state.bookings
        .filter((b) => b.status !== 'Cancelled' && b.paymentStatus === 'Paid')
        .reduce((s, b) => s + Number(b.totalAmount), 0);

      const pendingRevenue = this.state.bookings
        .filter((b) => b.status !== 'Cancelled' && b.paymentStatus !== 'Paid')
        .reduce((s, b) => s + Number(b.totalAmount), 0);

      const pendingRequests = this.state.requests.filter((r) => r.status !== 'Completed').length;

      document.getElementById('owner-kpis').innerHTML = `
        <div class="kpi-card">
          <span>Occupancy Tonight</span>
          <strong>${occPct}%</strong>
          <small style="color:var(--text-muted);">${occupiedTonight} booked · ${availTonight} available</small>
        </div>
        <div class="kpi-card">
          <span>Today's Front Desk</span>
          <strong>${checkInsToday} In / ${checkOutsToday} Out</strong>
          <small style="color:var(--text-muted);">Arrivals &amp; Departures</small>
        </div>
        <div class="kpi-card">
          <span>Collected Revenue</span>
          <strong style="color:var(--success);">${window.HotelBooking.formatMoney(paidRevenue)}</strong>
          <small style="color:var(--text-muted);">Confirmed Paid Folios</small>
        </div>
        <div class="kpi-card">
          <span>Pending Collections</span>
          <strong style="color:var(--warning);">${window.HotelBooking.formatMoney(pendingRevenue)}</strong>
          <small style="color:var(--text-muted);">Pay-at-Hotel Balances</small>
        </div>
        <div class="kpi-card">
          <span>Open Guest Requests</span>
          <strong>${pendingRequests}</strong>
          <small style="color:var(--text-muted);">Housekeeping &amp; Transfers</small>
        </div>
      `;
    },

    renderTab() {
      const container = document.getElementById('owner-tab-content');
      if (this.activeTab === 'bookings') this.renderBookingsTab(container);
      else if (this.activeTab === 'calendar') this.renderCalendarTab(container);
      else if (this.activeTab === 'inventory') this.renderInventoryTab(container);
      else if (this.activeTab === 'requests') this.renderRequestsTab(container);
      else if (this.activeTab === 'settings') this.renderSettingsTab(container);
    },

    renderBookingsTab(container) {
      const q = this.searchQuery.toLowerCase();
      const filtered = this.state.bookings.filter((b) => {
        if (this.filterStatus !== 'All' && b.status !== this.filterStatus) return false;
        if (q && !b.ref.toLowerCase().includes(q) && !b.guestName.toLowerCase().includes(q) && !b.roomName.toLowerCase().includes(q)) return false;
        return true;
      });

      container.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:12px; margin-bottom:14px;">
          <div class="filter-pills">
            ${['All', 'Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled'].map((st) => `
              <button type="button" class="pill-btn owner-status-filter ${this.filterStatus === st ? 'active' : ''}" data-st="${st}">${st}</button>
            `).join('')}
          </div>
          <input type="search" id="owner-booking-search" value="${this.esc(this.searchQuery)}" placeholder="Search ref, guest, or room..." style="padding:8px 12px; border:1px solid var(--border); border-radius:8px; min-width:250px;" />
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ref &amp; Guest</th>
                <th>Room &amp; Dates</th>
                <th>Total &amp; Payment</th>
                <th>Stay Status</th>
                <th>Front-Desk Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `<tr><td colspan="5" style="text-align:center; padding:28px; color:var(--text-muted);">No matching reservations found.</td></tr>` : ''}
              ${filtered.map((b) => `
                <tr>
                  <td>
                    <strong>${this.esc(b.ref)}</strong><br />
                    <span>${this.esc(b.guestName)}</span><br />
                    <small style="color:var(--text-muted);">${this.esc(b.guestPhone)}</small>
                  </td>
                  <td>
                    <strong>${this.esc(b.roomName)}</strong><br />
                    <span>${b.checkIn} → ${b.checkOut} (${b.nights}n)</span><br />
                    <small style="color:var(--text-muted);">${b.adults}A, ${b.children}C · Req: ${this.esc(b.specialRequests)}</small>
                  </td>
                  <td>
                    <strong>${window.HotelBooking.formatMoney(b.totalAmount)}</strong><br />
                    <span class="badge ${b.paymentStatus === 'Paid' ? 'badge-avail' : 'badge-low'}">${this.esc(b.paymentStatus)}</span><br />
                    <small style="color:var(--text-muted);">${this.esc(b.paymentMethod)}</small>
                  </td>
                  <td>
                    <span class="badge ${b.status === 'Checked-In' ? 'badge-info' : b.status === 'Confirmed' ? 'badge-avail' : b.status === 'Cancelled' ? 'badge-sold' : 'badge-dark'}">${this.esc(b.status)}</span>
                  </td>
                  <td>
                    <div style="display:flex; flex-wrap:wrap; gap:6px;">
                      ${b.status === 'Confirmed' ? `<button type="button" class="btn btn-success btn-sm" data-action="checkin" data-ref="${this.esc(b.ref)}">Check-In</button>` : ''}
                      ${b.status === 'Checked-In' ? `<button type="button" class="btn btn-dark btn-sm" data-action="checkout" data-ref="${this.esc(b.ref)}">Check-Out</button>` : ''}
                      ${b.paymentStatus !== 'Paid' && b.status !== 'Cancelled' ? `<button type="button" class="btn btn-primary btn-sm" data-action="collect" data-ref="${this.esc(b.ref)}">Collect Payment</button>` : ''}
                      <button type="button" class="btn btn-outline btn-sm" data-action="folio" data-ref="${this.esc(b.ref)}">Folio</button>
                      ${b.status === 'Confirmed' ? `<button type="button" class="btn btn-danger btn-sm" data-action="cancel" data-ref="${this.esc(b.ref)}">Cancel</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('.owner-status-filter').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.filterStatus = btn.dataset.st;
          this.renderTab();
        });
      });

      document.getElementById('owner-booking-search').addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        this.renderTab();
      });

      container.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => this.handleBookingAction(btn.dataset.action, btn.dataset.ref));
      });
    },

    handleBookingAction(action, ref) {
      const booking = this.state.bookings.find((b) => b.ref === ref);
      if (!booking) return;

      if (action === 'folio') {
        document.getElementById('receipt-modal-body').innerHTML = `
          ${window.HotelBooking.buildReceiptHtml(booking)}
          <div class="no-print" style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
            <button type="button" class="btn btn-outline" onclick="window.print()">Print Folio</button>
            <button type="button" class="btn btn-primary" data-close-modal="receipt-modal">Close</button>
          </div>
        `;
        document.getElementById('receipt-modal').classList.remove('hidden');
        return;
      }

      if (action === 'checkin') {
        booking.status = 'Checked-In';
        window.showToast(`${booking.guestName} checked in!`);
      } else if (action === 'checkout') {
        booking.status = 'Checked-Out';
        const rm = this.state.rooms.find((r) => r.id === booking.roomId);
        if (rm) rm.housekeeping = 'Needs Cleaning';
        window.showToast(`${booking.guestName} checked out. Room marked "Needs Cleaning".`);
      } else if (action === 'collect') {
        booking.paymentStatus = 'Paid';
        booking.paymentMethod = 'Collected at Front Desk';
        window.showToast(`Payment collected for ${booking.ref}.`);
      } else if (action === 'cancel') {
        booking.status = 'Cancelled';
        window.showToast(`Booking ${booking.ref} cancelled and inventory restored.`);
      }

      window.saveHotelState(this.state);
      this.renderDashboard();
      window.HotelBooking.renderRooms();
    },

    renderCalendarTab(container) {
      const today = window.formatDateISO(new Date());
      const days = Array.from({ length: 14 }, (_, i) => window.addDaysISO(today, i));

      container.innerHTML = `
        <div class="card" style="margin-bottom:14px;">
          <h4 style="margin-bottom:4px;">14-Day Live Room Availability Matrix</h4>
          <p style="font-size:0.86rem; color:var(--text-muted);">Numbers show available rooms per category for each night. Green = healthy availability, Amber = 1–2 left, Red = sold out.</p>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Room Category (Sellable)</th>
                ${days.map((d) => `<th style="text-align:center; white-space:nowrap;">${d.slice(5)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${this.state.rooms.map((r) => {
                const sellable = Math.max(0, Number(r.totalUnits) - Number(r.maintenanceUnits || 0));
                return `
                  <tr>
                    <td style="white-space:nowrap;"><strong>${this.esc(r.name)}</strong> (${sellable})</td>
                    ${days.map((day) => {
                      const next = window.addDaysISO(day, 1);
                      const av = window.getRoomAvailability(this.state, r.id, day, next);
                      const cls = av === 0 ? 'cal-cell-zero' : av <= 2 ? 'cal-cell-low' : 'cal-cell-ok';
                      return `<td class="${cls}">${av}</td>`;
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    },

    renderInventoryTab(container) {
      container.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Room &amp; Photo</th>
                <th>Nightly Rate (₹)</th>
                <th>Total Units</th>
                <th>Out of Order</th>
                <th>Housekeeping</th>
                <th>Update Photo</th>
                <th>Save</th>
              </tr>
            </thead>
            <tbody>
              ${this.state.rooms.map((r) => `
                <tr data-room-row="${r.id}">
                  <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                      <img src="${this.esc(r.image)}" alt="" style="width:64px; height:44px; object-fit:cover; border-radius:6px;" />
                      <div>
                        <strong>${this.esc(r.name)}</strong><br />
                        <small style="color:var(--text-muted);">${this.esc(r.category)}</small>
                      </div>
                    </div>
                  </td>
                  <td><input type="number" class="inv-rate" min="20" value="${r.pricePerNight}" style="width:90px; padding:6px; border:1px solid var(--border); border-radius:6px;" /></td>
                  <td><input type="number" class="inv-total" min="1" max="100" value="${r.totalUnits}" style="width:70px; padding:6px; border:1px solid var(--border); border-radius:6px;" /></td>
                  <td><input type="number" class="inv-maint" min="0" max="${r.totalUnits}" value="${r.maintenanceUnits || 0}" style="width:70px; padding:6px; border:1px solid var(--border); border-radius:6px;" /></td>
                  <td>
                    <select class="inv-hk" style="padding:6px; border:1px solid var(--border); border-radius:6px;">
                      ${['Clean', 'Inspected', 'Needs Cleaning', 'Maintenance'].map((hk) => `<option ${r.housekeeping === hk ? 'selected' : ''}>${hk}</option>`).join('')}
                    </select>
                  </td>
                  <td>
                    <input type="file" accept="image/*" class="inv-photo-file" style="max-width:165px; font-size:0.78rem;" />
                  </td>
                  <td>
                    <button type="button" class="btn btn-primary btn-sm inv-save-btn">Save</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('.inv-photo-file').forEach((input) => {
        input.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const row = input.closest('tr');
          const room = this.state.rooms.find((r) => r.id === row.dataset.roomRow);
          const reader = new FileReader();
          reader.onload = () => {
            if (room) {
              room.image = reader.result;
              window.saveHotelState(this.state);
              window.HotelBooking.renderRooms();
              this.renderTab();
              window.showToast(`Photo updated for ${room.name}!`);
            }
          };
          reader.readAsDataURL(file);
        });
      });

      container.querySelectorAll('.inv-save-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const row = btn.closest('tr');
          const room = this.state.rooms.find((r) => r.id === row.dataset.roomRow);
          if (!room) return;
          room.pricePerNight = Math.max(20, Number(row.querySelector('.inv-rate').value));
          room.totalUnits = Math.max(1, Number(row.querySelector('.inv-total').value));
          room.maintenanceUnits = Math.min(room.totalUnits, Math.max(0, Number(row.querySelector('.inv-maint').value)));
          room.housekeeping = row.querySelector('.inv-hk').value;

          window.saveHotelState(this.state);
          window.HotelBooking.renderRooms();
          this.renderKPIs();
          window.showToast(`Updated ${room.name} rates & inventory.`);
        });
      });
    },

    renderRequestsTab(container) {
      container.innerHTML = `
        <div class="portal-split">
          <div class="card">
            <h4 style="margin-bottom:12px;">Guest Room &amp; Concierge Requests (${this.state.requests.length})</h4>
            ${this.state.requests.length === 0 ? '<p style="color:var(--text-muted);">No guest requests yet.</p>' : ''}
            ${this.state.requests.map((req) => `
              <div style="border:1px solid var(--border); border-radius:8px; padding:12px; margin-bottom:10px;">
                <div style="display:flex; justify-content:space-between; gap:8px;">
                  <strong>${this.esc(req.category)}</strong>
                  <span class="badge ${req.status === 'Completed' ? 'badge-avail' : req.status === 'In Progress' ? 'badge-info' : 'badge-low'}">${this.esc(req.status)}</span>
                </div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin:4px 0;">
                  ${this.esc(req.guestName)} (${this.esc(req.bookingRef)}) · ${this.esc(req.createdAt)}
                </p>
                <p style="font-size:0.88rem; margin-bottom:8px;">${this.esc(req.notes || 'No extra notes')}</p>
                <div style="display:flex; gap:6px;">
                  ${req.status !== 'In Progress' && req.status !== 'Completed' ? `<button type="button" class="btn btn-outline btn-sm req-status-btn" data-id="${req.id}" data-st="In Progress">Start</button>` : ''}
                  ${req.status !== 'Completed' ? `<button type="button" class="btn btn-success btn-sm req-status-btn" data-id="${req.id}" data-st="Completed">Mark Completed</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>

          <div class="card">
            <h4 style="margin-bottom:12px;">Website Contact Inquiries (${this.state.inquiries.length})</h4>
            ${this.state.inquiries.length === 0 ? '<p style="color:var(--text-muted);">No contact form inquiries yet. Inquiries submitted on the website appear here.</p>' : ''}
            ${this.state.inquiries.map((iq) => `
              <div style="border:1px solid var(--border); border-radius:8px; padding:12px; margin-bottom:10px;">
                <strong>${this.esc(iq.name)}</strong> <small style="color:var(--text-muted);">(${this.esc(iq.email)} · ${iq.createdAt})</small>
                <p style="font-size:0.88rem; margin-top:6px;">${this.esc(iq.message)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      container.querySelectorAll('.req-status-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const req = this.state.requests.find((r) => r.id === btn.dataset.id);
          if (req) {
            req.status = btn.dataset.st;
            window.saveHotelState(this.state);
            this.renderDashboard();
            window.showToast(`Request ${req.id} marked ${req.status}.`);
          }
        });
      });
    },

    renderSettingsTab(container) {
      const s = this.state.settings;
      container.innerHTML = `
        <div class="portal-split">
          <form id="owner-settings-form" class="card" style="display:flex; flex-direction:column; gap:12px;">
            <h4>Hotel Information &amp; Taxes</h4>
            <div class="field"><label>Hotel Name</label><input type="text" id="set-name" value="${this.esc(s.hotelName)}" required /></div>
            <div class="field"><label>Address</label><input type="text" id="set-addr" value="${this.esc(s.address)}" required /></div>
            <div class="form-grid-2">
              <div class="field"><label>Phone</label><input type="text" id="set-phone" value="${this.esc(s.phone)}" required /></div>
              <div class="field"><label>Email</label><input type="email" id="set-email" value="${this.esc(s.email)}" required /></div>
              <div class="field"><label>GST Rate (%)</label><input type="number" step="0.5" id="set-tax" value="${Math.round((s.taxRate || 0.12) * 100)}" /></div>
              <div class="field"><label>Resort Fee / Night (₹)</label><input type="number" id="set-fee" value="${s.cityFeePerNight ?? 0}" /></div>
              <div class="field"><label>Owner Portal PIN</label><input type="text" id="set-pin" value="${this.esc(s.ownerPin || '1234')}" required /></div>
              <div class="field"><label>Currency Symbol</label><input type="text" id="set-curr" value="${this.esc(s.currencySymbol || '₹')}" maxlength="3" /></div>
            </div>
            <button type="submit" class="btn btn-primary">Save Hotel Settings</button>
          </form>

          <div class="card" style="display:flex; flex-direction:column; gap:12px;">
            <h4>Owner Accounting &amp; Backups</h4>
            <p style="font-size:0.88rem; color:var(--text-muted);">Download reservations for bookkeeping, tax reporting, or backup your property data.</p>
            <button type="button" class="btn btn-dark" id="btn-export-csv">Export All Bookings (CSV)</button>
            <button type="button" class="btn btn-outline" id="btn-export-json">Download Full Data Backup (JSON)</button>
            <hr style="border:none; border-top:1px solid var(--border); margin:6px 0;" />
            <button type="button" class="btn btn-danger" id="btn-reset-demo">Reset Demo Data to Defaults</button>
          </div>
        </div>
      `;

      document.getElementById('owner-settings-form').addEventListener('submit', (e) => {
        e.preventDefault();
        s.hotelName = document.getElementById('set-name').value.trim();
        s.address = document.getElementById('set-addr').value.trim();
        s.phone = document.getElementById('set-phone').value.trim();
        s.email = document.getElementById('set-email').value.trim();
        s.taxRate = Math.max(0, Number(document.getElementById('set-tax').value)) / 100;
        s.cityFeePerNight = Math.max(0, Number(document.getElementById('set-fee').value));
        s.ownerPin = document.getElementById('set-pin').value.trim() || '1234';
        s.currencySymbol = document.getElementById('set-curr').value.trim() || '$';
        window.saveHotelState(this.state);
        window.HotelApp.syncBranding();
        window.HotelBooking.renderRooms();
        this.renderKPIs();
        window.showToast('Hotel settings saved!');
      });

      document.getElementById('btn-export-csv').addEventListener('click', () => this.exportCsv());
      document.getElementById('btn-export-json').addEventListener('click', () => this.exportJson());
      document.getElementById('btn-reset-demo').addEventListener('click', () => {
        localStorage.removeItem(window.HOTEL_STORAGE_KEY);
        window.location.reload();
      });
    },

    exportCsv() {
      const headers = ['Ref', 'Guest', 'Email', 'Phone', 'Room', 'CheckIn', 'CheckOut', 'Nights', 'Total', 'PaymentStatus', 'PaymentMethod', 'Status'];
      const rows = this.state.bookings.map((b) =>
        [b.ref, b.guestName, b.guestEmail, b.guestPhone, b.roomName, b.checkIn, b.checkOut, b.nights, b.totalAmount, b.paymentStatus, b.paymentMethod, b.status]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
      );
      const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
      this.downloadBlob(blob, 'aurelia-bookings.csv');
    },

    exportJson() {
      const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
      this.downloadBlob(blob, 'aurelia-hotel-backup.json');
    },

    downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    },

    esc(str) {
      return window.HotelBooking.escapeHtml(str);
    }
  };
})();
