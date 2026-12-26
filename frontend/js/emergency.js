const searchForm = document.getElementById("searchForm");
const matchRows = document.getElementById("matchRows");
searchForm.addEventListener("submit", async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(searchForm));
  try {
    const rows = await api("/api/emergency/search", { method: "POST", body: JSON.stringify(data) });
    matchRows.innerHTML = rows.length ? rows.map(d => `<tr><td>${escapeHtml(d.name)}</td><td><span class="blood-tag">${escapeHtml(d.blood_group)}</span></td><td>${escapeHtml(d.city)}</td><td>${escapeHtml(d.phone || "—")}</td></tr>`).join("") : '<tr><td colspan="4">No matching donor records found.</td></tr>';
    showMessage(document.getElementById("searchMessage"), `${rows.length} matching record(s) found. Confirm current availability directly before acting.`, true);
  } catch (error) { showMessage(document.getElementById("searchMessage"), error.message); }
});
document.getElementById("requestForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  try {
    await api("/api/emergency", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    showMessage(document.getElementById("requestMessage"), "Emergency request saved.", true);
    form.reset(); loadRequests();
  } catch (error) { showMessage(document.getElementById("requestMessage"), error.message); }
});
async function loadRequests() {
  const body = document.getElementById("requestRows");
  try {
    const rows = await api("/api/emergency");
    body.innerHTML = rows.length ? rows.map(r => `<tr><td>${escapeHtml(r.patient_name)}</td><td>${escapeHtml(r.blood_group)}</td><td>${escapeHtml(r.city)}</td><td>${escapeHtml(r.contact_phone || "—")}</td><td>${escapeHtml(r.status)}</td><td>${escapeHtml(r.created_at)}</td></tr>`).join("") : '<tr><td colspan="6">No requests yet.</td></tr>';
  } catch (error) { body.innerHTML = `<tr><td colspan="6">${escapeHtml(error.message)}</td></tr>`; }
}
loadRequests();
