const CrewNestDashboard = {
  widgets: {
    super_admin: [
      ["bi-buildings","18","Registered Companies"],["bi-building-check","14","Active Companies"],["bi-hourglass-split","4","Trial Companies"],
      ["bi-people","1,284","Platform Users"],["bi-currency-dollar","$42.8K","Subscription Revenue"],["bi-calendar-exclamation","3","Expiring Subscriptions"]
    ],
    company_admin: [
      ["bi-people","248","Total Employees"],["bi-check2-circle","220","Present Today"],["bi-person-x","10","Absent Today"],["bi-calendar2-x","18","Employees on Leave"],
      ["bi-person-plus","7","New Joiners"],["bi-check2-square","12","Pending Approvals"]
    ],
    hr_manager: [
      ["bi-people","248","Total Employees"],["bi-check2-circle","220","Present Today"],["bi-person-x","10","Absent Today"],["bi-calendar2-x","18","Pending Leave Requests"],
      ["bi-person-plus","7","New Joiners"],["bi-gift","4","Upcoming Birthdays"],["bi-folder-check","9","Documents Pending"],["bi-person-lines-fill","3","Recruitment Openings"]
    ],
    department_manager: [
      ["bi-people","18","My Team Members"],["bi-check2-circle","16","Team Present Today"],["bi-person-x","1","Team Absent Today"],["bi-calendar2-x","2","Team Members on Leave"],
      ["bi-check2-square","5","Pending Team Approvals"],["bi-clock-history","94%","Team Attendance"],["bi-award","4.6","Team Performance"]
    ],
    employee: [
      ["bi-clock","08:55","Attendance Today"],["bi-box-arrow-in-right","Checked In","Check In / Out"],["bi-calendar2-check","14 days","Leave Balance"],
      ["bi-hourglass-split","2","Pending Leave Requests"],["bi-calendar3","4","Upcoming Holiday"],["bi-bell","3","Recent Notifications"]
    ]
  },
  detailPanels(role) {
    const panels = {
      super_admin: [["Platform Activity", [["Northstar Labs","New company registered","Today"],["Vertex Studio","Subscription upgraded","Yesterday"],["Acme Group","Payment completed","Yesterday"]]],["Subscription Health",[["Active","14 companies","success"],["Trial","4 companies","warning"],["Expiring","3 companies","danger"]]]],
      company_admin: [["Department Statistics",[["Engineering","68 employees","primary"],["Sales","54 employees","success"],["Operations","47 employees","warning"],["HR","32 employees","info"]]],["Recent Activities",[["Noah Williams","Completed onboarding","Today"],["Mia Chen","Leave request submitted","Today"],["Ava Patel","Document uploaded","Yesterday"]]]],
      hr_manager: [["Recruitment Overview",[["Senior Engineer","18 candidates","primary"],["Account Executive","12 candidates","success"],["HR Generalist","7 candidates","warning"]]],["Upcoming Birthdays",[["Mia Chen","December 18","primary"],["Daniel Kim","December 21","success"],["Ava Patel","January 3","warning"]]]],
      department_manager: [["Team Attendance Overview",[["Present","16","success"],["Absent","1","danger"],["Leave","2","warning"],["Late","1","info"]]],["Pending Team Approvals",[["Mia Chen","Annual leave","Review"],["Noah Williams","Remote work","Review"],["Ethan Brown","Expense claim","Review"]]]],
      employee: [["My Recent Attendance",[["December 9","08:55 – 17:42","Present"],["December 8","09:02 – 17:38","Present"],["December 7","08:51 – 17:30","Present"]]],["Upcoming Holidays",[["December 25","Christmas Day"],["January 1","New Year's Day"],["January 26","Republic Day"]]]]
    };
    return panels[role] || panels.employee;
  },
  render() {
    const role = CrewNestRole.get();
    const session = CrewNestAuth.getSession();
    document.getElementById("dashboardWelcome").textContent = `Good morning, ${session?.name?.split(" ")[0] || "there"}`;
    const widgetHost = document.getElementById("dashboardWidgets");
    if (role === "company_admin" && typeof EmployeeService !== "undefined") {
      const employees = EmployeeService.get();
      const leaves = LeaveService.get();
      const corrections = AttendanceRequestService.get();
      const expenses = ExpenseService.get();
      const companyWidgets = [
        ["bi-people", employees.length, "Total Employees"],
        ["bi-person-check", employees.filter(e => e.status === "Active").length, "Active Employees"],
        ["bi-person-plus", employees.filter(e => e.joiningDate?.startsWith("2026")).length, "New Joiners"],
        ["bi-check2-circle", AttendanceService.getRecords().filter(r => r.companyId === CrewNestDemoScope.companyId() && r.status === "Present").length, "Present Today"],
        ["bi-person-x", employees.filter(e => e.status === "Inactive").length, "Absent Today"],
        ["bi-calendar2-x", leaves.filter(r => r.status === "Approved").length, "Employees on Leave"],
        ["bi-check2-square", leaves.filter(r => r.status === "Pending").length, "Pending Leave Approvals"],
        ["bi-clock-history", corrections.filter(r => r.status === "Pending").length, "Attendance Corrections"],
        ["bi-receipt", expenses.filter(r => r.status === "Pending").length, "Pending Expense Approvals"]
      ];
      widgetHost.innerHTML = companyWidgets.map(([icon,value,label]) => `<div class="col-6 col-xl-3"><article class="metric-card"><div class="d-flex justify-content-between"><span class="metric-icon"><i class="bi ${icon}"></i></span></div><div><div class="metric-value">${value}</div><div class="metric-label">${label}</div></div></article></div>`).join("");
      const detailHost = document.getElementById("dashboardDetails");
      detailHost.innerHTML = `<div class="col-lg-7"><article class="panel h-100"><div class="panel-header"><h2>Department-wise Employees</h2></div>${DepartmentService.get().map(d => { const count = employees.filter(e => e.department === d.name).length; return `<div class="d-flex justify-content-between py-2 border-bottom"><strong>${d.name}</strong><span>${count} employees</span></div>`; }).join("")}</article></div><div class="col-lg-5"><article class="panel h-100"><div class="panel-header"><h2>Recent Company Activity</h2></div><div class="py-2 border-bottom">${employees.filter(e => e.joiningDate?.startsWith("2026")).length} new joiners this year</div><div class="py-2 border-bottom">${leaves.filter(r => r.status === "Pending").length} leave requests pending</div><div class="py-2">${expenses.filter(r => r.status === "Pending").length} expense claims pending</div></article></div>`;
      return;
    }
    widgetHost.innerHTML = (this.widgets[role] || []).map(([icon,value,label]) => `<div class="col-6 col-xl-3"><article class="metric-card"><div class="d-flex justify-content-between"><span class="metric-icon"><i class="bi ${icon}"></i></span></div><div><div class="metric-value">${value}</div><div class="metric-label">${label}</div></div></article></div>`).join("");
    const detailHost = document.getElementById("dashboardDetails");
    detailHost.innerHTML = this.detailPanels(role).map(([title,rows]) => `
      <div class="col-lg-6"><article class="panel h-100"><div class="panel-header"><h2>${title}</h2></div>
      ${rows.map((row) => `<div class="d-flex justify-content-between align-items-center py-2 border-bottom"><div><strong class="d-block">${row[0]}</strong><small class="text-muted">${row[1]}</small></div><span class="status-badge ${row[2] ? "status-present" : ""}">${row[2] || "View"}</span></div>`).join("")}
      </article></div>`).join("");
  }
};
