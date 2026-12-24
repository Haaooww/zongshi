import test from "node:test";
import assert from "node:assert/strict";
import { interpretXiaoLiuRenPalace, listXiaoLiuRenPalaces } from "./xiaoliuren-interpretation";

test("provides six independent palace interpretation profiles",()=>{
 const profiles=listXiaoLiuRenPalaces();
 assert.equal(profiles.length,6);
 assert.equal(new Set(profiles.map(item=>item.palace)).size,6);
});
test("palace interpretation exposes domain guidance and boundaries",()=>{
 const result=interpretXiaoLiuRenPalace("赤口");
 assert.equal(result.profile.tendency,"偏凶");
 assert.ok(result.profile.interpretationDomains.disputes.length>0);
 assert.ok(result.methodBoundary.some(item=>item.includes("现实事件概率")));
});
