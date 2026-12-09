const defaultEmployees = [
  { id: "EMP-1001", name: "Olivia Martin", department: "Human Resources", status: "Present", joinDate: "2023-01-15" },
  { id: "EMP-1002", name: "Noah Williams", department: "Engineering", status: "Present", joinDate: "2025-11-28" },
  { id: "EMP-1003", name: "Mia Chen", department: "Sales", status: "On Leave", joinDate: "2022-07-11" },
  { id: "EMP-1004", name: "Ethan Brown", department: "Finance", status: "Present", joinDate: "2024-04-02" },
  { id: "EMP-1005", name: "Ava Patel", department: "Marketing", status: "Absent", joinDate: "2025-12-01" }
];

function renderDashboard() {
  const employees = CrewNestStorage.get("employees", defaultEmployees);
  document.getElementById("employeeCount")?.replaceChildren(document.createTextNode(CrewNestUtils.formatNumber(employees.length)));
  document.querySelectorAll("[data-count='present']").forEach((el) => el.textContent = employees.filter(e => e.status === "Present").length);
  document.querySelectorAll("[data-count='leave']").forEach((el) => el.textContent = employees.filter(e => e.status === "On Leave").length);

  const tbody = document.querySelector("#recentActivityTable");
  if (tbody) {
    tbody.innerHTML = employees.slice(0, 5).map((employee) => `
      <tr>
        <td><div class="d-flex align-items-center gap-2">
          <span class="avatar d-grid place-items-center text-primary fw-bold" style="width:34px;height:34px">${employee.name.split(" ").map(n => n[0]).join("")}</span>
          <div><strong class="d-block">${CrewNestUtils.escapeHtml(employee.name)}</strong><small class="text-muted">${employee.id}</small></div>
        </div></td>
        <td>${CrewNestUtils.escapeHtml(employee.department)}</td>
        <td>${CrewNestUtils.statusBadge(employee.status)}</td>
        <td><button class="btn btn-sm btn-light" type="button" data-view-employee="${employee.id}">View</button></td>
      </tr>`).join("");
  }

  const ctx = document.getElementById("attendanceChart");
  if (ctx && window.Chart) {
    new Chart(ctx, {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Present",
          data: [86, 88, 85, 91, 89, 54, 48],
          borderColor: "#635bff",
          backgroundColor: "rgba(99,91,255,.10)",
          fill: true,
          tension: .38
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: false, suggestedMin: 40, grid: { color: "rgba(140,150,170,.12)" } }, x: { grid: { display: false } } }
      }
    });
  }

  document.querySelectorAll("[data-view-employee]").forEach((button) => {
    button.addEventListener("click", () => CrewNestUtils.toast(`Opening employee ${button.dataset.viewEmployee}`));
  });
}
