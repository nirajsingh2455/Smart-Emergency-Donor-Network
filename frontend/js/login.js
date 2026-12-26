const form = document.getElementById("loginForm");
const message = document.getElementById("message");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  try {
    await api("/api/auth/login", { method: "POST", body: JSON.stringify(values) });
    window.location.href = "/dashboard";
  } catch (error) { showMessage(message, error.message); }
});
