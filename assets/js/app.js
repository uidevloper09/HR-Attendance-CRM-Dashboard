(() => {
  const navigation = {
    super_admin: [["Dashboard","dashboard.html","bi-grid"],["Company Management","pages/modules.html?module=Company%20Management","bi-buildings"],["All Companies","pages/modules.html?module=All%20Companies","bi-list-ul"],["Subscription Plans","pages/modules.html?module=Subscription%20Plans","bi-credit-card"],["Billing and Payments","pages/modules.html?module=Billing%20and%20Payments","bi-cash-stack"],["Platform Users","pages/modules.html?module=Platform%20Users","bi-person-gear"],["System Reports","pages/modules.html?module=System%20Reports","bi-file-earmark-bar-graph"],["Notifications","pages/modules.html?module=Notifications","bi-bell"],["My Profile","pages/profile.html","bi-person"],["Settings","pages/settings.html","bi-gear"]],
    company_admin: [["Dashboard","dashboard.html","bi-grid"],["Employee Management","pages/company-admin/employee-management.html","bi-person-badge"],["Organization","pages/company-admin/organization.html","bi-diagram-3"],["Departments","pages/company-admin/departments.html","bi-diagram-2"],["Designations","pages/company-admin/designations.html","bi-award"],["Attendance","pages/company-admin/attendance.html","bi-clock"],["Leave Management","pages/company-admin/leave-management.html","bi-calendar2-check"],["Shift Management","pages/company-admin/shift-management.html","bi-calendar-week"],["Payroll","pages/company-admin/payroll.html","bi-cash-stack"],["Recruitment","pages/company-admin/recruitment.html","bi-person-plus"],["Performance","pages/company-admin/performance.html","bi-bar-chart"],["Expenses","pages/company-admin/expenses.html","bi-receipt"],["Assets","pages/company-admin/assets.html","bi-laptop"],["Reports","pages/company-admin/reports.html","bi-file-earmark-bar-graph"],["Notifications","pages/modules.html?module=Notifications","bi-bell"],["My Profile","pages/profile.html","bi-person"],["Settings","pages/settings.html","bi-gear"]],
    hr_manager: [["Dashboard","dashboard.html","bi-grid"],["Employee Management","pages/modules.html?module=Employee%20Management","bi-person-badge"],["Employee Directory","pages/modules.html?module=Employee%20Directory","bi-people"],["Onboarding","pages/modules.html?module=Onboarding","bi-person-check"],["Offboarding","pages/modules.html?module=Offboarding","bi-person-x"],["Attendance","pages/modules.html?module=Attendance","bi-clock"],["Leave Management","pages/modules.html?module=Leave%20Management","bi-calendar2-check"],["Leave Approvals","pages/modules.html?module=Leave%20Approvals","bi-check2-square"],["Attendance Corrections","pages/modules.html?module=Attendance%20Corrections","bi-clock-history"],["Expense Approvals","pages/modules.html?module=Expense%20Approvals","bi-receipt"],["Asset Return Requests","pages/modules.html?module=Asset%20Return%20Requests","bi-arrow-return-left"],["Holiday Calendar","pages/modules.html?module=Holiday%20Calendar","bi-calendar3"],["Recruitment","pages/modules.html?module=Recruitment","bi-person-plus"],["Payroll","pages/modules.html?module=Payroll","bi-cash-stack"],["Reports","pages/modules.html?module=Reports","bi-file-earmark-bar-graph"],["Notifications","pages/modules.html?module=Notifications","bi-bell"],["My Profile","pages/profile.html","bi-person"],["Settings","pages/settings.html","bi-gear"]],
    department_manager: [["Dashboard","dashboard.html","bi-grid"],["My Team","pages/modules.html?module=My%20Team","bi-people"],["Team Attendance","pages/modules.html?module=Team%20Attendance","bi-clock"],["Leave Approvals","pages/modules.html?module=Leave%20Approvals","bi-check2-square"],["Team Calendar","pages/modules.html?module=Team%20Calendar","bi-calendar3"],["Team Performance","pages/modules.html?module=Team%20Performance","bi-bar-chart"],["Reports","pages/modules.html?module=Team%20Reports","bi-file-earmark-bar-graph"],["Notifications","pages/modules.html?module=Notifications","bi-bell"],["My Profile","pages/profile.html","bi-person"],["Settings","pages/settings.html","bi-gear"]],
    employee: [["Dashboard","dashboard.html","bi-grid"],["My Profile","pages/profile.html","bi-person"],["My Attendance","pages/modules.html?module=My%20Attendance","bi-clock"],["Apply for Leave","pages/modules.html?module=Apply%20for%20Leave","bi-calendar-plus"],["My Leave Requests","pages/modules.html?module=My%20Leave%20Requests","bi-calendar2-check"],["My Payslips","pages/modules.html?module=My%20Payslips","bi-cash-stack"],["My Expenses","pages/modules.html?module=My%20Expenses","bi-receipt"],["My Documents","pages/modules.html?module=My%20Documents","bi-folder"],["My Assets","pages/modules.html?module=My%20Assets","bi-laptop"],["Holiday Calendar","pages/modules.html?module=Holiday%20Calendar","bi-calendar3"],["Notifications","pages/modules.html?module=Notifications","bi-bell"],["Settings","pages/settings.html","bi-gear"]]
  };

  function initializeTheme() {
    const settings = CrewNestStorage.get("settings", {});
    document.documentElement.dataset.theme = settings.theme || CrewNestStorage.get("theme", "light");
    if (settings.compactLayout) document.body.classList.add("compact-layout");
  }

  function renderLayout() {
    const shell = document.querySelector("[data-app-shell]");
    if (!shell) return;
    if (CrewNestStorage.get("settings", {}).sidebarCompact) shell.classList.add("sidebar-collapsed");
    const session = CrewNestAuth.getSession() || {};
    const role = CrewNestRole.get();
    const links = navigation[role] || navigation.employee;
    const rootPrefix = window.location.pathname.includes("/pages/company-admin/")
      ? "../../"
      : window.location.pathname.includes("/pages/")
        ? "../"
        : "";
    const moduleName = new URLSearchParams(window.location.search).get("module");
    shell.insertAdjacentHTML("afterbegin", `
      <aside class="sidebar" id="sidebar"><div class="sidebar-brand"><span class="brand-mark"><i class="bi bi-hexagon-fill"></i></span><span class="brand-text">CrewNest</span></div>
      <nav class="p-2" aria-label="Main navigation"><div class="nav-section">${CrewNestRole.label(role)}</div>
      ${links.map(([label, href, icon]) => {
        let active = window.location.pathname.endsWith("dashboard.html") && label === "Dashboard";
        if (label === "My Profile") active = window.location.pathname.endsWith("profile.html");
        if (label === "Settings") active = window.location.pathname.endsWith("settings.html");
        if (moduleName) active = decodeURIComponent(moduleName).toLowerCase() === label.toLowerCase();
        return `<a class="nav-link ${active ? "active" : ""}" href="${rootPrefix}${href}" title="${label}"><i class="bi ${icon}"></i><span class="nav-label">${label}</span></a>`;
      }).join("")}</nav></aside>
      <header class="topbar"><button class="topbar-icon me-3" id="sidebarToggle" type="button" aria-label="Toggle sidebar"><i class="bi bi-list"></i></button>
      <div class="topbar-search flex-grow-1"><div class="search-box"><i class="bi bi-search"></i><input class="form-control form-control-sm" id="globalSearch" type="search" placeholder="Search this workspace"></div></div>
      <div class="d-flex align-items-center gap-2 ms-auto"><div class="dropdown d-none d-md-block"><button class="topbar-icon" type="button" data-bs-toggle="dropdown" aria-label="Theme"><i class="bi bi-moon-stars"></i></button><div class="dropdown-menu dropdown-menu-end p-2"><button class="dropdown-item" type="button" data-theme-choice="light"><i class="bi bi-sun me-2"></i>Light theme</button><button class="dropdown-item" type="button" data-theme-choice="dark"><i class="bi bi-moon me-2"></i>Dark theme</button></div></div>
      <div class="dropdown"><button class="topbar-icon position-relative" type="button" data-bs-toggle="dropdown" aria-label="Notifications"><i class="bi bi-bell"></i><span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" id="notificationCount">2</span></button><div class="dropdown-menu dropdown-menu-end p-0" style="width:340px"><div class="d-flex justify-content-between p-3 border-bottom"><strong>Notifications</strong><button class="btn btn-link btn-sm p-0" id="markRead" type="button">Mark all read</button></div><div id="notificationList"><div class="notification-item unread"><span class="brand-mark" style="width:34px;height:34px"><i class="bi bi-bell"></i></span><div><strong>Review required</strong><small class="d-block text-muted">One item needs your attention.</small></div></div><div class="notification-item unread"><span class="brand-mark" style="width:34px;height:34px"><i class="bi bi-bell"></i></span><div><strong>Workspace update</strong><small class="d-block text-muted">Your dashboard is ready.</small></div></div></div></div></div>
      <div class="dropdown"><button class="btn d-flex align-items-center gap-2 p-1" type="button" data-bs-toggle="dropdown"><span class="avatar d-grid place-items-center bg-primary text-white">${session.name ? session.name.split(" ").map(n => n[0]).join("") : "CN"}</span><span class="d-none d-md-block text-start"><strong class="d-block" style="font-size:13px">${CrewNestUtils.escapeHtml(session.name)}</strong><small class="text-muted">${CrewNestRole.label(role)}</small></span></button><div class="dropdown-menu dropdown-menu-end"><a class="dropdown-item" href="${rootPrefix}pages/profile.html"><i class="bi bi-person me-2"></i>My profile</a><a class="dropdown-item" href="${rootPrefix}pages/settings.html"><i class="bi bi-gear me-2"></i>Settings</a><hr class="dropdown-divider"><button class="dropdown-item" type="button" id="demoLogout"><i class="bi bi-box-arrow-right me-2"></i>Sign out</button></div></div></div></header>`);
    shell.insertAdjacentHTML("beforeend", `<div class="toast-container position-fixed bottom-0 end-0 p-3" id="toastHost"></div>`);
  }

  function bindLayout() {
    const shell = document.querySelector("[data-app-shell]");
    const notifications = CrewNestStorage.get("notifications", []).filter((item) => {
      const session = CrewNestAuth.getSession();
      return !session || item.employeeId === session.employeeId || ["super_admin","company_admin","hr_manager"].includes(session.role);
    });
    const list = document.getElementById("notificationList");
    if (list && notifications.length) {
      list.innerHTML = notifications.slice(0,6).map((item) => `<div class="notification-item ${item.unread ? "unread" : ""}"><span class="brand-mark" style="width:34px;height:34px"><i class="bi bi-bell"></i></span><div><strong class="d-block">${CrewNestUtils.escapeHtml(item.title)}</strong><small class="text-muted">${CrewNestUtils.escapeHtml(item.detail)}</small></div></div>`).join("");
    }
    const unreadCount = notifications.filter((item) => item.unread).length;
    const count = document.getElementById("notificationCount");
    if (count) count.textContent = unreadCount || "";
    document.getElementById("sidebarToggle")?.addEventListener("click", () => window.innerWidth < 992 ? shell.classList.toggle("sidebar-open") : shell.classList.toggle("sidebar-collapsed"));
    document.querySelectorAll("[data-theme-choice]").forEach((button) => button.addEventListener("click", () => {
      const settings = CrewNestStorage.get("settings", {});
      settings.theme = button.dataset.themeChoice;
      CrewNestStorage.set("settings", settings);
      CrewNestStorage.set("theme", settings.theme);
      document.documentElement.dataset.theme = settings.theme;
      CrewNestUtils.toast(`${settings.theme === "dark" ? "Dark" : "Light"} theme enabled`);
    }));
    document.getElementById("markRead")?.addEventListener("click", () => {
      document.querySelectorAll(".notification-item").forEach((item) => item.classList.remove("unread"));
      const notifications = CrewNestStorage.get("notifications", []).map((item) => ({...item, unread:false}));
      CrewNestStorage.set("notifications", notifications);
      const count = document.getElementById("notificationCount");
      if (count) count.textContent = "";
      CrewNestUtils.toast("All notifications marked as read");
    });
    document.getElementById("demoLogout")?.addEventListener("click", () => {
      CrewNestAuth.logout();
      window.location.href = window.location.pathname.includes("/pages/") ? "../login.html" : "login.html";
    });
  }

  initializeTheme();
  document.addEventListener("DOMContentLoaded", () => {
    CrewNestAuth.requireAuth();
    if (CrewNestAuth.isAuthenticated()) { renderLayout(); bindLayout(); }
  });
})();
