
(async function loadDashboard() {
  const msg = document.getElementById("pageMessage");

  try {
    const data = await api("/api/dashboard");

    // Update dashboard statistics
    document.getElementById("totalDonors").textContent =
      data.totalDonors;

    document.getElementById("requestCount").textContent =
      data.emergencyRequests;

    // Generate blood group inventory
    const inventory = document.getElementById("inventory");

    const entries = Object.entries(data.counts || {});

    inventory.innerHTML = entries.map(([group, count]) => {
      const level =
        count <= 3 ? "low" :
        count <= 7 ? "medium" : "good";

      const label =
        count <= 3 ? "LOW AVAILABILITY" :
        count <= 7 ? "MODERATE" : "GOOD";

      return `
        <article class="blood-card">
          <span>Blood group</span>
          <strong>${escapeHtml(group)}</strong>
          <b>${Number(count)}</b>
          <div class="stock ${level}">${label}</div>
        </article>
      `;
    }).join("");

    // Display low inventory warning
    const alert = document.getElementById("lowAlert");

    if (data.lowStock && data.lowStock.length > 0) {
      alert.textContent =
        `Low donor count: ${data.lowStock.join(", ")}. ` +
        "Please verify availability with the blood bank team.";

      alert.classList.remove("hidden");
    } else {
      alert.classList.add("hidden");
    }

    // Create blood group distribution chart
    const chartCanvas = document.getElementById("bloodChart");

    if (typeof Chart === "undefined") {
      throw new Error("Chart.js could not be loaded. Check your internet connection.");
    }

    new Chart(chartCanvas, {
      type: "doughnut",

      data: {
        labels: entries.map(([group]) => group),

        datasets: [{
          label: "Registered donors",
          data: entries.map(([, count]) => Number(count)),

          backgroundColor: [
            "#c0392b",
            "#e67e22",
            "#2e86c1",
            "#8e44ad",
            "#16a085",
            "#d35400",
            "#34495e",
            "#7f8c8d"
          ],

          borderColor: "#ffffff",
          borderWidth: 4,
          hoverOffset: 9
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "66%",

        plugins: {
          legend: {
            position: "bottom",

            labels: {
              usePointStyle: true,
              pointStyle: "circle",
              padding: 20,
              font: {
                size: 12
              }
            }
          },

          tooltip: {
            callbacks: {
              label: function(context) {
                return ` ${context.label}: ${context.raw} donors`;
              }
            }
          }
        }
      }
    });

  } catch (error) {
    showMessage(msg, error.message);
    console.error("Dashboard loading error:", error);
  }
})();
