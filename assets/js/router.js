const CrewNestRouter = {
  navigate(page) {
    window.location.href = page;
  },
  isActive(fileName) {
    return window.location.pathname.endsWith(fileName);
  }
};
