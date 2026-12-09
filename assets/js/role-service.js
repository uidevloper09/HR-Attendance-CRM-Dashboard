const CrewNestRole = {
  labels: {
    super_admin: "Super Admin",
    company_admin: "Company Admin",
    hr_manager: "HR Manager",
    department_manager: "Department Manager",
    employee: "Employee"
  },
  get() {
    return CrewNestAuth.getSession()?.role || CrewNestStorage.get("demoRole", "employee");
  },
  label(role = this.get()) {
    return this.labels[role] || "Employee";
  }
};
