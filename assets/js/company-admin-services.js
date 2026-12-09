const CompanyAdminStore = {
  companyId() { return CrewNestDemoScope.companyId(); },
  companyRecords(key, seed = []) {
    const all = CrewNestStorage.get(key, null);
    if (!Array.isArray(all)) {
      CrewNestStorage.set(key, seed);
      return seed;
    }
    return all.filter((record) => record.companyId === this.companyId());
  },
  saveScoped(key, records) {
    const all = CrewNestStorage.get(key, []).filter((record) => record.companyId !== this.companyId());
    CrewNestStorage.set(key, [...all, ...records]);
  },
  add(key, data) {
    const now = new Date().toISOString();
    const record = { id: data.id || uid(key.slice(0, 3).toUpperCase()), companyId: this.companyId(), createdAt: now, updatedAt: now, status: "Active", ...data };
    const all = this.companyRecords(key);
    all.unshift(record);
    this.saveScoped(key, all);
    return record;
  },
  update(key, id, changes) {
    const all = this.companyRecords(key);
    const index = all.findIndex((record) => record.id === id);
    if (index < 0) return null;
    all[index] = { ...all[index], ...changes, updatedAt: new Date().toISOString() };
    this.saveScoped(key, all);
    return all[index];
  },
  remove(key, id) {
    const all = this.companyRecords(key);
    const record = all.find((item) => item.id === id);
    if (!record) return false;
    this.saveScoped(key, all.filter((item) => item.id !== id));
    return true;
  }
};

const CompanyService = {
  get() {
    const fallback = { id:"CMP-001", name:"Northstar Labs", email:"hello@northstarlabs.demo", phone:"+1 555 010 2200", address:"1840 Market Street, San Francisco", timezone:"America/Los_Angeles", dateFormat:"MMM D, YYYY", logo:"", status:"Active" };
    return CrewNestStorage.get("companyProfile:CMP-001", fallback);
  },
  save(data) { CrewNestStorage.set("companyProfile:CMP-001", { ...this.get(), ...data, updatedAt:new Date().toISOString() }); }
};

const EmployeeService = {
  seed() { return CompanyAdminStore.companyRecords("companyEmployees", [
    {id:"EMP-1001",companyId:"CMP-001",firstName:"Olivia",lastName:"Martin",email:"admin@crewnest.com",phone:"+1 555 010 2482",department:"Human Resources",designation:"Company Admin",reportingManager:"Executive Team",joiningDate:"2021-08-16",employmentType:"Full Time",employmentStatus:"Active",status:"Active",salary:98000,gender:"Female",address:"San Francisco",createdAt:"2021-08-16T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"EMP-1002",companyId:"CMP-001",firstName:"Noah",lastName:"Williams",email:"employee@crewnest.com",phone:"+1 555 010 1018",department:"Engineering",designation:"Software Engineer",reportingManager:"Alex Rivera",joiningDate:"2025-11-28",employmentType:"Full Time",employmentStatus:"Active",status:"Active",salary:82000,gender:"Male",address:"San Francisco",createdAt:"2025-11-28T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"EMP-1026",companyId:"CMP-001",firstName:"Alex",lastName:"Rivera",email:"manager@crewnest.com",phone:"+1 555 010 1026",department:"Engineering",designation:"Engineering Manager",reportingManager:"Olivia Martin",joiningDate:"2022-03-14",employmentType:"Full Time",employmentStatus:"Active",status:"Active",salary:118000,gender:"Male",address:"San Francisco",createdAt:"2022-03-14T09:00:00Z",updatedDate:"2026-12-01T09:00:00Z"},
    {id:"EMP-1018",companyId:"CMP-001",firstName:"Sophia",lastName:"Lee",email:"hr@crewnest.com",phone:"+1 555 010 1018",department:"Human Resources",designation:"HR Manager",reportingManager:"Olivia Martin",joiningDate:"2023-01-09",employmentType:"Full Time",employmentStatus:"Active",status:"Active",salary:92000,gender:"Female",address:"San Francisco",createdAt:"2023-01-09T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"}
  ]); },
  get() { return this.seed(); },
  find(id) { return this.get().find((employee) => employee.id === id); },
  create(data) {
    const employees = this.get();
    if (employees.some((employee) => employee.email.toLowerCase() === data.email.toLowerCase())) return {error:"An employee with this email already exists."};
    if (employees.some((employee) => employee.id === data.id)) return {error:"Employee ID already exists."};
    return {record: CompanyAdminStore.add("companyEmployees", {...data,status:data.employmentStatus,employmentStatus:data.employmentStatus,firstName:data.firstName.trim(),lastName:data.lastName.trim()})};
  },
  update(id, data) { return CompanyAdminStore.update("companyEmployees", id, {...data,status:data.employmentStatus,employmentStatus:data.employmentStatus}); },
  deactivate(id) { return CompanyAdminStore.update("companyEmployees", id, {employmentStatus:"Inactive",status:"Inactive"}); }
};

const DepartmentService = {
  seed() { return CompanyAdminStore.companyRecords("companyDepartments", [
    {id:"DEP-ENG",companyId:"CMP-001",name:"Engineering",code:"ENG",description:"Product and technology",head:"Alex Rivera",status:"Active",createdAt:"2021-01-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"DEP-HR",companyId:"CMP-001",name:"Human Resources",code:"HR",description:"People operations",head:"Olivia Martin",status:"Active",createdAt:"2021-01-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"DEP-SALES",companyId:"CMP-001",name:"Sales",code:"SAL",description:"Revenue and customer growth",head:"Sophia Lee",status:"Active",createdAt:"2021-01-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"}
  ]); },
  get() { return this.seed(); },
  create(data) { if (this.get().some((d) => d.code.toUpperCase() === data.code.toUpperCase())) return {error:"Department code already exists."}; return {record:CompanyAdminStore.add("companyDepartments", { ...data, code:data.code.toUpperCase() })}; },
  update(id, data) { if (this.get().some((d) => d.id !== id && d.code.toUpperCase() === data.code.toUpperCase())) return {error:"Department code already exists."}; return CompanyAdminStore.update("companyDepartments", id, {...data,code:data.code.toUpperCase()}); }
};

const DesignationService = {
  seed() { return CompanyAdminStore.companyRecords("companyDesignations", [
    {id:"DES-001",companyId:"CMP-001",name:"Software Engineer",code:"SE",department:"Engineering",level:"L3",description:"Develops product features",status:"Active",createdAt:"2021-01-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"DES-002",companyId:"CMP-001",name:"Engineering Manager",code:"EM",department:"Engineering",level:"L5",description:"Leads engineering teams",status:"Active",createdAt:"2021-01-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"DES-003",companyId:"CMP-001",name:"HR Manager",code:"HRM",department:"Human Resources",level:"L5",description:"Leads people operations",status:"Active",createdAt:"2021-01-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"}
  ]); },
  get() { return this.seed(); },
  create(data) { if (this.get().some((d) => d.code.toUpperCase() === data.code.toUpperCase())) return {error:"Designation code already exists."}; return {record:CompanyAdminStore.add("companyDesignations", {...data,code:data.code.toUpperCase()})}; },
  update(id, data) { if (this.get().some((d) => d.id !== id && d.code.toUpperCase() === data.code.toUpperCase())) return {error:"Designation code already exists."}; return CompanyAdminStore.update("companyDesignations", id, {...data,code:data.code.toUpperCase()}); }
};

const ShiftService = {
  seed() { return CompanyAdminStore.companyRecords("companyShifts", [
    {id:"SHIFT-1",companyId:"CMP-001",name:"General Shift",start:"09:00",end:"18:00",breakMinutes:60,weeklyOff:"Saturday, Sunday",graceMinutes:15,status:"Active",assignments:["EMP-1002","EMP-1026","EMP-1018"],createdAt:"2024-01-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"}
  ]); },
  get() { return this.seed(); },
  create(data) { if (data.end <= data.start) return {error:"Shift end time must be after start time."}; return {record:CompanyAdminStore.add("companyShifts", {...data,breakMinutes:Number(data.breakMinutes),graceMinutes:Number(data.graceMinutes),assignments:Array.isArray(data.assignments)?data.assignments:[]})}; },
  update(id, data) { if (data.end <= data.start) return {error:"Shift end time must be after start time."}; return CompanyAdminStore.update("companyShifts", id, {...data,breakMinutes:Number(data.breakMinutes),graceMinutes:Number(data.graceMinutes),assignments:Array.isArray(data.assignments)?data.assignments:[]}); }
};

const PayrollService = {
  seed() { return CompanyAdminStore.companyRecords("companyPayroll", [
    {id:"PAYROLL-2026-11",companyId:"CMP-001",employeeId:"EMP-1002",month:"November 2026",basic:5200,hra:2080,allowances:650,bonus:300,otherEarnings:0,pf:624,esi:104,tds:520,otherDeductions:120,status:"Generated",createdAt:"2026-11-30T10:00:00Z",updatedAt:"2026-12-02T10:00:00Z"}
  ]); },
  get() { return this.seed(); },
  gross(r) { return Number(r.basic)+Number(r.hra)+Number(r.allowances)+Number(r.bonus)+Number(r.otherEarnings); },
  deductions(r) { return Number(r.pf)+Number(r.esi)+Number(r.tds)+Number(r.otherDeductions); },
  net(r) { return this.gross(r)-this.deductions(r); },
  create(data) { const record={...data,basic:Number(data.basic),hra:Number(data.hra),allowances:Number(data.allowances),bonus:Number(data.bonus||0),otherEarnings:Number(data.otherEarnings||0),pf:Number(data.pf||0),esi:Number(data.esi||0),tds:Number(data.tds||0),otherDeductions:Number(data.otherDeductions||0),status:"Generated"}; return {record:CompanyAdminStore.add("companyPayroll",record)}; }
};

const RecruitmentService = {
  seed() { return CompanyAdminStore.companyRecords("companyJobs", [
    {id:"JOB-001",companyId:"CMP-001",title:"Senior Software Engineer",department:"Engineering",designation:"Software Engineer",employmentType:"Full Time",location:"San Francisco",description:"Build reliable SaaS products.",status:"Open",createdAt:"2026-11-20T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"}
  ]); },
  getJobs() { return this.seed(); },
  createJob(data) { return {record:CompanyAdminStore.add("companyJobs",{...data,status:"Open"})}; },
  getCandidates() { return CompanyAdminStore.companyRecords("companyCandidates",[
    {id:"CAN-001",companyId:"CMP-001",jobId:"JOB-001",name:"Riley Smith",email:"riley@example.demo",phone:"+1 555 011 4001",stage:"Interview",resume:"riley-resume.pdf",feedback:"Strong technical profile",createdAt:"2026-11-22T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z",status:"Active"}
  ]); },
  createCandidate(data) { return {record:CompanyAdminStore.add("companyCandidates",{...data,stage:data.stage||"Applied",status:"Active"})}; },
  updateCandidate(id,changes) { return CompanyAdminStore.update("companyCandidates",id,changes); }
};

const PerformanceService = {
  seed() { return CompanyAdminStore.companyRecords("companyGoals",[
    {id:"GOAL-001",companyId:"CMP-001",employeeId:"EMP-1002",title:"Improve API response time",cycle:"2026 Q4",target:"P95 under 250ms",progress:72,rating:"",feedback:"",status:"In Progress",createdAt:"2026-10-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"GOAL-002",companyId:"CMP-001",employeeId:"EMP-1026",title:"Complete team delivery roadmap",cycle:"2026 Q4",target:"Publish roadmap",progress:100,rating:"4.5",feedback:"Excellent planning",status:"Completed",createdAt:"2026-10-01T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"}
  ]); },
  get() { return this.seed(); },
  create(data) { return {record:CompanyAdminStore.add("companyGoals",{...data,progress:Number(data.progress||0),status:data.progress>=100?"Completed":"In Progress"})}; },
  update(id,changes) { return CompanyAdminStore.update("companyGoals",id,{...changes,progress:Number(changes.progress||0),status:Number(changes.progress||0)>=100?"Completed":"In Progress"}); }
};

const ReportService = {
  exportCsv(filename, rows) {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(","), ...rows.map((row) => headers.map((key) => `"${String(row[key]??"").replaceAll('"','""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], {type:"text/csv"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  }
};
