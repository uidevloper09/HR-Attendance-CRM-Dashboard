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
  "assets/js/self-service-services.js"
]) {
  vm.runInContext(fs.readFileSync(file, "utf8"), context);
}

function run(code) {
  return vm.runInContext(code, context);
}

run("CrewNestAuth.login('employee@crewnest.com','Demo@123')");

AttendanceCheck:
run("AttendanceService.checkIn()");
const correction = run("AttendanceRequestService.create({type:'Missing Check Out',date:'2026-12-09',checkIn:'09:00',checkOut:'17:30',reason:'The check out swipe was missed.'})");
if (!correction?.id) throw new Error("Attendance correction creation failed");

run("CrewNestAuth.login('hr@crewnest.com','Demo@123')");
if (!run(`AttendanceRequestService.act(${JSON.stringify(correction.id)},'Approved','')`)) throw new Error("Attendance correction approval failed");

run("CrewNestAuth.login('employee@crewnest.com','Demo@123')");
const leave = run("LeaveService.create({type:'Casual Leave',from:'2027-03-10',to:'2027-03-11',days:2,fullDay:true,reason:'Personal appointment'})");
if (!leave?.id) throw new Error("Leave creation failed");

run("CrewNestAuth.login('hr@crewnest.com','Demo@123')");
if (!run(`LeaveService.act(${JSON.stringify(leave.id)},'Approved','')`)) throw new Error("Leave approval failed");

run("CrewNestAuth.login('manager@crewnest.com','Demo@123')");
const expense = run("ExpenseService.create({date:'2026-12-09',category:'Travel',amount:42.5,description:'Team airport transfer',project:'Atlas'})");
if (!expense?.id) throw new Error("Expense creation failed");
if (!run(`ExpenseService.act(${JSON.stringify(expense.id)},'Approved','')`)) throw new Error("Expense approval failed");

run("CrewNestAuth.login('employee@crewnest.com','Demo@123')");
const assetReturn = run("AssetService.requestReturn('AST-1001','Replacing damaged laptop')");
if (!assetReturn?.id) throw new Error("Asset return creation failed");
run("CrewNestAuth.login('hr@crewnest.com','Demo@123')");
if (!run(`AssetService.act(${JSON.stringify(assetReturn.id)},'Approved','')`)) throw new Error("Asset return approval failed");

const holidayCount = run("HolidayService.get().length");
const payslipCount = run("CrewNestAuth.login('employee@crewnest.com','Demo@123'); PayslipService.get().length");
if (holidayCount < 1 || payslipCount < 1) throw new Error("Demo catalog validation failed");

console.log("All CrewNest employee workflow smoke tests passed.");
