import test from "node:test";
import assert from "node:assert/strict";
import { analyzeBazi } from "./bazi-analysis";
import { auditBaziShenSha } from "./bazi-shensha-audit";

const input={date:"2024-04-10",time:"13:00",lichunAt:"2024-02-04T16:27",jieBoundaries:[
 {at:"2024-02-04T16:27",monthBranch:"寅" as const},
 {at:"2024-03-05T10:23",monthBranch:"卯" as const},
 {at:"2024-04-04T15:02",monthBranch:"辰" as const},
 {at:"2024-05-05T08:10",monthBranch:"巳" as const}
]};

test("expanded shensha audit returns pillar-indexed hits and keeps lookup basis",()=>{
 const audit=auditBaziShenSha(analyzeBazi(input));
 assert.equal(audit.ruleVersion,"bazi-shensha-expanded-common-profile-v2");
 assert.deepEqual(Object.keys(audit.byPillar),["year","month","day","hour"]);
 assert.ok(audit.hits.every(hit=>!!hit.name&&!!hit.targetPillar&&!!hit.basis&&!!hit.note));
 assert.ok(audit.warnings.some(x=>x.includes("流派")));
});
