const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");

function showMessage(element, text, type) {
  element.textContent = text;
  element.classList.remove("success", "error");
  if (type) element.classList.add(type);
}

if (bookingForm) {
  const pickupDateInput = document.getElementById("pickupDate");
  pickupDateInput.min = new Date().toISOString().split("T")[0];

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage(bookingMessage, "Submitting booking...", "");

    const payload = {
      customerName: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      pickupLocation: document.getElementById("pickupLocation").value.trim(),
      dropLocation: document.getElementById("dropLocation").value.trim(),
      pickupDate: document.getElementById("pickupDate").value,
      pickupTime: document.getElementById("pickupTime").value,
      cabType: document.getElementById("cabType").value,
      passengers: document.getElementById("passengers").value,
      specialNote: document.getElementById("specialNote").value.trim(),
    };

    try {
      const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      showMessage(
        bookingMessage,
        `Booking submitted successfully. Your booking ID is #${data.bookingId}.`,
        "success"
      );
      bookingForm.reset();
      pickupDateInput.min = new Date().toISOString().split("T")[0];
    } catch (error) {
      showMessage(bookingMessage, error.message || "Could not submit booking.", "error");
    }
  });
}
