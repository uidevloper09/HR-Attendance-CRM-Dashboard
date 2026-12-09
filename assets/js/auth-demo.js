const CrewNestAuth = {
  isAuthenticated() {
    return CrewNestStorage.get("demoSession")?.authenticated === true;
  },
  login(email) {
    CrewNestStorage.set("demoSession", {
      authenticated: true,
      email,
      name: "Olivia Martin",
      role: CrewNestStorage.get("demoRole", "Super Admin")
    });
  },
  logout() {
    CrewNestStorage.remove("demoSession");
  },
  requireAuth() {
    if (!this.isAuthenticated() && !window.location.pathname.endsWith("/login.html") &&
        !window.location.pathname.endsWith("/forgot-password.html")) {
      window.location.replace("login.html");
    }
  }
};
