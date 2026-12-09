const CrewNestAuth = {
  demoPassword: "Demo@123",
  accounts: [
    { email: "superadmin@crewnest.com", password: "Demo@123", name: "Alexander Stone", role: "super_admin", title: "Platform Super Admin", company: "CrewNest Platform", department: "Administration", designation: "Super Administrator", employeeId: "PLT-0001" },
    { email: "admin@crewnest.com", password: "Demo@123", name: "Olivia Martin", role: "company_admin", title: "Company Administrator", company: "Northstar Labs", department: "Human Resources", designation: "Company Admin", employeeId: "EMP-1001" },
    { email: "hr@crewnest.com", password: "Demo@123", name: "Sophia Lee", role: "hr_manager", title: "HR Manager", company: "Northstar Labs", department: "Human Resources", designation: "HR Manager", employeeId: "EMP-1018" },
    { email: "manager@crewnest.com", password: "Demo@123", name: "Alex Rivera", role: "department_manager", title: "Department Manager", company: "Northstar Labs", department: "Engineering", designation: "Engineering Manager", employeeId: "EMP-1026" },
    { email: "employee@crewnest.com", password: "Demo@123", name: "Noah Williams", role: "employee", title: "Software Engineer", company: "Northstar Labs", department: "Engineering", designation: "Software Engineer", employeeId: "EMP-1002" }
  ],
  isAuthenticated() {
    return CrewNestStorage.get("demoSession")?.authenticated === true;
  },
  findAccount(email) {
    return this.accounts.find((account) => account.email.toLowerCase() === String(email).trim().toLowerCase());
  },
  login(email, password) {
    const account = this.findAccount(email);
    if (!account || password !== this.demoPassword) return null;
    const session = { authenticated: true, ...account };
    delete session.password;
    CrewNestStorage.set("demoSession", session);
    CrewNestStorage.set("demoRole", account.role);
    return session;
  },
  getSession() {
    return CrewNestStorage.get("demoSession", null);
  },
  logout() {
    CrewNestStorage.remove("demoSession");
  },
  requireAuth() {
    const isAuthPage = /\/(login|forgot-password)\.html$/.test(window.location.pathname);
    if (!this.isAuthenticated() && !isAuthPage) {
      window.location.replace(window.location.pathname.includes("/pages/") ? "../login.html" : "login.html");
    }
  }
};
