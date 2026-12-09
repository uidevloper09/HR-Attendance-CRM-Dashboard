const CrewNestPermissions = {
  rolePermissions: {
    super_admin: ["platform_dashboard", "companies.manage", "subscriptions.manage", "billing.view", "platform_users.manage", "platform_reports.view", "notifications.view", "profile.edit", "platform_settings.manage"],
    company_admin: ["company_dashboard", "employees.manage", "organization.manage", "attendance.manage", "leave.manage", "shifts.manage", "payroll.manage", "recruitment.manage", "performance.manage", "expenses.manage", "assets.manage", "company_reports.view", "notifications.view", "profile.edit", "company_settings.manage"],
    hr_manager: ["hr_dashboard", "employees.manage", "onboarding.manage", "offboarding.manage", "attendance.manage", "leave.manage", "recruitment.manage", "payroll.view", "reports.view", "notifications.view", "profile.edit", "settings.manage"],
    department_manager: ["team_dashboard", "team.view", "team_attendance.view", "team_leave.approve", "team_calendar.view", "team_performance.view", "team_reports.view", "notifications.view", "profile.edit", "settings.manage"],
    employee: ["employee_dashboard", "profile.view", "profile.edit_limited", "attendance.self", "leave.self", "payslip.self", "expenses.self", "documents.self", "assets.self", "holiday_calendar.view", "notifications.view", "settings.manage"]
  },
  currentPermissions() {
    return this.rolePermissions[CrewNestRole.get()] || [];
  },
  can(permission) {
    return this.currentPermissions().includes(permission);
  },
  canAccessPage(page) {
    const pagePermissions = {
      "Company Management": ["super_admin"],
      "All Companies": ["super_admin"],
      "Subscription Plans": ["super_admin"],
      "Billing and Payments": ["super_admin"],
      "Platform Users": ["super_admin"],
      "System Reports": ["super_admin"],
      "Platform Settings": ["super_admin"],
      "Employee Management": ["company_admin", "hr_manager"],
      "Organization": ["company_admin"],
      "Departments": ["company_admin"],
      "Designations": ["company_admin"],
      "Payroll": ["company_admin", "hr_manager"],
      "Recruitment": ["company_admin", "hr_manager"],
      "My Team": ["department_manager"],
      "Team Attendance": ["department_manager"],
      "Leave Approvals": ["department_manager"],
      "Team Calendar": ["department_manager"],
      "Team Performance": ["department_manager"],
      "My Profile": ["super_admin", "company_admin", "hr_manager", "department_manager", "employee"],
      "Settings": ["super_admin", "company_admin", "hr_manager", "department_manager", "employee"]
    };
    return !pagePermissions[page] || pagePermissions[page].includes(CrewNestRole.get());
  },
  allowedModules: {
    super_admin: ["Company Management","All Companies","Subscription Plans","Billing and Payments","Platform Users","System Reports","Notifications","My Profile","Settings"],
    company_admin: ["Employee Management","Organization","Departments","Designations","Attendance","Leave Management","Leave Approvals","Attendance Corrections","Expense Approvals","Asset Return Requests","Shift Management","Payroll","Recruitment","Performance","Expenses","Assets","Reports","Notifications","My Profile","Settings"],
    hr_manager: ["Employee Management","Employee Directory","Onboarding","Offboarding","Attendance","Leave Management","Leave Approvals","Attendance Corrections","Expense Approvals","Asset Return Requests","Holiday Calendar","Recruitment","Payroll","Reports","Notifications","My Profile","Settings"],
    department_manager: ["My Team","Team Attendance","Leave Approvals","Team Calendar","Team Performance","Team Reports","Reports","Notifications","My Profile","Settings"],
    employee: ["My Profile","My Attendance","Apply for Leave","My Leave Requests","My Payslips","My Expenses","My Documents","My Assets","Holiday Calendar","Notifications","Settings"]
  },
  canAccessModule(moduleName) {
    const decoded = decodeURIComponent(moduleName || "");
    return (this.allowedModules[CrewNestRole.get()] || []).includes(decoded);
  }
};
