
const tbody = document.getElementById("donorRows");
const message = document.getElementById("donorMessage");

const searchInput = document.getElementById("searchInput");
const groupFilter = document.getElementById("groupFilter");
const searchBtn = document.getElementById("searchBtn");

// Format date safely without timezone shifts
function formatDonationDate(date) {
  if (!date || date === "0000-00-00") return "—";

  const parts = String(date).slice(0, 10).split("-");

  if (parts.length !== 3) return "—";

  const [year, month, day] = parts;

  if (!year || !month || !day) return "—";

  return `${day}/${month}/${year}`;
}

// Calculate date-based reminder
function getDonationReminder(date) {
  if (!date || date === "0000-00-00") {
    return {
      label: "Not available",
      className: "not-eligible"
    };
  }

  const parts = String(date).slice(0, 10).split("-").map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return {
      label: "Unknown",
      className: "not-eligible"
    };
  }

  const [year, month, day] = parts;
  const lastDate = new Date(year, month - 1, day);
  const today = new Date();

  lastDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(lastDate.getTime()) || lastDate > today) {
    return {
      label: "Check date",
      className: "not-eligible"
    };
  }

  const days = Math.floor(
    (today.getTime() - lastDate.getTime()) / 86400000
  );

  return days >= 90
    ? {
        label: "90-day interval passed*",
        className: "eligible"
      }
    : {
        label: "Within 90 days",
        className: "not-eligible"
      };
}

// Display empty state
function showEmptyState(text) {
  tbody.innerHTML = `
    <tr>
      <td colspan="10" class="empty-donors">
        ${escapeHtml(text)}
      </td>
    </tr>
  `;
}

// Load donor records
async function loadDonors() {
  const search = searchInput.value.trim();
  const group = groupFilter.value;

  const params = new URLSearchParams();

  if (search) params.set("search", search);
  if (group) params.set("blood_group", group);

  searchBtn.disabled = true;
  searchBtn.textContent = "Searching...";

  showMessage(message, "");

  try {
    const rows = await api(`/api/donors?${params.toString()}`);

    if (!Array.isArray(rows)) {
      throw new Error("Unexpected donor data received.");
    }

    if (rows.length === 0) {
      showEmptyState("No donors found. Try another search.");
      return;
    }

    tbody.innerHTML = rows.map(d => {
      const reminder = getDonationReminder(d.last_donation);

      const id = escapeHtml(d.id);
      const lastDate = formatDonationDate(d.last_donation);

      return `
        <tr>
          <td>#${id}</td>

          <td>
            <b>${escapeHtml(d.name)}</b>
          </td>

          <td>${escapeHtml(d.age ?? "—")}</td>

          <td>${escapeHtml(d.gender || "—")}</td>

          <td>
            <span class="blood-tag">
              ${escapeHtml(d.blood_group || "—")}
            </span>
          </td>

          <td>${escapeHtml(d.phone || "—")}</td>

          <td>${escapeHtml(d.city || "—")}</td>

          <td>${escapeHtml(lastDate)}</td>

          <td>
            <span class="${reminder.className}">
              ${escapeHtml(reminder.label)}
            </span>
          </td>

          <td>
            <div class="donor-actions">
              <button
                class="action-link edit"
                data-edit="${id}"
                type="button"
              >
                Edit
              </button>

              <button
                class="action-link"
                data-delete="${id}"
                type="button"
              >
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    showMessage(
      message,
      "*Date-based reminder only. This does not confirm medical eligibility.",
      false
    );

  } catch (error) {
    showEmptyState(error.message || "Unable to load donors.");
    showMessage(message, "Please try again.", false);

    console.error("Donor loading error:", error);

  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}

// Search button
searchBtn.addEventListener("click", loadDonors);

// Search using Enter key
searchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    loadDonors();
  }
});

// Blood group filter
groupFilter.addEventListener("change", loadDonors);

// Edit and delete actions
tbody.addEventListener("click", async event => {

  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");

  // Edit donor
  if (editButton) {
    const id = editButton.dataset.edit;

    window.location.href =
      `/add-donor?id=${encodeURIComponent(id)}`;

    return;
  }

  // Delete donor
  if (deleteButton) {
    const id = deleteButton.dataset.delete;

    const confirmed = confirm(
      "Are you sure you want to delete this donor record?"
    );

    if (!confirmed) return;

    try {
      deleteButton.disabled = true;
      deleteButton.textContent = "Deleting...";

      await api(`/api/donors/${encodeURIComponent(id)}`, {
        method: "DELETE"
      });

      showMessage(message, "Donor deleted successfully.", true);

      await loadDonors();

    } catch (error) {
      showMessage(message, error.message || "Unable to delete donor.");

      console.error("Donor deletion error:", error);
    }
  }
});

// Initial loading
loadDonors();
