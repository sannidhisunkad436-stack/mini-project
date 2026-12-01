// js/admin.js
// Admin Dashboard logic for ServiceMatch
// Requires the auth, api modules to be loaded before this script.
// This script is referenced from pages/admin.html with defer, so DOM is ready.

(function () {
  // Ensure admin role
  if (typeof requireRole === "function") {
    try {
      requireRole("admin");
    } catch (e) {
      console.error("Admin role verification failed:", e);
      // If verification redirects or throws, stop further execution.
      return;
    }
  } else {
    console.warn("requireRole not found; assuming admin access.");
  }

  // Helper to create element with optional classes and text
  function createEl(tag, options = {}) {
    const el = document.createElement(tag);
    if (options.classes) el.className = options.classes;
    if (options.text) el.textContent = options.text;
    if (options.html) el.innerHTML = options.html;
    if (options.attrs) {
      for (const [k, v] of Object.entries(options.attrs)) {
        el.setAttribute(k, v);
      }
    }
    return el;
  }

  // Render overview counts
  function renderOverview(providers, requests, reports) {
    const totalProviders = providers.length;
    const verified = providers.filter(p => p.verificationStatus === "verified").length;
    const pending = providers.filter(p => p.verificationStatus === "pending").length;
    const active = providers.filter(p => p.isActive).length;
    const suspended = providers.filter(p => !p.isActive).length;
    const totalRequests = requests.length;
    const totalReviews = providers.reduce((sum, p) => sum + (p.totalReviews || 0), 0);
    const pendingReports = reports.filter(r => r.status === "pending").length;

    const setCount = (id, value) => {
      const el = document.querySelector(`${id} .count`);
      if (el) el.textContent = value;
    };

    setCount("#card-total-providers", totalProviders);
    setCount("#card-verified-providers", verified);
    setCount("#card-pending-providers", pending);
    setCount("#card-active-providers", active);
    setCount("#card-suspended-providers", suspended);
    setCount("#card-total-requests", totalRequests);
    setCount("#card-total-reviews", totalReviews);
    setCount("#card-pending-reports", pendingReports);
  }

  // Render providers table
  function renderProviders(providers) {
    const tbody = document.querySelector("#providers-table tbody");
    tbody.innerHTML = "";
    providers.forEach(p => {
      const tr = createEl("tr");
      tr.appendChild(createEl("td", { text: p.id }));
      tr.appendChild(createEl("td", { text: p.name }));
      tr.appendChild(createEl("td", { text: p.category }));
      tr.appendChild(createEl("td", { text: p.location }));
      tr.appendChild(createEl("td", {
  text: p.verificationStatus === "verified" ? "Verified" : "Pending"
}));
      tr.appendChild(createEl("td", { text: p.isActive ? "Yes" : "No" }));

      const actionTd = createEl("td");
      const btn = createEl("button", {
        classes: "btn",
        text: p.isActive ? "Suspend" : "Reactivate",
        attrs: { "data-provider-id": p.id, "data-action": p.isActive ? "suspend" : "reactivate" }
      });
      btn.addEventListener("click", onProviderAction);
      actionTd.appendChild(btn);
      tr.appendChild(actionTd);
      tbody.appendChild(tr);
    });
  }

  // Provider action click handler
  async function onProviderAction(event) {
    const btn = event.currentTarget;
    const providerId = btn.getAttribute("data-provider-id");
    const action = btn.getAttribute("data-action");
    const makeActive = action === "reactivate";
    try {
      if (typeof updateProviderStatus === "function") {
        await updateProviderStatus(providerId, makeActive);
        await initAdminDashboard(); // refresh data
      } else {
        console.error("updateProviderStatus is not defined");
      }
    } catch (e) {
      console.error("Failed to update provider status:", e);
      alert("Error updating provider status.");
    }
  }

  // Render requests table (read‑only)
  function renderRequests(requests) {
    const tbody = document.querySelector("#requests-table tbody");
    tbody.innerHTML = "";
    requests.forEach(r => {
      const tr = createEl("tr");
      tr.appendChild(createEl("td", { text: r.id }));
      tr.appendChild(createEl("td", { text: r.customerName }));
      tr.appendChild(createEl("td", { text: r.providerName }));
      tr.appendChild(createEl("td", { text: r.service }));
      tr.appendChild(createEl("td", { text: r.preferredDate || "Not specified" }));
      tr.appendChild(createEl("td", { text: r.preferredTime || "Not specified" }));
      tr.appendChild(createEl("td", { text: r.status }));
      tbody.appendChild(tr);
    });
  }

  // Render reports table with actions
  function renderReports(reports) {
    const tbody = document.querySelector("#reports-table tbody");
    tbody.innerHTML = "";
    reports.forEach(r => {
      const tr = createEl("tr");
      tr.appendChild(createEl("td", { text: r.id }));
      tr.appendChild(createEl("td", { text: r.type }));
      tr.appendChild(createEl("td", { text: r.targetId }));
      tr.appendChild(createEl("td", { text: r.reason }));
      tr.appendChild(createEl("td", { text: r.reporter }));

      const actionsTd = createEl("td");
      const dismissBtn = createEl("button", {
        classes: "btn",
        text: "Dismiss",
        attrs: { "data-report-id": r.id, "data-action": "dismiss" }
      });
      const removeBtn = createEl("button", {
        classes: "btn",
        text: "Remove Content",
        attrs: { "data-report-id": r.id, "data-action": "removeContent" }
      });
      dismissBtn.addEventListener("click", onReportAction);
      removeBtn.addEventListener("click", onReportAction);
      actionsTd.appendChild(dismissBtn);
      actionsTd.appendChild(document.createTextNode(" "));
      actionsTd.appendChild(removeBtn);
      tr.appendChild(actionsTd);
      tbody.appendChild(tr);
    });
  }

  async function onReportAction(event) {
    const btn = event.currentTarget;
    const reportId = btn.getAttribute("data-report-id");
    const action = btn.getAttribute("data-action");
    try {
      if (typeof resolveReport === "function") {
        await resolveReport(reportId, action);
        await initAdminDashboard();
      } else {
        console.error("resolveReport is not defined");
      }
    } catch (e) {
      console.error("Failed to resolve report:", e);
      alert("Error processing report.");
    }
  }

  // Render activity logs table
  function renderLogs(logs) {
    const tbody = document.querySelector("#logs-table tbody");
    tbody.innerHTML = "";
    // Assuming logs are objects {timestamp, action, target}
    const sorted = logs.slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    sorted.forEach(l => {
      const tr = createEl("tr");
      tr.appendChild(createEl("td", { text: new Date(l.timestamp).toLocaleString() }));
      tr.appendChild(createEl("td", { text: l.action }));
      tr.appendChild(createEl("td", { text: l.target }));
      tbody.appendChild(tr);
    });
  }

  // Main init function
  // Main init function
async function initAdminDashboard() {
  try {
    const [providers, requests, reports, logs] = await Promise.all([
      getAllProvidersForAdmin(),
      getAllRequestsForAdmin(),
      getReports(),
      getActivityLogs()
    ]);

    renderOverview(providers, requests, reports);
    renderProviders(providers);
    renderRequests(requests);
    renderReports(reports);
    renderLogs(logs);

  } catch (e) {
    console.error("Failed to initialise admin dashboard:", e);
    alert("Error loading dashboard data.");
  }
}
  // Run after DOM ready (defer already ensures this, but safety)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAdminDashboard);
  } else {
    initAdminDashboard();
  }
})();
