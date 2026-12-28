import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaziFourPillars } from "./bazi-four-pillars";

const terms=[
 {at:"2024-02-04T16:27",monthBranch:"寅" as const},
 {at:"2024-03-05T10:23",monthBranch:"卯" as const},
 {at:"2024-04-04T15:02",monthBranch:"辰" as const},
 {at:"2024-05-05T08:10",monthBranch:"巳" as const}
];

test("calculates year, Jie-month, day and hour pillars from explicit local inputs",()=>{
 const c=calculateBaziFourPillars({date:"2024-04-10",time:"13:00",lichunAt:"2024-02-04T16:27",jieBoundaries:terms});
 assert.equal(c.year.ganzhi,"甲辰");
 assert.equal(c.month.ganzhi,"戊辰");
 assert.equal(c.day.ganzhi,"甲辰");
 assert.equal(c.hour.branch,"未");
 assert.equal(c.hour.ganzhi,"辛未");
});

test("Lichun is the year-pillar boundary, not Gregorian New Year",()=>{
 const before=calculateBaziFourPillars({date:"2024-02-04",time:"16:26",lichunAt:"2024-02-04T16:27",jieBoundaries:[{at:"2024-01-06T04:00",monthBranch:"丑"},...terms]});
 const after=calculateBaziFourPillars({date:"2024-02-04",time:"16:27",lichunAt:"2024-02-04T16:27",jieBoundaries:[{at:"2024-02-04T16:27",monthBranch:"寅"}]});
 assert.equal(before.year.ganzhi,"癸卯");
 assert.equal(after.year.ganzhi,"甲辰");
});

test("Zi-hour day-boundary convention is explicit and configurable",()=>{
 const midnight=calculateBaziFourPillars({date:"2000-01-07",time:"23:00",lichunAt:"2000-02-04T00:00",jieBoundaries:[{at:"2000-01-06T00:00",monthBranch:"丑"}]});
 const zi=calculateBaziFourPillars({date:"2000-01-07",time:"23:00",lichunAt:"2000-02-04T00:00",jieBoundaries:[{at:"2000-01-06T00:00",monthBranch:"丑"}],dayBoundary:"zi-hour"});
 assert.equal(midnight.day.ganzhi,"甲子");
 assert.equal(zi.day.ganzhi,"乙丑");
 assert.equal(midnight.hour.branch,"子");
 assert.equal(zi.hour.branch,"子");
});

test("rejects missing or invalid Jie coverage instead of guessing",()=>{
 assert.throws(()=>calculateBaziFourPillars({date:"2024-04-10",time:"12:00",lichunAt:"2024-02-04T16:27",jieBoundaries:[{at:"2024-05-05T08:10",monthBranch:"巳"}]}),/未覆盖/);
 assert.throws(()=>calculateBaziFourPillars({date:"2024-02-30",time:"12:00",lichunAt:"2024-02-04T16:27",jieBoundaries:terms}));
 assert.throws(()=>calculateBaziFourPillars({date:"2024-04-10",time:"24:00",lichunAt:"2024-02-04T16:27",jieBoundaries:terms}));
});


test("rejects invalid runtime convention and malformed Jie collection",()=>{
 const base={date:"2024-04-10",time:"12:00",lichunAt:"2024-02-04T16:27",jieBoundaries:terms};
 assert.throws(()=>calculateBaziFourPillars({...base,dayBoundary:"unknown" as never}),/日界规则/);
 assert.throws(()=>calculateBaziFourPillars({...base,jieBoundaries:null as never}),/数组/);
 assert.throws(()=>calculateBaziFourPillars({...base,jieBoundaries:[{at:"2024-02-04T16:27",monthBranch:"寅"},{at:"2024-03-05T10:23",monthBranch:"辰"} as never]}),/顺序不连续/);
});

test("all twelve double-hour boundaries map to the correct earthly branch",()=>{
 const expected=["子","丑","丑","寅","寅","卯","卯","辰","辰","巳","巳","午","午","未","未","申","申","酉","酉","戌","戌","亥","亥","子"];
 for(let hour=0;hour<24;hour++){
  const c=calculateBaziFourPillars({date:"2024-04-10",time:String(hour).padStart(2,"0")+":00",lichunAt:"2024-02-04T16:27",jieBoundaries:terms});
  assert.equal(c.hour.branch,expected[hour],`hour ${hour}`);
 }
});

test("Jie instant is inclusive and the next minute belongs to the new month",()=>{
 const at=calculateBaziFourPillars({date:"2024-03-05",time:"10:23",lichunAt:"2024-02-04T16:27",jieBoundaries:terms});
 const before=calculateBaziFourPillars({date:"2024-03-05",time:"10:22",lichunAt:"2024-02-04T16:27",jieBoundaries:terms});
 const after=calculateBaziFourPillars({date:"2024-03-05",time:"10:24",lichunAt:"2024-02-04T16:27",jieBoundaries:terms});
 assert.equal(before.month.branch,"寅");
 assert.equal(at.month.branch,"卯");
 assert.equal(after.month.branch,"卯");
});


test("rejects Lichun timestamp from a different Gregorian birth year",()=>{
 const base={date:"2024-04-10",time:"12:00",lichunAt:"2023-02-04T10:00",jieBoundaries:terms};
 assert.throws(()=>calculateBaziFourPillars(base),/对应出生民用年份/);
});
