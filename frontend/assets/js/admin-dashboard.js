const tokenKey = "patna_cab_admin_token";
const adminNameKey = "patna_cab_admin_name";
const token = localStorage.getItem(tokenKey);

if (!token) {
  window.location.href = "./login.html";
}

const adminName = document.getElementById("adminName");
const dashboardMessage = document.getElementById("dashboardMessage");
const bookingsTableBody = document.getElementById("bookingsTableBody");
const logoutBtn = document.getElementById("logoutBtn");
const refreshBtn = document.getElementById("refreshBtn");

const totalBookingsElement = document.getElementById("totalBookings");
const pendingBookingsElement = document.getElementById("pendingBookings");
const confirmedBookingsElement = document.getElementById("confirmedBookings");
const completedBookingsElement = document.getElementById("completedBookings");

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"];

function setMessage(text, type) {
  dashboardMessage.textContent = text;
  dashboardMessage.classList.remove("success", "error");
  if (type) dashboardMessage.classList.add(type);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}

function getStatusClass(status) {
  return `status-${status}`;
}

function formatDateTime(dateText, timeText) {
  const date = new Date(dateText);
  const formattedDate = Number.isNaN(date.getTime()) ? dateText : date.toLocaleDateString();
  return `${formattedDate} ${String(timeText).slice(0, 5)}`;
}

function bookingRowTemplate(booking) {
  const options = STATUS_OPTIONS.map(
    (status) =>
      `<option value="${status}" ${booking.status === status ? "selected" : ""}>${status.toUpperCase()}</option>`
  ).join("");

  return `
    <tr>
      <td>#${booking.id}</td>
      <td>
        ${escapeHtml(booking.customerName)}
        <div class="muted">${escapeHtml(booking.specialNote || "")}</div>
      </td>
      <td>${escapeHtml(booking.phone)}</td>
      <td>
        <div>${escapeHtml(booking.pickupLocation)}</div>
        <div class="muted">to ${escapeHtml(booking.dropLocation)}</div>
      </td>
      <td>${formatDateTime(booking.pickupDate, booking.pickupTime)}</td>
      <td>${escapeHtml(booking.cabType)}</td>
      <td>${booking.passengers}</td>
      <td>
        <span class="status-badge ${getStatusClass(booking.status)}">${booking.status}</span>
      </td>
      <td>
        <div class="status-row">
          <select id="status-${booking.id}">${options}</select>
          <button class="update-btn" data-booking-id="${booking.id}">Update</button>
        </div>
      </td>
    </tr>
  `;
}

async function fetchWithAuth(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

async function loadDashboard() {
  setMessage("Loading dashboard...", "");
  try {
    adminName.textContent = localStorage.getItem(adminNameKey) || "Admin";

    const [dashboardData, bookingsData] = await Promise.all([
      fetchWithAuth(`${window.APP_CONFIG.API_BASE_URL}/admin/dashboard`),
      fetchWithAuth(`${window.APP_CONFIG.API_BASE_URL}/admin/bookings`),
    ]);

    const stats = dashboardData.stats;
    totalBookingsElement.textContent = stats.totalBookings;
    pendingBookingsElement.textContent = stats.pendingBookings;
    confirmedBookingsElement.textContent = stats.confirmedBookings;
    completedBookingsElement.textContent = stats.completedBookings;

    if (!bookingsData.bookings.length) {
      bookingsTableBody.innerHTML =
        '<tr><td colspan="9">No bookings found yet.</td></tr>';
    } else {
      bookingsTableBody.innerHTML = bookingsData.bookings.map(bookingRowTemplate).join("");
    }

    attachStatusButtons();
    setMessage("Dashboard updated.", "success");
  } catch (error) {
    if (error.message.toLowerCase().includes("unauthorized")) {
      localStorage.removeItem(tokenKey);
      localStorage.removeItem(adminNameKey);
      window.location.href = "./login.html";
      return;
    }
    setMessage(error.message || "Could not load dashboard.", "error");
  }
}

function attachStatusButtons() {
  const buttons = document.querySelectorAll(".update-btn");
  buttons.forEach((button) => {
    button.addEventListener("click", async () => {
      const bookingId = button.dataset.bookingId;
      const select = document.getElementById(`status-${bookingId}`);
      const status = select.value;
      button.disabled = true;
      button.textContent = "Saving...";

      try {
        await fetchWithAuth(`${window.APP_CONFIG.API_BASE_URL}/admin/bookings/${bookingId}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        });
        setMessage(`Booking #${bookingId} updated to ${status}.`, "success");
        await loadDashboard();
      } catch (error) {
        setMessage(error.message || "Could not update booking.", "error");
      } finally {
        button.disabled = false;
        button.textContent = "Update";
      }
    });
  });
}

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(adminNameKey);
  window.location.href = "./login.html";
});

refreshBtn.addEventListener("click", loadDashboard);

loadDashboard();
