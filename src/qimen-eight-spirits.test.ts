import test from "node:test";
import assert from "node:assert/strict";
import { arrangeQiMenEightSpirits } from "./qimen-eight-spirits";

test("arranges eight spirits clockwise for yang dun and reverse for yin dun",()=>{
 const yang=arrangeQiMenEightSpirits({dunType:"阳遁",chiefPalace:1});
 const yin=arrangeQiMenEightSpirits({dunType:"阴遁",chiefPalace:1});
 assert.deepEqual(yang.positions.map(x=>x.palace),[1,8,3,4,9,2,7,6]);
 assert.deepEqual(yin.positions.map(x=>x.palace),[1,6,7,2,9,4,3,8]);
 assert.equal(yang.positions[0].spirit,"值符");
 assert.equal(yang.positions[7].spirit,"九天");
});
test("requires explicit center-palace寄宫",()=>{
 assert.throws(()=>arrangeQiMenEightSpirits({dunType:"阳遁",chiefPalace:5}),/寄宫/);
 assert.equal(arrangeQiMenEightSpirits({dunType:"阳遁",chiefPalace:5,center寄Palace:2}).positions[0].palace,2);
});
