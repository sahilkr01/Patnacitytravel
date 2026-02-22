const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const tokenKey = "patna_cab_admin_token";
const adminNameKey = "patna_cab_admin_name";

function setMessage(text, type) {
  loginMessage.textContent = text;
  loginMessage.classList.remove("success", "error");
  if (type) loginMessage.classList.add(type);
}

if (localStorage.getItem(tokenKey)) {
  window.location.href = "./dashboard.html";
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setMessage("Signing in...", "");

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem(tokenKey, data.token);
      localStorage.setItem(adminNameKey, data.admin.name);
      setMessage("Login successful. Redirecting...", "success");

      setTimeout(() => {
        window.location.href = "./dashboard.html";
      }, 500);
    } catch (error) {
      setMessage(error.message || "Could not login.", "error");
    }
  });
}
