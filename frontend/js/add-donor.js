
const form = document.getElementById("donorForm");
const msg = document.getElementById("formMessage");
const saveBtn = document.getElementById("saveBtn");

const id = new URLSearchParams(location.search).get("id");

let isSubmitting = false;

// Edit donor mode
if (id) {
  document.getElementById("formTitle").textContent = "Edit donor";
  saveBtn.textContent = "Loading donor...";
  saveBtn.disabled = true;

  form.querySelectorAll("input, select, textarea").forEach(field => {
    field.disabled = true;
  });

  api(`/api/donors/${encodeURIComponent(id)}`)
    .then(donor => {
      for (const [key, value] of Object.entries(donor)) {
        const field = form.elements.namedItem(key);

        if (field) {
          field.value = value ?? "";
        }
      }

      form.querySelectorAll("input, select, textarea").forEach(field => {
        field.disabled = false;
      });

      saveBtn.textContent = "Update donor";
      saveBtn.disabled = false;
    })
    .catch(error => {
      showMessage(msg, error.message);

      saveBtn.textContent = "Unable to load donor";
      saveBtn.disabled = true;
    });
}

// Add or update donor
form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isSubmitting) return;

  const data = Object.fromEntries(new FormData(form));

  isSubmitting = true;
  saveBtn.disabled = true;
  saveBtn.textContent = id ? "Updating..." : "Saving...";

  try {
    await api(
      id
        ? `/api/donors/${encodeURIComponent(id)}`
        : "/api/donors",
      {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data)
      }
    );

    showMessage(
      msg,
      id
        ? "Donor updated successfully."
        : "Donor added successfully.",
      true
    );

    saveBtn.textContent = "Success!";

    setTimeout(() => {
      location.href = "/donors";
    }, 1000);

  } catch (error) {
    showMessage(msg, error.message);

    isSubmitting = false;
    saveBtn.disabled = false;
    saveBtn.textContent = id ? "Update donor" : "Save Donor";
  }
});
