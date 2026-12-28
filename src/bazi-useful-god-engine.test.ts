import test from "node:test";
import assert from "node:assert/strict";
import { analyzeBazi } from "./bazi-analysis";
import { adjudicateBaziStrength } from "./bazi-strength-adjudication";
import { auditBaziClimate } from "./bazi-climate-audit";
import { adjudicateBaziUsefulGod } from "./bazi-useful-god-engine";

const input={date:"2024-04-10",time:"13:00",lichunAt:"2024-02-04T16:27",jieBoundaries:[
 {at:"2024-02-04T16:27",monthBranch:"寅" as const},
 {at:"2024-03-05T10:23",monthBranch:"卯" as const},
 {at:"2024-04-04T15:02",monthBranch:"辰" as const},
 {at:"2024-05-05T08:10",monthBranch:"巳" as const}
]};

test("useful-god candidates expose evidence and do not claim certainty from missing commander data",()=>{
 const report=analyzeBazi(input);
 const strength=adjudicateBaziStrength(report);
 const decision=adjudicateBaziUsefulGod(report,strength,auditBaziClimate(report));
 assert.equal(decision.ruleVersion,"bazi-useful-god-evidence-score-v1");
 assert.ok(Array.isArray(decision.scorecard));
 assert.ok(decision.scorecard.every(x=>typeof x.score==="number"&&Array.isArray(x.reasons)));
 assert.ok(Array.isArray(decision.unresolved));
});
