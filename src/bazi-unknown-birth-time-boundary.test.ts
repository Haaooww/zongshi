import test from "node:test";
import assert from "node:assert/strict";
import {calculateAdjacentJieForBirth} from "./bazi-solar-terms";
import {analyzeBaziUnknownBirthTime} from "./bazi-unknown-birth-time";

test("unknown-hour scenarios are covered when a Jie falls within the birth date",()=>{
  const date="2026-03-06",timezoneOffsetMinutes=480;
  const early=calculateAdjacentJieForBirth({date,time:"00:00",timezoneOffsetMinutes});
  const late=calculateAdjacentJieForBirth({date,time:"23:59",timezoneOffsetMinutes});
  const boundaries=[early.previous,early.next,late.previous,late.next];
  const byInstant=new Map(boundaries.map(item=>[item.at,item]));
  const report=analyzeBaziUnknownBirthTime({
    date,
    solarTermComparisonAt:date+"T12:00",
    lichunAt:early.lichun.at,
    jieBoundaries:[...byInstant.values()].map(item=>({at:item.at,monthBranch:item.monthBranch}))
  });
  assert.equal(report.candidates.length,13);
  assert.ok(report.candidates.some(item=>item.representativeTime==="04:00"));
  assert.ok(report.candidates.some(item=>item.representativeTime==="06:00"));
});
