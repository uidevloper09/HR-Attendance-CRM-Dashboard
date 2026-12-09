const CrewNestDemoScope = {
  session() { return CrewNestAuth.getSession() || {}; },
  companyId() { return this.session().company === "Northstar Labs" ? "CMP-001" : "CMP-PLATFORM"; },
  employeeId() { return this.session().employeeId || "EMP-1002"; },
  scoped(records) {
    const employeeId = this.employeeId();
    const companyId = this.companyId();
    const role = CrewNestRole.get();
    if (role === "employee") return records.filter(r => r.employeeId === employeeId && r.companyId === companyId);
    if (role === "department_manager") return records.filter(r => r.companyId === companyId && (r.department === "Engineering" || r.employeeId === employeeId));
    if (["hr_manager", "company_admin"].includes(role)) return records.filter(r => r.companyId === companyId);
    return records;
  }
};

function nowIso() { return new Date().toISOString(); }
function uid(prefix) { return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`; }

const CrewNestStore = {
  get(key, fallback) { return CrewNestStorage.get(key, fallback); },
  set(key, value) { CrewNestStorage.set(key, value); },
  ensure(key, seed) { const value = this.get(key, null); if (!Array.isArray(value)) this.set(key, seed); return this.get(key, seed); },
  notify(title, detail) {
    const items = this.get("notifications", []);
    items.unshift({ id: uid("NTF"), employeeId: CrewNestDemoScope.employeeId(), companyId: CrewNestDemoScope.companyId(), title, detail, unread: true, createdDate: nowIso(), status: "Active" });
    this.set("notifications", items);
  }
};

const AttendanceService = {
  todayKey() { return new Date().toISOString().slice(0, 10); },
  getRecords() {
    this.seed();
    return CrewNestStore.get("attendance", []);
  },
  seed() {
    CrewNestStore.ensure("attendance", [
      { id:"ATT-001", employeeId:"EMP-1002", companyId:"CMP-001", date:"2026-12-08", checkIn:"09:02", checkOut:"17:38", breakMinutes:45, status:"Present", createdDate:"2026-12-08T09:02:00Z", updatedDate:"2026-12-08T17:38:00Z" },
      { id:"ATT-002", employeeId:"EMP-1002", companyId:"CMP-001", date:"2026-12-07", checkIn:"08:51", checkOut:"17:30", breakMinutes:45, status:"Present", createdDate:"2026-12-07T08:51:00Z", updatedDate:"2026-12-07T17:30:00Z" },
      { id:"ATT-003", employeeId:"EMP-1002", companyId:"CMP-001", date:"2026-12-04", checkIn:"09:24", checkOut:"17:18", breakMinutes:45, status:"Late", createdDate:"2026-12-04T09:24:00Z", updatedDate:"2026-12-04T17:18:00Z" }
    ]);
  },
  current() {
    return this.getRecords().find(r => r.employeeId === CrewNestDemoScope.employeeId() && r.date === this.todayKey()) || null;
  },
  checkIn() {
    const now = new Date();
    const time = now.toTimeString().slice(0,5);
    const records = this.getRecords();
    let record = records.find(r => r.employeeId === CrewNestDemoScope.employeeId() && r.date === this.todayKey());
    if (record) { if (!record.checkIn) record.checkIn = time; }
    else records.unshift({ id:uid("ATT"), employeeId:CrewNestDemoScope.employeeId(), companyId:CrewNestDemoScope.companyId(), date:this.todayKey(), checkIn:time, checkOut:"", breakMinutes:0, status:"Present", createdDate:nowIso(), updatedDate:nowIso() });
    CrewNestStore.set("attendance", records);
    CrewNestStore.notify("Attendance checked in", `Check-in recorded at ${time}.`);
  },
  checkOut() {
    const now = new Date();
    const time = now.toTimeString().slice(0,5);
    const records = this.getRecords();
    const record = records.find(r => r.employeeId === CrewNestDemoScope.employeeId() && r.date === this.todayKey());
    if (!record) return false;
    record.checkOut = time;
    record.updatedDate = nowIso();
    CrewNestStore.set("attendance", records);
    CrewNestStore.notify("Attendance checked out", `Check-out recorded at ${time}.`);
    return true;
  }
};

const AttendanceRequestService = {
  get() { CrewNestStore.ensure("attendanceRequests", [
    {id:"AR-1001",employeeId:"EMP-1002",companyId:"CMP-001",department:"Engineering",type:"Missing Check Out",date:"2026-12-04",checkIn:"09:24",checkOut:"17:18",reason:"Swipe was not captured.",status:"Approved",createdDate:"2026-12-05T10:00:00Z",updatedDate:"2026-12-06T11:00:00Z",approver:"Sophia Lee",actionDate:"2026-12-06",history:[{action:"Submitted",date:"2026-12-05",by:"Noah Williams"}]}
  ]); return CrewNestDemoScope.scoped(CrewNestStore.get("attendanceRequests", [])); },
  create(data) {
    const records = CrewNestStore.get("attendanceRequests", []);
    if (records.some(r => r.employeeId === CrewNestDemoScope.employeeId() && r.date === data.date && r.type === data.type && r.status === "Pending")) return null;
    const record = { id:uid("AR"), employeeId:CrewNestDemoScope.employeeId(), companyId:CrewNestDemoScope.companyId(), department:CrewNestDemoScope.session().department, ...data, status:"Pending", createdDate:nowIso(), updatedDate:nowIso(), approver:"", actionDate:"", history:[{action:"Submitted",date:new Date().toISOString().slice(0,10),by:CrewNestDemoScope.session().name}] };
    records.unshift(record); CrewNestStore.set("attendanceRequests", records); CrewNestStore.notify("Attendance correction submitted", `${record.type} request ${record.id} is pending.`);
    return record;
  },
  cancel(id) { const records=CrewNestStore.get("attendanceRequests",[]); const r=records.find(x=>x.id===id&&x.employeeId===CrewNestDemoScope.employeeId()); if(r?.status==="Pending"){r.status="Cancelled";r.updatedDate=nowIso();r.history.push({action:"Cancelled",date:new Date().toISOString().slice(0,10),by:CrewNestDemoScope.session().name});CrewNestStore.set("attendanceRequests",records);return true;}return false; },
  act(id,status,rejectionReason="") {
    if (!["hr_manager","company_admin","department_manager"].includes(CrewNestRole.get())) return false;
    const records=CrewNestStore.get("attendanceRequests",[]);
    const r=records.find(x=>x.id===id); if(!r||r.status!=="Pending")return false;
    r.status=status;r.rejectionReason=rejectionReason;r.approver=CrewNestDemoScope.session().name;r.actionDate=new Date().toISOString().slice(0,10);r.updatedDate=nowIso();r.history.push({action:status,date:r.actionDate,by:r.approver});
    if(status==="Approved"){
      const attendance=CrewNestStore.get("attendance",[]);
      let record=attendance.find(a=>a.employeeId===r.employeeId&&a.date===r.date);
      if(!record){record={id:uid("ATT"),employeeId:r.employeeId,companyId:r.companyId,date:r.date,checkIn:"",checkOut:"",breakMinutes:45,status:"Present",createdDate:nowIso(),updatedDate:nowIso()};attendance.unshift(record);}
      if(r.checkIn)record.checkIn=r.checkIn;if(r.checkOut)record.checkOut=r.checkOut;record.status="Present";record.updatedDate=nowIso();CrewNestStore.set("attendance",attendance);
    }
    CrewNestStore.set("attendanceRequests",records);
    CrewNestStore.notify(`Attendance correction ${status.toLowerCase()}`, `${r.id} was ${status.toLowerCase()}${rejectionReason ? `: ${rejectionReason}` : ""}.`);
    return true;
  }
};

const LeaveBalanceService = {
  get() {
    return CrewNestStore.get("leaveBalances", { "Casual Leave":12, "Sick Leave":10, "Earned Leave":18, "Privilege Leave":8, "Unpaid Leave":999, "Optional Holiday":3 });
  },
  used() { return LeaveService.get().filter(r=>["Approved","Pending"].includes(r.status)&&r.employeeId===CrewNestDemoScope.employeeId()).reduce((sum,r)=>sum+(r.status==="Approved"?r.days:0),0); }
};
const LeaveService = {
  seed() { CrewNestStore.ensure("leaves", [
    {id:"LV-1001",employeeId:"EMP-1002",companyId:"CMP-001",department:"Engineering",type:"Earned Leave",from:"2026-11-20",to:"2026-11-21",days:2,fullDay:true,reason:"Family event",status:"Approved",appliedDate:"2026-11-10",approver:"Sophia Lee",actionDate:"2026-11-12",rejectionReason:"",createdDate:"2026-11-10T10:00:00Z",updatedDate:"2026-11-12T10:00:00Z",history:[{action:"Submitted",date:"2026-11-10",by:"Noah Williams"}]}
  ]); },
  get() { this.seed(); return CrewNestDemoScope.scoped(CrewNestStore.get("leaves",[])); },
  calculateDays(from,to) {
    const start=new Date(from+"T00:00:00"), end=new Date(to+"T00:00:00");
    if(Number.isNaN(start)||Number.isNaN(end)||end<start)return 0;
    let days=0,cur=new Date(start);
    const holidays=HolidayService.get().map(h=>h.date);
    while(cur<=end){const day=cur.getDay();const iso=cur.toISOString().slice(0,10);if(day!==0&&day!==6&&!holidays.includes(iso))days++;cur.setDate(cur.getDate()+1);}return days;
  },
  create(data) {
    const records=CrewNestStore.get("leaves",[]);
    const overlap=records.some(r=>r.employeeId===CrewNestDemoScope.employeeId()&&["Pending","Approved"].includes(r.status)&&data.from<=r.to&&data.to>=r.from);
    if(overlap)return {error:"Overlapping leave request"};
    const balance=LeaveBalanceService.get()[data.type]??0;
    if(data.type!=="Unpaid Leave"&&data.days>balance)return {error:"Requested days exceed available balance"};
    const record={id:uid("LV"),employeeId:CrewNestDemoScope.employeeId(),companyId:CrewNestDemoScope.companyId(),department:CrewNestDemoScope.session().department,...data,status:"Pending",appliedDate:new Date().toISOString().slice(0,10),approver:"",actionDate:"",rejectionReason:"",createdDate:nowIso(),updatedDate:nowIso(),history:[{action:"Submitted",date:new Date().toISOString().slice(0,10),by:CrewNestDemoScope.session().name}]};
    records.unshift(record);CrewNestStore.set("leaves",records);CrewNestStore.notify("Leave application submitted",`${record.type} request ${record.id} is pending.`);
    return record;
  },
  cancel(id){const records=CrewNestStore.get("leaves",[]);const r=records.find(x=>x.id===id&&x.employeeId===CrewNestDemoScope.employeeId());if(r?.status==="Pending"){r.status="Cancelled";r.updatedDate=nowIso();r.history.push({action:"Cancelled",date:new Date().toISOString().slice(0,10),by:CrewNestDemoScope.session().name});CrewNestStore.set("leaves",records);return true;}return false;},
  act(id,status,rejectionReason=""){if(!["hr_manager","company_admin","department_manager"].includes(CrewNestRole.get()))return false;const records=CrewNestStore.get("leaves",[]);const r=records.find(x=>x.id===id);if(!r||r.status!=="Pending")return false;r.status=status;r.rejectionReason=rejectionReason;r.approver=CrewNestDemoScope.session().name;r.actionDate=new Date().toISOString().slice(0,10);r.updatedDate=nowIso();r.history.push({action:status,date:r.actionDate,by:r.approver});if(status==="Approved"&&r.type!=="Unpaid Leave"){const balances=CrewNestStore.get("leaveBalances",LeaveBalanceService.get());balances[r.type]=Math.max(0,(balances[r.type]||0)-r.days);CrewNestStore.set("leaveBalances",balances);}CrewNestStore.set("leaves",records);CrewNestStore.notify(`Leave ${status.toLowerCase()}`,`${r.id} was ${status.toLowerCase()}${rejectionReason?`: ${rejectionReason}`:""}.`);return true;}
};

const PayslipService = {
  get() {
    CrewNestStore.ensure("payslips", [
      {id:"PAY-2026-11",employeeId:"EMP-1002",companyId:"CMP-001",payPeriod:"November 2026",basic:5200,hra:2080,allowances:650,otherEarnings:300,pf:624,esi:104,tax:520,otherDeductions:120,status:"Finalized",createdDate:"2026-11-30T10:00:00Z",updatedDate:"2026-12-02T10:00:00Z"},
      {id:"PAY-2026-10",employeeId:"EMP-1002",companyId:"CMP-001",payPeriod:"October 2026",basic:5200,hra:2080,allowances:650,otherEarnings:300,pf:624,esi:104,tax:520,otherDeductions:120,status:"Finalized",createdDate:"2026-10-31T10:00:00Z",updatedDate:"2026-11-02T10:00:00Z"},
      {id:"PAY-2026-09",employeeId:"EMP-1002",companyId:"CMP-001",payPeriod:"September 2026",basic:5200,hra:2080,allowances:650,otherEarnings:300,pf:624,esi:104,tax:520,otherDeductions:120,status:"Finalized",createdDate:"2026-09-30T10:00:00Z",updatedDate:"2026-10-02T10:00:00Z"}
    ]);
    return CrewNestDemoScope.scoped(CrewNestStore.get("payslips",[]));
  }
};

const ExpenseService = {
  get() { CrewNestStore.ensure("expenses", [
    {id:"EXP-1001",employeeId:"EMP-1002",companyId:"CMP-001",department:"Engineering",date:"2026-12-02",category:"Travel",amount:184.50,description:"Client workshop train fare",project:"Atlas Portal",status:"Approved",rejectionReason:"",approver:"Alex Rivera",actionDate:"2026-12-03",createdDate:"2026-12-02T12:00:00Z",updatedDate:"2026-12-03T12:00:00Z",history:[{action:"Submitted",date:"2026-12-02",by:"Noah Williams"}]}
  ]); return CrewNestDemoScope.scoped(CrewNestStore.get("expenses",[])); },
  create(data) {
    const records=CrewNestStore.get("expenses",[]);
    if(records.some(r=>r.employeeId===CrewNestDemoScope.employeeId()&&r.status==="Pending"&&r.date===data.date&&r.category===data.category&&Number(r.amount)==Number(data.amount)&&r.description===data.description))return null;
    const record={id:uid("EXP"),employeeId:CrewNestDemoScope.employeeId(),companyId:CrewNestDemoScope.companyId(),department:CrewNestDemoScope.session().department,...data,status:"Pending",rejectionReason:"",approver:"",actionDate:"",createdDate:nowIso(),updatedDate:nowIso(),history:[{action:"Submitted",date:new Date().toISOString().slice(0,10),by:CrewNestDemoScope.session().name}]};
    records.unshift(record);CrewNestStore.set("expenses",records);CrewNestStore.notify("Expense claim submitted",`${record.id} for $${Number(record.amount).toFixed(2)} is pending.`);
    return record;
  },
  update(id,data) {
    const records=CrewNestStore.get("expenses",[]);
    const r=records.find(x=>x.id===id&&x.employeeId===CrewNestDemoScope.employeeId()&&x.status==="Pending");if(!r)return false;
    Object.assign(r,data,{updatedDate:nowIso()});CrewNestStore.set("expenses",records);return true;
  },
  cancel(id){const records=CrewNestStore.get("expenses",[]);const r=records.find(x=>x.id===id&&x.employeeId===CrewNestDemoScope.employeeId());if(r?.status==="Pending"){r.status="Cancelled";r.updatedDate=nowIso();r.history.push({action:"Cancelled",date:new Date().toISOString().slice(0,10),by:CrewNestDemoScope.session().name});CrewNestStore.set("expenses",records);return true;}return false;},
  act(id,status,rejectionReason=""){if(!["hr_manager","company_admin","department_manager"].includes(CrewNestRole.get()))return false;const records=CrewNestStore.get("expenses",[]);const r=records.find(x=>x.id===id);if(!r||r.status!=="Pending")return false;r.status=status;r.rejectionReason=rejectionReason;r.approver=CrewNestDemoScope.session().name;r.actionDate=new Date().toISOString().slice(0,10);r.updatedDate=nowIso();r.history.push({action:status,date:r.actionDate,by:r.approver});CrewNestStore.set("expenses",records);CrewNestStore.notify(`Expense ${status.toLowerCase()}`,`${r.id} was ${status.toLowerCase()}${rejectionReason?`: ${rejectionReason}`:""}.`);return true;}
};

const DocumentService = {
  get() { CrewNestStore.ensure("documents", [
    {id:"DOC-1001",employeeId:"EMP-1002",companyId:"CMP-001",name:"Employee Identification",category:"Identity Documents",fileType:"application/pdf",fileSize:184000,uploadDate:"2026-10-10",status:"Verified",createdDate:"2026-10-10T10:00:00Z",updatedDate:"2026-10-11T10:00:00Z",content:""}
  ]); return CrewNestDemoScope.scoped(CrewNestStore.get("documents",[])); },
  create(data) {
    if(!data.name?.trim())return null;
    const records=CrewNestStore.get("documents",[]);
    if(records.some(r=>r.employeeId===CrewNestDemoScope.employeeId()&&r.name.toLowerCase()===data.name.trim().toLowerCase()&&r.category===data.category))return null;
    const record={id:uid("DOC"),employeeId:CrewNestDemoScope.employeeId(),companyId:CrewNestDemoScope.companyId(),uploadDate:new Date().toISOString().slice(0,10),status:"Pending Verification",createdDate:nowIso(),updatedDate:nowIso(),...data};
    records.unshift(record);CrewNestStore.set("documents",records);CrewNestStore.notify("Document uploaded",`${record.name} is pending verification.`);
    return record;
  },
  remove(id){const records=CrewNestStore.get("documents",[]);const r=records.find(x=>x.id===id&&x.employeeId===CrewNestDemoScope.employeeId());if(!r)return false;CrewNestStore.set("documents",records.filter(x=>x.id!==id));return true;}
};

const AssetService = {
  getAssets() { CrewNestStore.ensure("assets", [
    {id:"AST-1001",employeeId:"EMP-1002",companyId:"CMP-001",name:"MacBook Pro 14",category:"Laptop",serial:"MBP14-26A9",assignedDate:"2026-04-12",condition:"Good",status:"Assigned",createdDate:"2026-04-12T10:00:00Z",updatedDate:"2026-12-01T10:00:00Z"},
    {id:"AST-1002",employeeId:"EMP-1002",companyId:"CMP-001",name:"Dell 27-inch Monitor",category:"Monitor",serial:"DM27-72C1",assignedDate:"2026-04-12",condition:"Good",status:"Assigned",createdDate:"2026-04-12T10:00:00Z",updatedDate:"2026-12-01T10:00:00Z"},
    {id:"AST-1003",employeeId:"EMP-1002",companyId:"CMP-001",name:"Company ID Card",category:"Access Card",serial:"CN-EMP-1002",assignedDate:"2026-04-12",condition:"Good",status:"Assigned",createdDate:"2026-04-12T10:00:00Z",updatedDate:"2026-12-01T10:00:00Z"}
  ]); return CrewNestDemoScope.scoped(CrewNestStore.get("assets",[])); },
  getReturns() { CrewNestStore.ensure("assetReturns", [
    {id:"ARTN-1001",employeeId:"EMP-1002",companyId:"CMP-001",assetId:"AST-1003",assetName:"Company ID Card",reason:"Replacing damaged card",status:"Completed",createdDate:"2026-11-15T10:00:00Z",updatedDate:"2026-11-16T10:00:00Z",approver:"Sophia Lee",actionDate:"2026-11-16",history:[{action:"Submitted",date:"2026-11-15",by:"Noah Williams"}]}
  ]); return CrewNestDemoScope.scoped(CrewNestStore.get("assetReturns",[])); },
  requestReturn(assetId,reason) {
    const asset=this.getAssets().find(x=>x.id===assetId);if(!asset)return null;
    const records=CrewNestStore.get("assetReturns",[]);if(records.some(r=>r.employeeId===CrewNestDemoScope.employeeId()&&r.assetId===assetId&&r.status==="Pending"))return null;
    const record={id:uid("ARTN"),employeeId:CrewNestDemoScope.employeeId(),companyId:CrewNestDemoScope.companyId(),assetId,assetName:asset.name,reason,status:"Pending",createdDate:nowIso(),updatedDate:nowIso(),approver:"",actionDate:"",history:[{action:"Submitted",date:new Date().toISOString().slice(0,10),by:CrewNestDemoScope.session().name}]};
    records.unshift(record);CrewNestStore.set("assetReturns",records);CrewNestStore.notify("Asset return requested",`Return request submitted for ${asset.name}.`);
    return record;
  },
  act(id,status,rejectionReason=""){if(!["hr_manager","company_admin"].includes(CrewNestRole.get()))return false;const records=CrewNestStore.get("assetReturns",[]);const r=records.find(x=>x.id===id);if(!r||r.status!=="Pending")return false;r.status=status==="Approved"?"Completed":"Rejected";r.rejectionReason=rejectionReason;r.approver=CrewNestDemoScope.session().name;r.actionDate=new Date().toISOString().slice(0,10);r.updatedDate=nowIso();r.history.push({action:r.status,date:r.actionDate,by:r.approver});if(r.status==="Completed"){const assets=CrewNestStore.get("assets",[]);const a=assets.find(x=>x.id===r.assetId);if(a){a.status="Returned";a.updatedDate=nowIso();CrewNestStore.set("assets",assets);}}CrewNestStore.set("assetReturns",records);CrewNestStore.notify("Asset return updated",`${r.assetName} return is ${r.status.toLowerCase()}.`);return true;}
};

const HolidayService = {
  get() { CrewNestStore.ensure("holidays", [
    {id:"HOL-1",companyId:"CMP-001",name:"Christmas Day",date:"2026-12-25",type:"Public Holiday"},
    {id:"HOL-2",companyId:"CMP-001",name:"New Year's Day",date:"2027-01-01",type:"Public Holiday"},
    {id:"HOL-3",companyId:"CMP-001",name:"Republic Day",date:"2027-01-26",type:"National Holiday"},
    {id:"HOL-4",companyId:"CMP-001",name:"Founders' Day",date:"2027-02-12",type:"Company Holiday"},
    {id:"HOL-5",companyId:"CMP-001",name:"Diwali Observance",date:"2026-11-08",type:"Optional Holiday"}
  ]); return CrewNestStore.get("holidays",[]).filter(h=>h.companyId===CrewNestDemoScope.companyId()||CrewNestRole.get()==="super_admin"); }
};
