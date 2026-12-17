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
      return;
    }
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
    const pendingReports = reports.filter(r => !r.status || r.status === "pending").length;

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
      const catText = Array.isArray(p.categories) && p.categories.length > 0
        ? p.categories.join(", ")
        : (p.category || "—");
      tr.appendChild(createEl("td", { text: catText }));
      tr.appendChild(createEl("td", { text: p.location || "—" }));
      const verificationLabel =
        p.verificationStatus === "verified" ? "Verified" :
        p.verificationStatus === "rejected" ? "Rejected" :
        "Pending";
      const verBadgeClass =
        p.verificationStatus === "verified" ? "badge badge-verified" :
        p.verificationStatus === "rejected" ? "badge badge-suspended" :
        "badge badge-pending";
      const verTd = createEl("td");
      verTd.appendChild(createEl("span", { classes: verBadgeClass, text: verificationLabel }));
      tr.appendChild(verTd);

      const activeTd = createEl("td");
      activeTd.appendChild(createEl("span", {
        classes: p.isActive ? "badge badge-active" : "badge badge-suspended",
        text: p.isActive ? "Active" : "Suspended"
      }));
      tr.appendChild(activeTd);

      const actionTd = createEl("td");

      if (p.verificationStatus === "pending" || p.verificationStatus === "rejected") {
        const verifyBtn = createEl("button", {
          classes: "btn btn-success btn-sm",
          text: "Verify",
          attrs: { "data-provider-id": p.id, "data-action": "verify" }
        });
        verifyBtn.addEventListener("click", onProviderAction);
        actionTd.appendChild(verifyBtn);
      }

      if (p.verificationStatus === "pending") {
        const rejectBtn = createEl("button", {
          classes: "btn btn-danger btn-sm",
          text: "Reject",
          attrs: { "data-provider-id": p.id, "data-action": "reject" }
        });
        rejectBtn.addEventListener("click", onProviderAction);
        actionTd.appendChild(rejectBtn);
      }

      const btn = createEl("button", {
        classes: p.isActive ? "btn btn-outline btn-sm" : "btn btn-secondary btn-sm",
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
    try {
      if (action === "verify" || action === "reject") {
        if (typeof updateProviderVerification === "function") {
          const nextStatus = action === "verify" ? "verified" : "rejected";
          await updateProviderVerification(providerId, nextStatus);
          await initAdminDashboard();
        } else {
          console.error("updateProviderVerification is not defined");
        }
        return;
      }

      const makeActive = action === "reactivate";
      if (typeof updateProviderStatus === "function") {
        await updateProviderStatus(providerId, makeActive);
        await initAdminDashboard(); // refresh data
      } else {
        console.error("updateProviderStatus is not defined");
      }
    } catch (e) {
      console.error("Failed to update provider status:", e);
      alert(e.message || "Error updating provider status.");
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
      const statusTd = createEl("td");
      const statusCls = "status-badge status-" + String(r.status || "pending").toLowerCase();
      statusTd.appendChild(createEl("span", { classes: statusCls, text: r.status || "pending" }));
      tr.appendChild(statusTd);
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
      tr.appendChild(createEl("td", {
        text: r.reporter || (r.reporterId != null ? "User #" + r.reporterId : "N/A")
      }));

      const actionsTd = createEl("td");
      const dismissBtn = createEl("button", {
        classes: "btn btn-secondary btn-sm",
        text: "Dismiss",
        attrs: { "data-report-id": r.id, "data-action": "dismiss" }
      });
      const removeBtn = createEl("button", {
        classes: "btn btn-danger btn-sm",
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

  // Render Manage Categories table
  function renderCategories(categories) {
    const tbody = document.querySelector("#categories-table tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    categories.forEach(c => {
      const tr = createEl("tr");
      tr.appendChild(createEl("td", { text: c.id }));
      tr.appendChild(createEl("td", { text: c.name }));
      tr.appendChild(createEl("td", { text: c.description || "—" }));

      const statusTd = createEl("td");
      const badge = createEl("span", {
        classes: c.isActive ? "badge badge-active" : "badge badge-suspended",
        text: c.isActive ? "Active" : "Inactive"
      });
      statusTd.appendChild(badge);
      tr.appendChild(statusTd);

      const actionTd = createEl("td");

      const editBtn = createEl("button", {
        classes: "btn btn-secondary btn-sm",
        text: "Edit",
        attrs: { "data-category-id": c.id, "data-action": "edit" }
      });
      editBtn.addEventListener("click", () => startEditCategory(c));
      actionTd.appendChild(editBtn);

      const toggleBtn = createEl("button", {
        classes: c.isActive ? "btn btn-danger btn-sm" : "btn btn-success btn-sm",
        text: c.isActive ? "Deactivate" : "Activate",
        attrs: {
          "data-category-id": c.id,
          "data-action": c.isActive ? "deactivate" : "activate"
        }
      });
      toggleBtn.addEventListener("click", onCategoryStatusAction);
      actionTd.appendChild(toggleBtn);

      tr.appendChild(actionTd);
      tbody.appendChild(tr);
    });
  }

  function startEditCategory(category) {
    const idInput = document.getElementById("cat-edit-id");
    const nameInput = document.getElementById("cat-name");
    const descInput = document.getElementById("cat-desc");
    const submitBtn = document.getElementById("cat-submit-btn");
    const cancelBtn = document.getElementById("cat-cancel-btn");
    if (!idInput || !nameInput || !descInput) return;

    idInput.value = String(category.id);
    nameInput.value = category.name || "";
    descInput.value = category.description || "";
    if (submitBtn) submitBtn.textContent = "Save Changes";
    if (cancelBtn) cancelBtn.classList.remove("hidden");
    nameInput.focus();
  }

  function resetCategoryForm() {
    const idInput = document.getElementById("cat-edit-id");
    const nameInput = document.getElementById("cat-name");
    const descInput = document.getElementById("cat-desc");
    const submitBtn = document.getElementById("cat-submit-btn");
    const cancelBtn = document.getElementById("cat-cancel-btn");

    if (idInput) idInput.value = "";
    if (nameInput) nameInput.value = "";
    if (descInput) descInput.value = "";
    if (submitBtn) submitBtn.textContent = "Add Category";
    if (cancelBtn) cancelBtn.classList.add("hidden");
  }

  async function onCategorySubmit(event) {
    event.preventDefault();
    const editId = document.getElementById("cat-edit-id").value.trim();
    const name = document.getElementById("cat-name").value.trim();
    const description = document.getElementById("cat-desc").value.trim();

    if (!name) {
      alert("Please enter a category name.");
      return;
    }

    try {
      if (editId) {
        await updateCategory(editId, { name, description });
      } else {
        await addCategory({ name, description });
      }
      resetCategoryForm();
      await initAdminDashboard();
    } catch (e) {
      console.error("Failed to save category:", e);
      alert(e.message || "Error saving category.");
    }
  }

  async function onCategoryStatusAction(event) {
    const btn = event.currentTarget;
    const categoryId = btn.getAttribute("data-category-id");
    const action = btn.getAttribute("data-action");
    const makeActive = action === "activate";

    try {
      await updateCategoryStatus(categoryId, makeActive);
      await initAdminDashboard();
    } catch (e) {
      console.error("Failed to update category status:", e);
      alert(e.message || "Error updating category status.");
    }
  }

  let categoryFormBound = false;
  let adminNavBound = false;

  function switchAdminView(viewName) {
    const valid = ["overview", "providers", "categories", "requests", "reports", "logs"];
    const target = valid.includes(viewName) ? viewName : "overview";
    const titles = {
      overview: "Overview",
      providers: "Providers",
      categories: "Categories",
      requests: "Service Requests",
      reports: "Reports",
      logs: "Activity Logs"
    };

    document.querySelectorAll("[data-admin-panel]").forEach(panel => {
      panel.classList.toggle("active", panel.getAttribute("data-admin-panel") === target);
    });
    document.querySelectorAll(".admin-nav-link[data-admin-view]").forEach(link => {
      link.classList.toggle("active", link.getAttribute("data-admin-view") === target);
    });
    document.querySelectorAll(".admin-rail-btn[data-admin-view]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-admin-view") === target);
    });

    const crumb = document.getElementById("admin-breadcrumb-title");
    if (crumb) crumb.textContent = titles[target] || "Overview";
  }

  function applyTableFilter(inputId, tableId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll(`#${tableId} tbody tr`).forEach(row => {
      row.style.display = !q || row.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  }

  function bindTableSearch(inputId, tableId) {
    const input = document.getElementById(inputId);
    if (!input || input.dataset.bound) return;
    input.addEventListener("input", () => applyTableFilter(inputId, tableId));
    input.dataset.bound = "1";
  }

  function setupAdminUiNavigation() {
    if (adminNavBound) return;
    document.querySelectorAll("[data-admin-view]").forEach(el => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        switchAdminView(el.getAttribute("data-admin-view"));
      });
    });
    document.querySelectorAll("[data-admin-jump]").forEach(el => {
      el.addEventListener("click", () => {
        switchAdminView(el.getAttribute("data-admin-jump"));
      });
    });
    bindTableSearch("admin-providers-search", "providers-table");
    bindTableSearch("admin-categories-search", "categories-table");
    bindTableSearch("admin-requests-search", "requests-table");
    adminNavBound = true;
  }

  function setupCategoryListeners() {
    setupAdminUiNavigation();
    if (categoryFormBound) return;
    const form = document.getElementById("form-category");
    const cancelBtn = document.getElementById("cat-cancel-btn");
    if (form) {
      form.addEventListener("submit", onCategorySubmit);
      categoryFormBound = true;
    }
    if (cancelBtn) {
      cancelBtn.addEventListener("click", resetCategoryForm);
    }
    const logoutBtn = document.getElementById("admin-logout-btn");
    if (logoutBtn && !logoutBtn.dataset.bound) {
      logoutBtn.addEventListener("click", logout);
      logoutBtn.dataset.bound = "1";
    }
  }

  // Main init function
  async function initAdminDashboard() {
    setupCategoryListeners();
    try {
      if (typeof getCurrentUser === "function") {
        await getCurrentUser();
      }
      const [providers, requests, reports, logs, categories] = await Promise.all([
        getAllProvidersForAdmin(),
        getAllRequestsForAdmin(),
        getReports(),
        getActivityLogs(),
        typeof getAllCategoriesForAdmin === "function" ? getAllCategoriesForAdmin() : Promise.resolve([])
      ]);

      renderOverview(providers, requests, reports);
      renderProviders(providers);
      renderCategories(categories);
      renderRequests(requests);
      renderReports(reports);
      renderLogs(logs);
      applyTableFilter("admin-providers-search", "providers-table");
      applyTableFilter("admin-categories-search", "categories-table");
      applyTableFilter("admin-requests-search", "requests-table");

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
