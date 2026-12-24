import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaziFourPillars } from "./bazi-four-pillars";
import { calculateDayGanzhi } from "./ganzhi";

// Synthetic local Jie fixtures isolate cycle arithmetic; they are not an ephemeris.
const jieBoundaries=[
 {at:"2000-01-06T00:00",monthBranch:"丑" as const},
 {at:"2000-02-04T00:00",monthBranch:"寅" as const},
 {at:"2000-03-05T00:00",monthBranch:"卯" as const}
];
function isoDay(offset:number):string {
 const d=new Date(Date.UTC(2000,0,7+offset));
 return d.toISOString().slice(0,10);
}

test("all 60 day stems produce the correct five-rat hour stem sequence",()=>{
 for(let offset=0;offset<60;offset++){
  const date=isoDay(offset), day=calculateDayGanzhi(date);
  for(let hourBranchIndex=0;hourBranchIndex<12;hourBranchIndex++){
   const hour=String(hourBranchIndex===0?0:hourBranchIndex*2-1).padStart(2,"0")+":00";
   const chart=calculateBaziFourPillars({
    date,time:hour,lichunAt:"2000-02-04T00:00",jieBoundaries
   });
   const expectedStem=(day.cycleIndex%10%5)*2+hourBranchIndex;
   assert.equal(chart.hour.stem,["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"][expectedStem%10],
    `day cycle ${day.cycleIndex}, hour branch ${hourBranchIndex}`);
   assert.equal(chart.hour.branch,["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"][hourBranchIndex]);
  }
 }
});

test("month stem follows five-tiger rule for all ten year stems",()=>{
 const expectedFirstMonthStem=["丙","戊","庚","壬","甲","丙","戊","庚","壬","甲"];
 for(let year=2000;year<2010;year++){
  const lichun=`${year}-02-04T00:00`;
  const chart=calculateBaziFourPillars({
   date:`${year}-02-04`,time:"12:00",lichunAt:lichun,
   jieBoundaries:[{at:lichun,monthBranch:"寅"}]
  });
  assert.equal(chart.month.stem,expectedFirstMonthStem[chart.year.stem==="甲"?0:
   chart.year.stem==="乙"?1:chart.year.stem==="丙"?2:chart.year.stem==="丁"?3:
   chart.year.stem==="戊"?4:chart.year.stem==="己"?5:chart.year.stem==="庚"?6:
   chart.year.stem==="辛"?7:chart.year.stem==="壬"?8:9],`year ${year}`);
 }
});
