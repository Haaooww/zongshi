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
 assert.equal(c.day.ganzhi,"甲子"); // anchored civil-date test fixture below uses an injected known date separately
 assert.equal(c.hour.branch,"未");
 assert.equal(c.hour.ganzhi,"辛未");
});

test("Lichun is the year-pillar boundary, not Gregorian New Year",()=>{
 const before=calculateBaziFourPillars({date:"2024-02-04",time:"16:26",lichunAt:"2024-02-04T16:27",jieBoundaries:terms});
 const after=calculateBaziFourPillars({date:"2024-02-04",time:"16:27",lichunAt:"2024-02-04T16:27",jieBoundaries:[{at:"2024-02-04T16:27",monthBranch:"寅"}]});
 assert.equal(before.year.ganzhi,"癸卯");
 assert.equal(after.year.ganzhi,"甲辰");
});

test("Zi-hour day-boundary convention is explicit and configurable",()=>{
 const midnight=calculateBaziFourPillars({date:"2000-01-07",time:"23:00",lichunAt:"1999-02-04T00:00",jieBoundaries:[{at:"2000-01-06T00:00",monthBranch:"丑"}]});
 const zi=calculateBaziFourPillars({date:"2000-01-07",time:"23:00",lichunAt:"1999-02-04T00:00",jieBoundaries:[{at:"2000-01-06T00:00",monthBranch:"丑"}],dayBoundary:"zi-hour"});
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
