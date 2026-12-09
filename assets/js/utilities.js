const CrewNestUtils = {
  escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  },
  formatDate(value, options = { month: "short", day: "numeric", year: "numeric" }) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-US", options);
  },
  formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(Number(value) || 0);
  },
  toast(message, type = "success") {
    const host = document.querySelector("#toastHost");
    if (!host) return;
    const id = `toast-${Date.now()}`;
    host.insertAdjacentHTML("beforeend", `
      <div id="${id}" class="toast text-bg-${type} border-0" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body">${CrewNestUtils.escapeHtml(message)}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>`);
    const element = document.getElementById(id);
    const toast = new bootstrap.Toast(element, { delay: 3500 });
    toast.show();
  },
  statusBadge(status) {
    const normalized = String(status || "pending").toLowerCase().replaceAll(" ", "-");
    return `<span class="status-badge status-${normalized}">${CrewNestUtils.escapeHtml(status)}</span>`;
  }
};
