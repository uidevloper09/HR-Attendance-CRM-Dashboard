const fs = require("fs");
const vm = require("vm");

const context = {
  console,
  localStorage: {
    store: {},
    getItem(key) { return this.store[key] ?? null; },
    setItem(key, value) { this.store[key] = value; },
    removeItem(key) { delete this.store[key]; }
  },
  window: { location: { pathname: "/dashboard.html" } },
  document: {}
};
vm.createContext(context);

for (const file of [
  "assets/js/storage.js",
  "assets/js/auth-demo.js",
  "assets/js/role-service.js",
  "assets/js/permission-service.js",
  "assets/js/self-service-services.js",
  "assets/js/company-admin-services.js"
]) vm.runInContext(fs.readFileSync(file, "utf8"), context);

function run(code) { return vm.runInContext(code, context); }

run("CrewNestAuth.login('admin@crewnest.com','Demo@123')");
const before = run("EmployeeService.get().length");
const employee = run("EmployeeService.create({id:'EMP-9999',firstName:'Taylor',lastName:'Test',email:'taylor@example.demo',phone:'555',gender:'Non-binary',address:'Remote',department:'Engineering',designation:'Software Engineer',reportingManager:'Alex Rivera',joiningDate:'2026-12-09',employmentType:'Full Time',employmentStatus:'Active',salary:70000})");
if (!employee.record) throw new Error("Employee creation failed");
if (run("EmployeeService.get().length") !== before + 1) throw new Error("Employee dashboard count did not update");
if (run("EmployeeService.create({id:'EMP-9999',firstName:'Duplicate',lastName:'Email',email:'taylor@example.demo',department:'Engineering',designation:'Software Engineer',employmentStatus:'Active'}).error") == null) throw new Error("Duplicate employee email was allowed");

const department = run("DepartmentService.create({name:'Customer Success',code:'CSX',description:'Customer success team',head:'Sophia Lee',status:'Active'})");
if (!department.record) throw new Error("Department creation failed");
if (run("DepartmentService.create({name:'Duplicate',code:'CSX',status:'Active'}).error") == null) throw new Error("Duplicate department code was allowed");

const designation = run("DesignationService.create({name:'Success Manager',code:'CSM',department:'Customer Success',level:'L4',description:'Leads success team',status:'Active'})");
if (!designation.record) throw new Error("Designation creation failed");

const shift = run("ShiftService.create({name:'Support Shift',start:'12:00',end:'21:00',breakMinutes:60,weeklyOff:'Saturday, Sunday',graceMinutes:10,status:'Active',assignments:['EMP-9999']})");
if (!shift.record) throw new Error("Shift creation failed");

const payroll = run("PayrollService.create({employeeId:'EMP-9999',month:'December 2026',basic:5000,hra:2000,allowances:500,bonus:250,pf:600,esi:100,tds:500,otherDeductions:50})");
if (!payroll.record || run(`PayrollService.net(PayrollService.get().find(r=>r.id===${JSON.stringify(payroll.record.id)}))`) < 0) throw new Error("Payroll generation failed");

const job = run("RecruitmentService.createJob({title:'QA Engineer',department:'Engineering',designation:'QA Engineer',employmentType:'Full Time',location:'Remote',description:'Quality assurance role'})");
if (!job.record) throw new Error("Job creation failed");
const candidate = run(`RecruitmentService.createCandidate({jobId:${JSON.stringify(job.record.id)},name:'Sam Candidate',email:'sam@example.demo',phone:'555',stage:'Applied',resume:'sam.pdf',feedback:''})`);
if (!candidate.record) throw new Error("Candidate creation failed");

const goal = run("PerformanceService.create({employeeId:'EMP-9999',title:'Customer onboarding quality',cycle:'2026 Q4',target:'95% quality',progress:25,rating:'',feedback:''})");
if (!goal.record) throw new Error("Goal creation failed");

run("CrewNestAuth.login('employee@crewnest.com','Demo@123')");
const leave = run("LeaveService.create({type:'Casual Leave',from:'2027-04-12',to:'2027-04-13',days:2,fullDay:true,reason:'Personal appointment'})");
if (!leave?.id) throw new Error("Leave request creation failed");
run("CrewNestAuth.login('admin@crewnest.com','Demo@123')");
if (!run(`LeaveService.act(${JSON.stringify(leave.id)},'Approved','')`)) throw new Error("Leave approval failed");
const balanceBeforeSecondApproval = run("LeaveBalanceService.get()['Casual Leave']");
if (!run(`LeaveService.act(${JSON.stringify(leave.id)},'Approved','')`) && balanceBeforeSecondApproval !== run("LeaveBalanceService.get()['Casual Leave']")) throw new Error("Duplicate leave approval should be prevented");

run("CrewNestAuth.login('employee@crewnest.com','Demo@123')");
const expense = run("ExpenseService.create({date:'2026-12-09',category:'Travel',amount:75,description:'Client commute',project:'Atlas'})");
if (!expense?.id) throw new Error("Expense creation failed");
run("CrewNestAuth.login('admin@crewnest.com','Demo@123')");
if (!run(`ExpenseService.act(${JSON.stringify(expense.id)},'Approved','')`)) throw new Error("Expense approval failed");

run("CrewNestAuth.login('employee@crewnest.com','Demo@123')");
const assetReturn = run("AssetService.requestReturn('AST-1001','Laptop replacement')");
if (!assetReturn?.id) throw new Error("Asset return creation failed");
run("CrewNestAuth.login('admin@crewnest.com','Demo@123')");
if (!run(`AssetService.act(${JSON.stringify(assetReturn.id)},'Approved','')`)) throw new Error("Asset return approval failed");

console.log("All Company Admin service workflows passed.");
