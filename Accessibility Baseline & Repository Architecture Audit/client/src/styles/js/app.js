import {
  getBookings,
  getServices,
  getSession,
  resetCapstoneData,
  saveBookings,
  setSession,
} from "./api.js";

const state = {
  session: getSession(),
  services: getServices(),
  bookings: getBookings(),
  category: "All",
  search: "",
  editingId: null,
};

const els = {
  authForm: document.getElementById("auth-form"),
  authUser: document.getElementById("auth-user"),
  authRole: document.getElementById("auth-role"),
  authStatus: document.getElementById("auth-status"),
  logoutBtn: document.getElementById("logout-btn"),
  categoryFilter: document.getElementById("category-filter"),
  searchInput: document.getElementById("search-input"),
  catalogList: document.getElementById("catalog-list"),
  bookingForm: document.getElementById("booking-form"),
  bookingId: document.getElementById("booking-id"),
  clientName: document.getElementById("client-name"),
  serviceSelect: document.getElementById("service-select"),
  bookingDate: document.getElementById("booking-date"),
  bookingStatus: document.getElementById("booking-status"),
  submitBookingBtn: document.getElementById("submit-booking-btn"),
  cancelEditBtn: document.getElementById("cancel-edit-btn"),
  bookingsBody: document.getElementById("bookings-tbody"),
  liveStatus: document.getElementById("live-status"),
  resetBtn: document.getElementById("reset-data-btn"),
};

function announce(message) {
  if (els.liveStatus) els.liveStatus.textContent = message;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderAuth() {
  const { signedIn, role, user } = state.session;
  if (els.authUser) els.authUser.value = signedIn ? user : "";
  if (els.authRole) els.authRole.value = role;
  if (els.authStatus) {
    els.authStatus.textContent = signedIn
      ? `Signed in as ${user} (${role.toUpperCase()})`
      : "Simulated Guest session — sign in to manage bookings.";
  }
}

function renderServiceOptions() {
  if (!els.serviceSelect) return;
  els.serviceSelect.innerHTML = state.services
    .map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)} (₹${s.price})</option>`)
    .join("");
}

function renderCatalog() {
  if (!els.catalogList) return;
  const q = state.search.trim().toLowerCase();
  const filtered = state.services.filter((item) => {
    const matchCat = state.category === "All" || item.category === state.category;
    const matchSearch = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  els.catalogList.innerHTML = filtered.length
    ? filtered
        .map(
          (item) => `
          <article class="card">
            <span class="badge">${escapeHtml(item.category)}</span>
            <h3>${escapeHtml(item.name)}</h3>
            <p><strong>₹${item.price}</strong> · ${escapeHtml(item.turnaround)}</p>
            <button type="button" class="btn select-service-btn" data-service="${escapeHtml(item.name)}">
              Book Package
            </button>
          </article>
        `
        )
        .join("")
    : `<p>No service packages match this filter.</p>`;
}

function renderBookings() {
  if (!els.bookingsBody) return;
  const canDelete = state.session.signedIn && state.session.role === "admin";

  els.bookingsBody.innerHTML = state.bookings
    .map(
      (b) => `
      <tr>
        <td>${escapeHtml(b.id)}</td>
        <td>${escapeHtml(b.client)}</td>
        <td>${escapeHtml(b.service)}</td>
        <td>${escapeHtml(b.date)}</td>
        <td>${escapeHtml(b.status)}</td>
        <td>
          <button type="button" class="btn edit-btn" data-id="${escapeHtml(b.id)}">Edit</button>
          <button
            type="button"
            class="btn delete-btn"
            data-id="${escapeHtml(b.id)}"
            ${canDelete ? "" : "disabled title='Admin sign-in required to delete'"}
          >Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function resetBookingForm() {
  state.editingId = null;
  els.bookingForm?.reset();
  if (els.bookingId) els.bookingId.value = "";
  if (els.submitBookingBtn) els.submitBookingBtn.textContent = "Create Booking";
  if (els.cancelEditBtn) els.cancelEditBtn.hidden = true;
}

els.authForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = els.authUser.value.trim() || "Client User";
  const role = els.authRole.value === "admin" ? "admin" : "client";
  state.session = { signedIn: true, role, user };
  setSession(state.session);
  renderAuth();
  renderBookings();
  announce(`Signed in as ${user} with ${role} role.`);
});

els.logoutBtn?.addEventListener("click", () => {
  state.session = { signedIn: false, role: "client", user: "Guest" };
  setSession(state.session);
  renderAuth();
  renderBookings();
  announce("Signed out of simulated session.");
});

els.categoryFilter?.addEventListener("change", (e) => {
  state.category = e.target.value;
  renderCatalog();
});

els.searchInput?.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderCatalog();
});

els.catalogList?.addEventListener("click", (e) => {
  const btn = e.target.closest(".select-service-btn");
  if (!btn || !els.serviceSelect) return;
  els.serviceSelect.value = btn.dataset.service;
  els.clientName?.focus();
  announce(`Selected ${btn.dataset.service} for booking.`);
});

els.bookingForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const client = els.clientName.value.trim();
  const service = els.serviceSelect.value;
  const date = els.bookingDate.value;
  const status = els.bookingStatus.value;

  if (!client || !date) {
    announce("Please enter client name and booking date.");
    return;
  }

  if (state.editingId) {
    state.bookings = state.bookings.map((b) =>
      b.id === state.editingId ? { ...b, client, service, date, status } : b
    );
    announce(`Updated booking ${state.editingId}.`);
  } else {
    const nextNum = 100 + state.bookings.length + 1;
    state.bookings = [
      { id: `BK-${nextNum}`, client, service, date, status },
      ...state.bookings,
    ];
    announce(`Created booking BK-${nextNum} for ${client}.`);
  }

  saveBookings(state.bookings);
  renderBookings();
  resetBookingForm();
});

els.cancelEditBtn?.addEventListener("click", resetBookingForm);

els.bookingsBody?.addEventListener("click", (e) => {
  const editBtn = e.target.closest(".edit-btn");
  if (editBtn) {
    const target = state.bookings.find((b) => b.id === editBtn.dataset.id);
    if (!target) return;
    state.editingId = target.id;
    els.clientName.value = target.client;
    els.serviceSelect.value = target.service;
    els.bookingDate.value = target.date;
    els.bookingStatus.value = target.status;
    els.submitBookingBtn.textContent = "Save Changes";
    els.cancelEditBtn.hidden = false;
    els.clientName.focus();
    return;
  }

  const delBtn = e.target.closest(".delete-btn");
  if (delBtn && state.session.signedIn && state.session.role === "admin") {
    state.bookings = state.bookings.filter((b) => b.id !== delBtn.dataset.id);
    saveBookings(state.bookings);
    renderBookings();
    announce(`Deleted booking ${delBtn.dataset.id}.`);
  }
});

els.resetBtn?.addEventListener("click", () => {
  resetCapstoneData();
  state.services = getServices();
  state.bookings = getBookings();
  renderCatalog();
  renderBookings();
  announce("Reset catalog and bookings to default seed data.");
});

renderAuth();
renderServiceOptions();
renderCatalog();
renderBookings();