(() => {
  const roles = ["Super Admin", "Company Admin", "HR Manager", "Department Manager", "Employee"];
  const demoNotifications = [
    { title: "Leave request needs approval", detail: "Mia Chen requested 2 days of annual leave.", unread: true },
    { title: "Attendance review", detail: "5 missing punches require your review.", unread: true },
    { title: "New employee joined", detail: "Noah Williams completed onboarding.", unread: false },
    { title: "Payroll draft is ready", detail: "December payroll is ready for review.", unread: false }
  ];

  function initializeTheme() {
    const theme = CrewNestStorage.get("theme", "light");
    document.documentElement.dataset.theme = theme;
  }

  function roleLinks(role) {
    const base = [
      ["Dashboard", "dashboard.html", "bi-grid"],
      ["Employees", "pages/modules.html?module=Employees", "bi-person-badge"],
      ["Organization", "pages/modules.html?module=Organization", "bi-diagram-3"],
      ["Attendance", "pages/modules.html?module=Attendance", "bi-clock"],
      ["Leave", "pages/modules.html?module=Leave", "bi-calendar2-check"],
      ["Shifts", "pages/modules.html?module=Shifts", "bi-calendar-week"],
      ["Payroll", "pages/modules.html?module=Payroll", "bi-cash-stack"],
      ["Recruitment", "pages/modules.html?module=Recruitment", "bi-person-plus"],
      ["Performance", "pages/modules.html?module=Performance", "bi-bar-chart"],
      ["Expenses", "pages/modules.html?module=Expenses", "bi-receipt"],
      ["Assets", "pages/modules.html?module=Assets", "bi-laptop"],
      ["Reports", "pages/modules.html?module=Reports", "bi-file-earmark-bar-graph"]
    ];
    if (role === "Employee") {
      return [
        ["Dashboard", "dashboard.html", "bi-grid"],
        ["My Profile", "pages/modules.html?module=My%20Profile", "bi-person"],
        ["My Attendance", "pages/modules.html?module=My%20Attendance", "bi-clock"],
        ["My Leaves", "pages/modules.html?module=My%20Leaves", "bi-calendar2-check"],
        ["My Payslips", "pages/modules.html?module=My%20Payslips", "bi-cash-stack"],
        ["My Expenses", "pages/modules.html?module=My%20Expenses", "bi-receipt"],
        ["My Assets", "pages/modules.html?module=My%20Assets", "bi-laptop"],
        ["Notifications", "pages/modules.html?module=Notifications", "bi-bell"]
      ];
    }
    if (role === "Department Manager") {
      return base.filter((item) => ["Dashboard", "Employees", "Attendance", "Leave", "Performance", "Reports"].includes(item[0]));
    }
    if (role === "HR Manager") {
      return base.filter((item) => item[0] !== "Organization");
    }
    return base;
  }

  function renderLayout() {
    const shell = document.querySelector("[data-app-shell]");
    if (!shell) return;
    const role = CrewNestStorage.get("demoRole", "Super Admin");
    const session = CrewNestStorage.get("demoSession", {});
    const currentPath = window.location.pathname;
    const rootPrefix = currentPath.includes("/pages/") ? "../../" : "";
    const links = roleLinks(role);

    shell.insertAdjacentHTML("afterbegin", `
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-brand">
          <span class="brand-mark"><i class="bi bi-hexagon-fill"></i></span>
          <span class="brand-text">CrewNest</span>
        </div>
        <nav class="p-2" aria-label="Main navigation">
          <div class="nav-section">Workspace</div>
          ${links.map(([label, href, icon]) => {
            const active = currentPath.endsWith(href.replace("../../", "")) ||
              (label === "Dashboard" && currentPath.endsWith("dashboard.html"));
            return `<a class="nav-link ${active ? "active" : ""}" href="${rootPrefix}${href}" title="${label}">
              <i class="bi ${icon}"></i><span class="nav-label">${label}</span>
            </a>`;
          }).join("")}
        </nav>
      </aside>
      <header class="topbar">
        <button class="topbar-icon me-3" id="sidebarToggle" type="button" aria-label="Toggle sidebar">
          <i class="bi bi-list"></i>
        </button>
        <div class="topbar-search flex-grow-1">
          <div class="search-box">
            <i class="bi bi-search"></i>
            <input class="form-control form-control-sm" id="globalSearch" type="search" placeholder="Search employees, documents...">
          </div>
        </div>
        <div class="d-flex align-items-center gap-2 ms-auto">
          <div class="dropdown d-none d-md-block">
            <button class="topbar-icon" type="button" data-bs-toggle="dropdown" aria-label="Theme">
              <i class="bi bi-moon-stars"></i>
            </button>
            <div class="dropdown-menu dropdown-menu-end p-2">
              <button class="dropdown-item rounded-2" type="button" data-theme-choice="light"><i class="bi bi-sun me-2"></i>Light theme</button>
              <button class="dropdown-item rounded-2" type="button" data-theme-choice="dark"><i class="bi bi-moon me-2"></i>Dark theme</button>
            </div>
          </div>
          <div class="dropdown">
            <button class="topbar-icon position-relative" type="button" data-bs-toggle="dropdown" aria-label="Notifications">
              <i class="bi bi-bell"></i>
              <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">2</span>
            </button>
            <div class="dropdown-menu dropdown-menu-end p-0" style="width:340px">
              <div class="d-flex justify-content-between align-items-center p-3 border-bottom">
                <strong>Notifications</strong>
                <button class="btn btn-link btn-sm p-0" type="button" id="markRead">Mark all read</button>
              </div>
              <div id="notificationMenu">
                ${demoNotifications.map((item) => `
                  <div class="notification-item ${item.unread ? "unread" : ""}">
                    <span class="brand-mark" style="width:34px;height:34px"><i class="bi bi-bell"></i></span>
                    <div><strong class="d-block">${item.title}</strong><small class="text-muted">${item.detail}</small></div>
                  </div>`).join("")}
              </div>
            </div>
          </div>
          <div class="dropdown">
            <button class="btn d-flex align-items-center gap-2 p-1" type="button" data-bs-toggle="dropdown" aria-label="User menu">
              <span class="avatar d-grid place-items-center bg-primary text-white">${(session.name || "Olivia Martin").split(" ").map(n => n[0]).join("")}</span>
              <span class="d-none d-md-block text-start">
                <strong class="d-block" style="font-size:13px">${CrewNestUtils.escapeHtml(session.name || "Olivia Martin")}</strong>
                <small class="text-muted">${CrewNestUtils.escapeHtml(role)}</small>
              </span>
              <i class="bi bi-chevron-down text-muted d-none d-md-block"></i>
            </button>
            <div class="dropdown-menu dropdown-menu-end">
              <a class="dropdown-item" href="${rootPrefix}pages/modules.html?module=My%20Profile"><i class="bi bi-person me-2"></i>My profile</a>
              <a class="dropdown-item" href="${rootPrefix}pages/modules.html?module=Settings"><i class="bi bi-gear me-2"></i>Settings</a>
              <hr class="dropdown-divider">
              <button class="dropdown-item" type="button" id="demoLogout"><i class="bi bi-box-arrow-right me-2"></i>Sign out</button>
            </div>
          </div>
        </div>
      </header>
    `);

    shell.insertAdjacentHTML("beforeend", `
      <div class="toast-container position-fixed bottom-0 end-0 p-3" id="toastHost"></div>
    `);
  }

  function bindLayout() {
    const shell = document.querySelector("[data-app-shell]");
    document.getElementById("sidebarToggle")?.addEventListener("click", () => {
      if (window.innerWidth < 992) shell.classList.toggle("sidebar-open");
      else shell.classList.toggle("sidebar-collapsed");
    });
    document.querySelectorAll("[data-theme-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        const theme = button.dataset.themeChoice;
        document.documentElement.dataset.theme = theme;
        CrewNestStorage.set("theme", theme);
        CrewNestUtils.toast(`${theme === "dark" ? "Dark" : "Light"} theme enabled`);
      });
    });
    document.getElementById("markRead")?.addEventListener("click", (event) => {
      event.preventDefault();
      document.querySelectorAll(".notification-item").forEach((item) => item.classList.remove("unread"));
      CrewNestUtils.toast("All notifications marked as read");
    });
    document.getElementById("demoLogout")?.addEventListener("click", () => {
      CrewNestAuth.logout();
      window.location.href = `${window.location.pathname.includes("/pages/") ? "../../" : ""}login.html`;
    });
  }

  function addRoleControl() {
    const control = document.querySelector("[data-role-switcher]");
    if (!control) return;
    const role = CrewNestStorage.get("demoRole", "Super Admin");
    control.innerHTML = `
      <div class="role-banner d-flex align-items-center gap-2">
        <span>Demo role:</span>
        <select class="form-select form-select-sm" style="width:auto" aria-label="Demo role switcher">
          ${roles.map((item) => `<option ${item === role ? "selected" : ""}>${item}</option>`).join("")}
        </select>
      </div>`;
    control.querySelector("select").addEventListener("change", (event) => {
      CrewNestStorage.set("demoRole", event.target.value);
      CrewNestUtils.toast("Demo role updated — this is not real authorization");
      setTimeout(() => window.location.reload(), 350);
    });
  }

  initializeTheme();
  document.addEventListener("DOMContentLoaded", () => {
    CrewNestAuth.requireAuth();
    renderLayout();
    bindLayout();
    addRoleControl();
  });
})();
