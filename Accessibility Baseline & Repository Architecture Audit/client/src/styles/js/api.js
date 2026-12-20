const STORAGE_KEYS = {
  bookings: "sgd_capstone_bookings_v1",
  services: "sgd_capstone_services_v1",
  session: "sgd_capstone_session_v1",
};

const DEFAULT_SERVICES = [
  { id: "srv-1", name: "Brand Identity Kit", category: "Branding", price: 4500, turnaround: "5 days" },
  { id: "srv-2", name: "UI/UX Audit & Wireframe", category: "UI/UX", price: 3500, turnaround: "4 days" },
  { id: "srv-3", name: "Social Media Campaign Pack", category: "Social", price: 2200, turnaround: "3 days" },
  { id: "srv-4", name: "Custom Event Invitation Suite", category: "Print", price: 1500, turnaround: "2 days" },
];

const DEFAULT_BOOKINGS = [
  { id: "BK-101", client: "Asha Patil", service: "Custom Event Invitation Suite", date: "2027-01-12", status: "Confirmed" },
  { id: "BK-102", client: "Patil Trader", service: "Brand Identity Kit", date: "2027-01-18", status: "In Review" },
];

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function getSession() {
  return read(STORAGE_KEYS.session, { signedIn: false, role: "client", user: "Guest" });
}

export function setSession(session) {
  write(STORAGE_KEYS.session, session);
}

export function getServices() {
  const existing = read(STORAGE_KEYS.services, null);
  if (!existing) {
    write(STORAGE_KEYS.services, DEFAULT_SERVICES);
    return DEFAULT_SERVICES;
  }
  return existing;
}

export function getBookings() {
  const existing = read(STORAGE_KEYS.bookings, null);
  if (!existing) {
    write(STORAGE_KEYS.bookings, DEFAULT_BOOKINGS);
    return DEFAULT_BOOKINGS;
  }
  return existing;
}

export function saveBookings(bookings) {
  write(STORAGE_KEYS.bookings, bookings);
}

export function resetCapstoneData() {
  write(STORAGE_KEYS.services, DEFAULT_SERVICES);
  write(STORAGE_KEYS.bookings, DEFAULT_BOOKINGS);
}