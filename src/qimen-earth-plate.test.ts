import test from "node:test";
import assert from "node:assert/strict";
import { buildQiMenEarthPlate } from "./qimen-earth-plate";
test("yang dun distributes six yi forward from the selected ju",()=>{
 const report=buildQiMenEarthPlate({dunType:"阳遁",juNumber:1});
 assert.equal(report.palaces.find(p=>p.number===1)?.earthPlateStem,"戊");
 assert.equal(report.palaces.find(p=>p.number===2)?.earthPlateStem,"己");
 assert.equal(report.palaces.find(p=>p.number===9)?.earthPlateStem,"乙");
});
test("yin dun distributes six yi in reverse",()=>{
 const report=buildQiMenEarthPlate({dunType:"阴遁",juNumber:1});
 assert.equal(report.palaces.find(p=>p.number===1)?.earthPlateStem,"戊");
 assert.equal(report.palaces.find(p=>p.number===9)?.earthPlateStem,"己");
 assert.equal(report.palaces.find(p=>p.number===2)?.earthPlateStem,"乙");
});
test("all ju values preserve a unique stem per palace",()=>{
 for(const dunType of ["阳遁","阴遁"] as const) for(let juNumber=1;juNumber<=9;juNumber++){
  const report=buildQiMenEarthPlate({dunType,juNumber});
  assert.equal(new Set(report.palaces.map(p=>p.earthPlateStem)).size,9);
 }
});
