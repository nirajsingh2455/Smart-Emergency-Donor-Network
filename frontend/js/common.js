async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    credentials: "same-origin"
  });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (response.status === 401) { window.location.href = "/"; throw new Error("Please log in again."); }
  if (!response.ok) throw new Error(data?.message || "Something went wrong.");
  return data;
}
function showMessage(element, message, success = false) {
  if (!element) return;
  element.textContent = message || "";
  element.className = `form-message${success ? " success" : ""}`;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]));
}
const logout = document.getElementById("logoutBtn");
if (logout) logout.addEventListener("click", async () => {
  try { await api("/api/auth/logout", { method: "POST", body: "{}" }); }
  finally { window.location.href = "/"; }
});
