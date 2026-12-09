const CrewNestSettings = {
  get() {
    return {
      theme: "light",
      compactLayout: false,
      sidebarCompact: false,
      emailNotifications: true,
      leaveNotifications: true,
      attendanceNotifications: true,
      systemNotifications: true,
      companyName: "Northstar Labs",
      companyEmail: "hello@northstarlabs.demo",
      companyPhone: "+1 555 010 2200",
      companyAddress: "1840 Market Street, San Francisco",
      timeZone: "America/Los_Angeles",
      dateFormat: "MMM D, YYYY",
      workingDays: "Monday–Friday",
      platformName: "CrewNest",
      defaultTimezone: "UTC",
      maintenanceMode: false,
      ...CrewNestStorage.get("settings", {})
    };
  },
  save(settings) {
    CrewNestStorage.set("settings", settings);
  }
};
