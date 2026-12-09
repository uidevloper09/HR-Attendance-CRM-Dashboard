# CrewNest HRMS

CrewNest is a premium, responsive human resource management frontend inspired by modern SaaS people platforms. The current implementation provides a reusable application shell, demo authentication, role switching, theme switching, dashboard, and a modular foundation for additional HR modules.

> This repository is a frontend demonstration. Mock authentication and localStorage persistence are not production security controls. Payroll values are demo calculations until a validated backend engine is connected.

## Demo accounts
Use password `Demo@123` for all accounts:

| Role | Email |
|---|---|
| Super Admin | superadmin@crewnest.com |
| Company Admin | admin@crewnest.com |
| HR Manager | hr@crewnest.com |
| Department Manager | manager@crewnest.com |
| Employee | employee@crewnest.com |

Demo role switching and JavaScript permissions are not production authorization. Real authorization must be enforced by a secure backend API.

## Features
- Responsive sidebar and top navigation
- Demo login and password reset workflow
- Five demo roles with UI-level role switching
- Light and dark themes
- Interactive notifications and toast feedback
- Dashboard metrics, attendance chart, department split, and team overview
- Modular CSS and JavaScript structure
- LocalStorage demo persistence
- Functional employee self-service attendance, leave, payslip, expense, document, asset, and holiday workflows
- Cross-role leave, attendance correction, expense, and asset return approvals
- Structured JSON demo data

## Technology
- HTML5
- CSS3
- Bootstrap 5
- Bootstrap Icons
- JavaScript ES6+
- Chart.js

## Run locally
From the repository root:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173/`. Components are generated with JavaScript and do not require the fetch API.

## Project structure
```text
assets/css/       Design system and responsive styles
assets/js/        App, demo auth, storage, routing, and utilities
components/       Reserved reusable component sources
data/             Structured demo JSON
documentation/    Architecture and module documentation
pages/            Module pages
tests/            Automated and browser checks
```

## GitHub Pages
Enable GitHub Pages for the repository root on the `main` branch. The app is static and requires no build step.

## Roadmap
- Employee and organization management
- Attendance and shift workflows
- Leave and approval workflows
- Payroll and payslips
- Recruitment and performance
- Expenses, assets, reports, and self-service
- Secure REST API and production authentication

## Demo data notice
All names, records, employee details, payroll values, and credentials are fictional. Never add real employee information or secrets to this repository.