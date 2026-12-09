const CrewNestStorage = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(`crewnest:${key}`);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.warn(`Could not read ${key}`, error);
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`crewnest:${key}`, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn(`Could not save ${key}`, error);
      return false;
    }
  },
  remove(key) {
    localStorage.removeItem(`crewnest:${key}`);
  }
};
