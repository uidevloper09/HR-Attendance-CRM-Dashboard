const defaultEmployees = [
  { id: "EMP-1001", name: "Olivia Martin", department: "Human Resources", status: "Present", joinDate: "2023-01-15" },
  { id: "EMP-1002", name: "Noah Williams", department: "Engineering", status: "Present", joinDate: "2025-11-28" },
  { id: "EMP-1003", name: "Mia Chen", department: "Sales", status: "On Leave", joinDate: "2022-07-11" },
  { id: "EMP-1004", name: "Ethan Brown", department: "Finance", status: "Present", joinDate: "2024-04-02" },
  { id: "EMP-1005", name: "Ava Patel", department: "Marketing", status: "Absent", joinDate: "2025-12-01" }
];

function renderDashboard() {
  CrewNestDashboard.render();
}
