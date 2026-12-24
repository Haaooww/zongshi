import test from "node:test";
import assert from "node:assert/strict";
import { analyzeAdvanceRetreat } from "./liuyao-advance-retreat";
import { allHexagrams } from "./hexagrams";
import { buildLiuYaoChart } from "./liuyao";
import type { LiuYaoChart } from "./liuyao";

const pairs: [string,string,"进神"|"退神"][] = [
  ["亥","子","进神"],["寅","卯","进神"],["巳","午","进神"],["申","酉","进神"],
  ["丑","辰","进神"],["辰","未","进神"],["未","戌","进神"],
  ["子","亥","退神"],["卯","寅","退神"],["午","巳","退神"],["酉","申","退神"],
  ["辰","丑","退神"],["未","辰","退神"],["戌","未","退神"]
];
function chart(original:string, changed:string, changing=true): LiuYaoChart {
  const branches=["子","丑","寅","卯","辰","巳"] as const;
  const elements=["水","土","木","木","土","火"] as const;
  const lines=branches.map((branch,index)=>({
    position:index+1,stem:"甲",branch:index===0?original:branch,
    element:index===0?({子:"水",丑:"土",寅:"木",卯:"木",辰:"土",巳:"火",午:"火",未:"土",申:"金",酉:"金",戌:"土",亥:"水"} as Record<string,string>)[original]:elements[index],
    kin:"妻财",shi:false,ying:false,changing:index===0&&changing,
    ...(index===0&&changing?{changedStem:"乙",changedBranch:changed,changedElement:"水",changedKin:"兄弟"}:{})
  } as any));
  return {lines} as LiuYaoChart;
}
for (const [from,to,kind] of pairs) {
  test("seven-pair profile: "+from+"化"+to+" is "+kind,()=>{
    const report=analyzeAdvanceRetreat(chart(from,to));
    assert.equal(report.entries.length,1);
    assert.equal(report.entries[0].kind,kind);
  });
}
test("extended pair is opt-in and never leaks into seven-pair profile",()=>{
 assert.deepEqual(analyzeAdvanceRetreat(chart("戌","丑")).entries,[]);
 assert.equal(analyzeAdvanceRetreat(chart("戌","丑"),"zengshan-bu-yi-8-pair-v1").entries[0].kind,"进神");
 assert.deepEqual(analyzeAdvanceRetreat(chart("丑","戌")).entries,[]);
 assert.equal(analyzeAdvanceRetreat(chart("丑","戌"),"zengshan-bu-yi-8-pair-v1").entries[0].kind,"退神");
});
test("static lines never receive advance or retreat labels",()=>{
 assert.equal(analyzeAdvanceRetreat(chart("亥","子",false)).movingLineCount,0);
 assert.deepEqual(analyzeAdvanceRetreat(chart("亥","子",false)).entries,[]);
});
test("unknown branch transformations remain unclassified",()=>{
 assert.deepEqual(analyzeAdvanceRetreat(chart("子","丑")).entries,[]);
});
test("incomplete charts and invalid moving branches are rejected",()=>{
 const full=chart("亥","子");
 assert.throws(()=>analyzeAdvanceRetreat({lines:full.lines.slice(1)}),/完整六个爻位/);
 const invalid=full.lines.map((line,index)=>index===0?{...line,changedBranch:"春"}:line);
 assert.throws(()=>analyzeAdvanceRetreat({lines:invalid as any}),/变爻地支无效/);
});


test("all 4096 original-to-changed hexagram pairs preserve moving-line mapping", () => {
  const bits: Record<string,string> = {"乾":"111","兑":"110","离":"101","震":"100","巽":"011","坎":"010","艮":"001","坤":"000"};
  const hexBits = allHexagrams().map(hex=>bits[hex.lower]+bits[hex.upper]);
  let checked = 0;
  for (const original of hexBits) {
    for (const changed of hexBits) {
      const chart = buildLiuYaoChart(original, changed);
      const report = analyzeAdvanceRetreat(chart);
      const expectedMoving = [...original].filter((bit,index)=>bit!==changed[index]).length;
      assert.equal(report.movingLineCount, expectedMoving, original+" -> "+changed);
      for (const entry of report.entries) {
        const line = chart.lines.find(item=>item.position===entry.position);
        assert.ok(line && line.changing, "entry must point to a changing line");
        assert.equal(entry.originalBranch, line.branch);
        assert.equal(entry.changedBranch, line.changedBranch);
      }
      checked++;
    }
  }
  assert.equal(checked,4096);
});
