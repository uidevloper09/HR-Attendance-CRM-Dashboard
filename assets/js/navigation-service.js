const CrewNestNavigation = {
  getAllowedLabels() {
    const role = CrewNestRole.get();
    const sidebar = document.querySelectorAll(".sidebar .nav-link");
    return Array.from(sidebar).map((item) => item.textContent.trim());
  }
};
