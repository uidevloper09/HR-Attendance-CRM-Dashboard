const CrewNestProfile = {
  get() {
    const session = CrewNestAuth.getSession();
    const saved = CrewNestStorage.get(`profile:${session?.email}`, null);
    return {
      firstName: session?.name?.split(" ")[0] || "Olivia",
      lastName: session?.name?.split(" ").slice(1).join(" ") || "Martin",
      email: session?.email || "",
      phone: "+1 555 010 2482",
      dateOfBirth: "1992-05-18",
      gender: "Prefer not to say",
      address: "1840 Market Street, San Francisco",
      employeeId: session?.employeeId || "",
      department: session?.department || "",
      designation: session?.designation || "",
      reportingManager: CrewNestRole.get() === "employee" ? "Alex Rivera" : "Executive Team",
      joiningDate: "2021-08-16",
      employmentStatus: "Active",
      emergencyName: "Jordan Martin",
      emergencyPhone: "+1 555 010 9911",
      skills: "HR Operations, People Analytics, SaaS",
      about: "Building thoughtful people experiences and high-performing teams.",
      photo: "",
      ...saved
    };
  },
  save(profile) {
    const session = CrewNestAuth.getSession();
    CrewNestStorage.set(`profile:${session?.email}`, profile);
  }
};
