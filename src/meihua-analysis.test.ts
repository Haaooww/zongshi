import test from "node:test";
import assert from "node:assert/strict";
import { analyzeMeiHua } from "./meihua-analysis";

test("numeric Mei Hua input builds original, mutual and changed hexagrams", () => {
  const report=analyzeMeiHua({upperNumber:1,lowerNumber:1,movingNumber:1,method:"数字起卦",sourceDescription:"用户输入 1/1/1"});
  assert.equal(report.original.name,"乾为天");
  assert.equal(report.movingLine,1);
  assert.equal(report.changed.number,44);
  assert.equal(report.mutual.number,1);
  assert.equal(report.body,"上卦");
});
test("all eight trigrams and six moving-line positions are accepted",()=>{
  for(let upper=1;upper<=8;upper++) for(let lower=1;lower<=8;lower++) for(let moving=1;moving<=6;moving++){
    const report=analyzeMeiHua({upperNumber:upper,lowerNumber:lower,movingNumber:moving,method:"数字起卦",sourceDescription:"fixture"});
    assert.equal(report.movingLine,moving);
    assert.ok(report.original.number>=1&&report.original.number<=64);
    assert.ok(report.changed.number>=1&&report.changed.number<=64);
    assert.ok(report.mutual.number>=1&&report.mutual.number<=64);
  }
});
test("rejects missing provenance and invalid values",()=>{
  assert.throws(()=>analyzeMeiHua({upperNumber:0,lowerNumber:1,movingNumber:1,method:"数字起卦",sourceDescription:"x"}));
  assert.throws(()=>analyzeMeiHua({upperNumber:1,lowerNumber:1,movingNumber:1,method:"数字起卦",sourceDescription:""}));
});
