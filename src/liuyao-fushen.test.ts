import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart } from "./liuyao";
import { allHexagrams } from "./hexagrams";

test("Fu Shen only fills six-kin categories absent from the original hexagram",()=>{
 const bitsByTrigram:Record<string,string>={"乾":"111","兑":"110","离":"101","震":"100","巽":"011","坎":"010","艮":"001","坤":"000"};
 for(const item of allHexagrams()){
  const bits=bitsByTrigram[item.lower]+bitsByTrigram[item.upper];
  const chart=buildLiuYaoChart(bits);
  const present=new Set(chart.lines.map(x=>x.kin));
  for(const hidden of chart.hiddenLines){
   assert.equal(present.has(hidden.kin),false);
   assert.ok(hidden.position>=1&&hidden.position<=6);
   assert.ok(hidden.branch);
  }
  assert.equal(new Set(chart.hiddenLines.map(x=>x.kin)).size,chart.hiddenLines.length);
 }
});

test("pure Qian has no Fu Shen because all six kin categories are represented",()=>{
 const chart=buildLiuYaoChart("111111");
 assert.deepEqual(chart.hiddenLines,[]);
});
