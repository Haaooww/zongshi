import test from "node:test";
import assert from "node:assert/strict";
import {createCaseSnapshot,type CaseSnapshotV1} from "./case-snapshot";
test("v2 case snapshot preserves source bits, date and rule versions",()=>{
 const snapshot=createCaseSnapshot({originalBits:"101010",changedBits:"001110",lineValues:[9,8,7,6,7,8],movingLines:[1,4],dayGanzhi:"甲子",castDate:"2026-12-24",monthBranch:"子",dayBranch:"子",strengthRuleVersion:"liuyao-month-day-strength-v5",calendarRuleVersion:"gregorian-day-ganzhi-jdn-v1"});
 assert.equal(snapshot.schemaVersion,2); assert.equal(snapshot.castDate,"2026-12-24"); assert.equal(snapshot.strengthRuleVersion,"liuyao-month-day-strength-v5"); assert.equal(snapshot.calendarRuleVersion,"gregorian-day-ganzhi-jdn-v1"); assert.deepEqual(snapshot.lineValues,[9,8,7,6,7,8]);
});
test("v1 snapshots remain a supported legacy schema",()=>{
 const legacy:CaseSnapshotV1={schemaVersion:1,originalBits:"000000",changedBits:"000000",lineValues:[8,8,8,8,8,8],movingLines:[],engineVersion:"three-coin-0.2.0",naJiaVersion:"na-jia-0.1.0"};
 assert.equal(legacy.schemaVersion,1);
});
test("rejects malformed bits, incomplete throws and invalid moving positions",()=>{
 const base={originalBits:"000000",changedBits:"000000",lineValues:[8,8,8,8,8,8],movingLines:[],castDate:"2026-12-24",strengthRuleVersion:"v1"};
 assert.throws(()=>createCaseSnapshot({...base,originalBits:"10101"}),/六位/);
 assert.throws(()=>createCaseSnapshot({...base,lineValues:[8,8,8]}),/六个有效爻值/);
 assert.throws(()=>createCaseSnapshot({...base,movingLines:[0]}),/1 至 6/);
 assert.throws(()=>createCaseSnapshot({...base,movingLines:[2,2]}),/不可重复/);
 assert.throws(()=>createCaseSnapshot({...base,castDate:"2026-02-30"}),/有效的/);
 assert.throws(()=>createCaseSnapshot({...base,changedBits:"100000"}),/不一致/);
});


test("rejects invalid month/day branches and inconsistent day ganzhi",()=>{
 const base={originalBits:"000000",changedBits:"000000",lineValues:[8,8,8,8,8,8],movingLines:[],castDate:"2026-12-24",strengthRuleVersion:"v1"};
 assert.throws(()=>createCaseSnapshot({...base,monthBranch:"春"}),/月建必须是有效地支/);
 assert.throws(()=>createCaseSnapshot({...base,dayBranch:"冬"}),/日支必须是有效地支/);
 assert.throws(()=>createCaseSnapshot({...base,dayGanzhi:"甲子",dayBranch:"午"}),/日干支与日支不一致/);
 assert.throws(()=>createCaseSnapshot({...base,dayGanzhi:"甲春"}),/有效的干支组合/);
});

test("case snapshot preserves and validates local time rollover convention",()=>{
 const base={originalBits:"000000",changedBits:"000000",lineValues:[8,8,8,8,8,8],movingLines:[],castDate:"2026-12-24",strengthRuleVersion:"v1"};
 const snapshot=createCaseSnapshot({...base,castTime:"23:15",dayBoundary:"zi-hour"});
 assert.equal(snapshot.castTime,"23:15");
 assert.equal(snapshot.dayBoundary,"zi-hour");
 assert.throws(()=>createCaseSnapshot({...base,castTime:"24:00"}),/HH:mm/);
 assert.throws(()=>createCaseSnapshot({...base,dayBoundary:"solar" as never}),/日界规则无效/);
});
