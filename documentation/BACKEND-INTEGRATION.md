# Backend Integration

Frontend data access should be isolated behind service modules such as `EmployeeService`, `AttendanceService`, `LeaveService`, `PayrollService`, and `AuthService`.

## Required production controls
- Secure server-managed sessions or authorization
- Server-side role and permission enforcement
- Validated payroll processing
- Encryption and secure document storage
- Auditing and retention policies
- API validation and rate limiting

## Security notice
Never implement authentication, payroll, or sensitive employee storage exclusively in localStorage.
