// Aurelia Grand Hotel, Goa — Indian Hospitality Data, INR Pricing & State Persistence

window.HOTEL_STORAGE_KEY = 'aurelia_hotel_india_inr_v1';

window.DEFAULT_HOTEL_DATA = {
  settings: {
    hotelName: 'Aurelia Grand Resort & Suites',
    tagline: 'Coastal Serenity in North Goa',
    address: '420 Aguada Beachfront Road, Candolim, North Goa 403515',
    phone: '+91 832 248 9100',
    email: 'concierge@aureliagrand.in',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    taxRate: 0.12,
    cityFeePerNight: 0,
    currencySymbol: '₹',
    ownerPin: '1234'
  },
  rooms: [
    {
      id: 'classic-king',
      name: 'Classic King Room',
      category: 'Standard',
      pricePerNight: 5499,
      totalUnits: 8,
      maintenanceUnits: 0,
      maxAdults: 2,
      maxChildren: 1,
      sizeSqFt: 340,
      bedType: '1 King Bed',
      view: 'Palm Courtyard View',
      image: 'assets/images/room-classic.jpg',
      fallbackImage: 'assets/images/room-classic.svg',
      gallery: ['assets/images/room-classic.jpg', 'assets/images/facility-dining.jpg', 'assets/images/facility-spa.jpg'],
      shortDesc: 'Warm minimalist sanctuary with crisp cotton linens, sunlit teak work desk, and rain shower.',
      amenities: ['High-Speed Wi-Fi', '55" Smart TV', 'Rain Shower', 'Tea & Filter Coffee', 'Work Desk', 'Electronic Safe', 'Daily Housekeeping'],
      housekeeping: 'Clean'
    },
    {
      id: 'deluxe-view',
      name: 'Deluxe Sea & Garden Room',
      category: 'Deluxe',
      pricePerNight: 7999,
      totalUnits: 6,
      maintenanceUnits: 0,
      maxAdults: 2,
      maxChildren: 2,
      sizeSqFt: 430,
      bedType: '1 King or 2 Queen Beds',
      view: 'Private Balcony · Arabian Sea & Garden',
      image: 'assets/images/room-deluxe.jpg',
      fallbackImage: 'assets/images/room-deluxe.svg',
      gallery: ['assets/images/room-deluxe.jpg', 'assets/images/hero-hotel.jpg', 'assets/images/facility-spa.jpg'],
      shortDesc: 'Floor-to-ceiling glass opening onto a private coastal balcony with cushioned lounge seating.',
      amenities: ['Private Balcony', 'High-Speed Wi-Fi', 'Breakfast Included', 'Minibar', 'Rain Shower', '55" Smart TV', 'Cotton Bathrobes'],
      housekeeping: 'Clean'
    },
    {
      id: 'executive-suite',
      name: 'Executive Lounge Suite',
      category: 'Suite',
      pricePerNight: 11999,
      totalUnits: 4,
      maintenanceUnits: 0,
      maxAdults: 3,
      maxChildren: 2,
      sizeSqFt: 640,
      bedType: '1 King Bed + Sofa Bed',
      view: 'Sunset Horizon View',
      image: 'assets/images/room-executive.jpg',
      fallbackImage: 'assets/images/room-executive.svg',
      gallery: ['assets/images/room-executive.jpg', 'assets/images/facility-dining.jpg', 'assets/images/room-deluxe.jpg'],
      shortDesc: 'Separate living parlor with plush lounge, marble coffee table, and quiet executive workspace.',
      amenities: ['Separate Living Room', 'Breakfast Included', 'Club Lounge Access', 'Soaking Tub', 'Espresso Bar', 'High-Speed Wi-Fi', 'Priority Check-In'],
      housekeeping: 'Inspected'
    },
    {
      id: 'family-suite',
      name: 'Family Two-Zone Suite',
      category: 'Family',
      pricePerNight: 14499,
      totalUnits: 3,
      maintenanceUnits: 1,
      maxAdults: 4,
      maxChildren: 3,
      sizeSqFt: 780,
      bedType: '1 King Bed + 2 Twin Beds',
      view: 'Pool & Tropical Garden Terrace',
      image: 'assets/images/room-family.jpg',
      fallbackImage: 'assets/images/room-family.svg',
      gallery: ['assets/images/room-family.jpg', 'assets/images/hero-hotel.jpg', 'assets/images/room-classic.jpg'],
      shortDesc: 'Thoughtfully zoned for Indian families with a private king bedroom and cozy twin sleeping alcove.',
      amenities: ['Two Sleeping Zones', 'Breakfast for 4', '2 Bathrooms', 'Mini Fridge & Kettle', 'Board Games & Kids Kit', 'Private Terrace', 'High-Speed Wi-Fi'],
      housekeeping: 'Needs Cleaning'
    },
    {
      id: 'presidential-penthouse',
      name: 'Presidential Seafront Penthouse',
      category: 'Penthouse',
      pricePerNight: 24999,
      totalUnits: 2,
      maintenanceUnits: 0,
      maxAdults: 4,
      maxChildren: 2,
      sizeSqFt: 1250,
      bedType: '1 Canopy King Bed',
      view: 'Panoramic Arabian Sea Sunset',
      image: 'assets/images/room-presidential.jpg',
      fallbackImage: 'assets/images/room-presidential.svg',
      gallery: ['assets/images/room-presidential.jpg', 'assets/images/facility-spa.jpg', 'assets/images/hero-hotel.jpg'],
      shortDesc: 'Top-floor residence with freestanding marble soaking tub, private wraparound terrace, and dedicated butler.',
      amenities: ['Panoramic Terrace', 'Marble Soaking Tub', 'Dedicated Butler', 'Complimentary Airport Transfer', 'Breakfast & Hi-Tea', 'Private Dining Area', 'Thermal Spa Access'],
      housekeeping: 'Inspected'
    }
  ],
  addons: [
    { id: 'breakfast', name: 'Indian & Continental Breakfast Buffet', price: 850, per: 'night', desc: 'Daily fresh South & North Indian breakfast, live dosa counter, and artisanal bakery.' },
    { id: 'airport-pickup', name: 'Private Airport Cab (Mopa GOX / Dabolim GOI)', price: 1800, per: 'stay', desc: 'Meet-and-greet AC Innova Crysta pickup straight to the resort.' },
    { id: 'late-checkout', name: 'Guaranteed Late Check-Out (3:00 PM)', price: 1500, per: 'stay', desc: 'Relax longer on departure day without rushing.' },
    { id: 'spa-pass', name: 'Ayurvedic & Thermal Spa Day Pass', price: 2500, per: 'stay', desc: 'Full-day access to heated hydro-pool, herbal steam, and wellness lounge.' },
    { id: 'extra-bed', name: 'Extra Rollaway Mattress / Baby Crib', price: 1200, per: 'night', desc: 'Prepared with fresh cotton linens prior to arrival.' }
  ],
  promoCodes: {
    WELCOME10: { discountPct: 10, minNights: 1, label: '10% Direct Booking Offer' },
    LONGSTAY15: { discountPct: 15, minNights: 3, label: '15% Extended Stay (3+ nights)' }
  },
  facilities: [
    {
      title: 'Aurelia Coastal Bistro & Sunset Deck',
      hours: '7:00 AM – 11:30 PM',
      desc: 'Fresh coastal seafood, authentic Goan & North Indian thalis, morning filter coffee bar, and sunset mocktails & cocktails.',
      image: 'assets/images/facility-dining.jpg',
      fallbackImage: 'assets/images/facility-dining.svg',
      badge: 'Dining'
    },
    {
      title: 'Serenity Ayurveda & Heated Wellness Pool',
      hours: '7:00 AM – 10:00 PM',
      desc: 'Temperature-controlled travertine pool, Ayurvedic Abhyanga therapies, herbal steam room, and shaded cabanas.',
      image: 'assets/images/facility-spa.jpg',
      fallbackImage: 'assets/images/facility-spa.svg',
      badge: 'Wellness'
    }
  ],
  basicNeeds: [
    { icon: 'wifi', title: '1 Gbps Fiber Wi-Fi', desc: 'Complimentary high-speed Wi-Fi across rooms, lobby, work pods, and pool deck.' },
    { icon: 'sparkles', title: 'Daily Housekeeping & RO Water', desc: 'Fresh cotton linens, glass-bottled RO drinking water, and on-demand towels & pillows.' },
    { icon: 'car', title: 'Valet Parking & EV Charging', desc: '24/7 secured basement parking with Tata/universal Type-2 EV charging points.' },
    { icon: 'plane', title: 'Mopa & Dabolim Airport Transfers', desc: 'On-time airport cab transfers and local sightseeing car rentals via the travel desk.' },
    { icon: 'utensils', title: '24/7 In-Room Dining & Tea Kettle', desc: 'Hot Indian comfort meals, Jain/veg options, baby-milk warming, and electric kettle in every room.' },
    { icon: 'shirt', title: 'Same-Day Laundry & Ironing', desc: 'Express wash, steam pressing, and dry cleaning collected directly from your suite.' },
    { icon: 'dumbbell', title: '24/7 Fitness & Yoga Pavilion', desc: 'Cardio machines, free weights, and sunrise coastal yoga mats overlooking the garden.' },
    { icon: 'shield', title: '24/7 Front Desk & Power Backup', desc: '100% DG power backup, luggage cloakroom, doctor-on-call, and round-the-clock security.' }
  ],
  heroSlides: [
    { image: 'assets/images/hero-hotel.jpg', fallback: 'assets/images/hero-hotel.svg', caption: 'Candolim Oceanfront Infinity Pool' },
    { image: 'assets/images/room-presidential.jpg', fallback: 'assets/images/room-presidential.svg', caption: 'Presidential Seafront Penthouse' },
    { image: 'assets/images/facility-spa.jpg', fallback: 'assets/images/facility-spa.svg', caption: 'Serenity Heated Thermal Pool' },
    { image: 'assets/images/facility-dining.jpg', fallback: 'assets/images/facility-dining.svg', caption: 'Aurelia Sunset Bistro & Lounge' }
  ],
  storyChapters: [
    {
      num: '01',
      eyebrow: 'Arrival & Coastal Setting',
      title: 'Sunlit Travertine & Infinity Pool',
      desc: 'Step into a tranquil North Goa sanctuary where shaded verandas open onto our heated infinity pool and Arabian Sea breeze.',
      image: 'assets/images/hero-hotel.jpg',
      fallback: 'assets/images/hero-hotel.svg',
      badge: 'Candolim Beachfront'
    },
    {
      num: '02',
      eyebrow: 'Private Accommodations',
      title: 'Crafted Suites for Families & Business',
      desc: 'From crisp cotton Classic King rooms to two-zone Family Suites and Penthouses, every space combines calm acoustics with modern essentials.',
      image: 'assets/images/room-presidential.jpg',
      fallback: 'assets/images/room-presidential.svg',
      badge: '5 Room Categories'
    },
    {
      num: '03',
      eyebrow: 'Culinary & Evening Lounge',
      title: 'Aurelia Coastal Bistro & Bar',
      desc: 'Begin mornings with live dosa and artisanal breakfast counters, and dine at twilight overlooking the shoreline.',
      image: 'assets/images/facility-dining.jpg',
      fallback: 'assets/images/facility-dining.svg',
      badge: 'Open 7:00 AM – 11:30 PM'
    },
    {
      num: '04',
      eyebrow: 'Ayurveda & Wellness',
      title: 'Serenity Spa & Heated Sanctuary',
      desc: 'Unwind with traditional Ayurvedic therapies, herbal steam chambers, and poolside cabanas open until 10:00 PM.',
      image: 'assets/images/facility-spa.jpg',
      fallback: 'assets/images/facility-spa.svg',
      badge: 'Wellness & Spa'
    }
  ]
};

window.formatDateISO = function (dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

window.addDaysISO = function (isoStr, days) {
  const [y, m, d] = isoStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return window.formatDateISO(dt);
};

window.diffNights = function (checkInISO, checkOutISO) {
  if (!checkInISO || !checkOutISO) return 0;
  const [y1, m1, d1] = checkInISO.split('-').map(Number);
  const [y2, m2, d2] = checkOutISO.split('-').map(Number);
  const t1 = new Date(y1, m1 - 1, d1).getTime();
  const t2 = new Date(y2, m2 - 1, d2).getTime();
  return Math.max(0, Math.round((t2 - t1) / (1000 * 60 * 60 * 24)));
};

window.createSeedBookings = function () {
  const today = window.formatDateISO(new Date());
  return [
    {
      ref: 'AUR-2026-1042',
      roomId: 'deluxe-view',
      roomName: 'Deluxe Sea & Garden Room',
      checkIn: today,
      checkOut: window.addDaysISO(today, 3),
      nights: 3,
      adults: 2,
      children: 1,
      guestName: 'Ananya Deshmukh',
      guestEmail: 'ananya.deshmukh@example.in',
      guestPhone: '+91 98201 44512',
      guestCountry: 'India',
      arrivalTime: '14:30',
      specialRequests: 'High floor away from lift, extra baby crib.',
      addons: ['breakfast'],
      promoCode: 'WELCOME10',
      roomSubtotal: 23997,
      addonsTotal: 2550,
      discountAmount: 2399.7,
      taxesAndFees: 2897.68,
      totalAmount: 27044.98,
      paymentMethod: 'UPI (ananya@okhdfcbank)',
      paymentStatus: 'Paid',
      status: 'Confirmed',
      createdAt: window.addDaysISO(today, -4)
    },
    {
      ref: 'AUR-2026-1038',
      roomId: 'executive-suite',
      roomName: 'Executive Lounge Suite',
      checkIn: window.addDaysISO(today, -1),
      checkOut: window.addDaysISO(today, 2),
      nights: 3,
      adults: 2,
      children: 0,
      guestName: 'Rohan Mehta',
      guestEmail: 'rohan.mehta@example.in',
      guestPhone: '+91 98112 77340',
      guestCountry: 'India',
      arrivalTime: '14:00',
      specialRequests: 'Quiet workspace setup & early check-in.',
      addons: ['airport-pickup', 'late-checkout'],
      promoCode: '',
      roomSubtotal: 35997,
      addonsTotal: 3300,
      discountAmount: 0,
      taxesAndFees: 4715.64,
      totalAmount: 44012.64,
      paymentMethod: 'Card (Visa •••• 4242)',
      paymentStatus: 'Paid',
      status: 'Checked-In',
      createdAt: window.addDaysISO(today, -7)
    },
    {
      ref: 'AUR-2026-1051',
      roomId: 'classic-king',
      roomName: 'Classic King Room',
      checkIn: today,
      checkOut: window.addDaysISO(today, 2),
      nights: 2,
      adults: 1,
      children: 0,
      guestName: 'Priya Nair',
      guestEmail: 'priya.nair@example.in',
      guestPhone: '+91 98450 22190',
      guestCountry: 'India',
      arrivalTime: '18:00',
      specialRequests: 'Pure vegetarian breakfast preference.',
      addons: ['breakfast'],
      promoCode: '',
      roomSubtotal: 10998,
      addonsTotal: 1700,
      discountAmount: 0,
      taxesAndFees: 1523.76,
      totalAmount: 14221.76,
      paymentMethod: 'Pay at Hotel',
      paymentStatus: 'Pending',
      status: 'Confirmed',
      createdAt: window.addDaysISO(today, -1)
    },
    {
      ref: 'AUR-2026-1029',
      roomId: 'presidential-penthouse',
      roomName: 'Presidential Seafront Penthouse',
      checkIn: window.addDaysISO(today, 1),
      checkOut: window.addDaysISO(today, 4),
      nights: 3,
      adults: 2,
      children: 0,
      guestName: 'Vikramaditya Kapoor',
      guestEmail: 'vikram.kapoor@example.in',
      guestPhone: '+91 99204 88100',
      guestCountry: 'India',
      arrivalTime: '15:00',
      specialRequests: 'Anniversary celebration — floral room decor.',
      addons: ['spa-pass'],
      promoCode: 'LONGSTAY15',
      roomSubtotal: 74997,
      addonsTotal: 2500,
      discountAmount: 11249.55,
      taxesAndFees: 7949.69,
      totalAmount: 74197.14,
      paymentMethod: 'UPI (vikram@ybl)',
      paymentStatus: 'Paid',
      status: 'Confirmed',
      createdAt: window.addDaysISO(today, -5)
    },
    {
      ref: 'AUR-2026-1015',
      roomId: 'classic-king',
      roomName: 'Classic King Room',
      checkIn: window.addDaysISO(today, -3),
      checkOut: today,
      nights: 3,
      adults: 2,
      children: 0,
      guestName: 'Arjun Kulkarni',
      guestEmail: 'arjun.kulkarni@example.in',
      guestPhone: '+91 97654 33110',
      guestCountry: 'India',
      arrivalTime: '14:00',
      specialRequests: 'None',
      addons: [],
      promoCode: '',
      roomSubtotal: 16497,
      addonsTotal: 0,
      discountAmount: 0,
      taxesAndFees: 1979.64,
      totalAmount: 18476.64,
      paymentMethod: 'Card (Mastercard •••• 8819)',
      paymentStatus: 'Paid',
      status: 'Checked-In',
      createdAt: window.addDaysISO(today, -10)
    }
  ];
};

window.createSeedRequests = function () {
  const today = window.formatDateISO(new Date());
  return [
    {
      id: 'REQ-801',
      bookingRef: 'AUR-2026-1038',
      guestName: 'Rohan Mehta',
      roomName: 'Executive Lounge Suite',
      category: 'Extra Towels & Pillows',
      notes: 'Two soft microfibre pillows and extra RO water bottles.',
      status: 'Pending',
      createdAt: today + ' 10:15'
    },
    {
      id: 'REQ-802',
      bookingRef: 'AUR-2026-1042',
      guestName: 'Ananya Deshmukh',
      roomName: 'Deluxe Sea & Garden Room',
      category: 'Airport Pickup',
      notes: 'IndiGo 6E-412 arriving Mopa GOX at 2:15 PM, 2 suitcases.',
      status: 'In Progress',
      createdAt: today + ' 09:00'
    }
  ];
};

window.loadHotelState = function () {
  try {
    const raw = localStorage.getItem(window.HOTEL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.rooms && parsed.bookings) {
        parsed.rooms.forEach((r) => {
          const def = window.DEFAULT_HOTEL_DATA.rooms.find((d) => d.id === r.id);
          if (def) {
            r.fallbackImage = def.fallbackImage;
            r.gallery = def.gallery;
          }
        });
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Could not load saved state, initializing defaults.', e);
  }
  const initial = {
    settings: JSON.parse(JSON.stringify(window.DEFAULT_HOTEL_DATA.settings)),
    rooms: JSON.parse(JSON.stringify(window.DEFAULT_HOTEL_DATA.rooms)),
    bookings: window.createSeedBookings(),
    requests: window.createSeedRequests(),
    inquiries: []
  };
  window.saveHotelState(initial);
  return initial;
};

window.saveHotelState = function (state) {
  try {
    localStorage.setItem(window.HOTEL_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to persist hotel state to localStorage.', e);
  }
};

window.datesOverlap = function (startA, endA, startB, endB) {
  return startA < endB && endA > startB;
};

window.getRoomAvailability = function (state, roomId, checkIn, checkOut) {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room) return 0;
  const sellable = Math.max(0, Number(room.totalUnits) - Number(room.maintenanceUnits || 0));
  if (!checkIn || !checkOut || checkIn >= checkOut) return sellable;

  const activeBookings = state.bookings.filter((b) => {
    if (b.roomId !== roomId) return false;
    if (b.status === 'Cancelled' || b.status === 'Checked-Out') return false;
    return window.datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut);
  });

  return Math.max(0, sellable - activeBookings.length);
};
