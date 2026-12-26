import test from "node:test";
import assert from "node:assert/strict";
import { buildBaziQuestionTimeline } from "./bazi-question-timeline";
import type { BaziAnalysisReport } from "./bazi-analysis";

const emptyChart={chart:{}} as unknown as BaziAnalysisReport;

test("timeline rejects reversed, excessive and out-of-range year requests before calculation",()=>{
 const base={natal:emptyChart,birthDate:"1990-01-01",timezoneOffsetMinutes:480};
 assert.throws(()=>buildBaziQuestionTimeline({...base,startYear:2029,endYear:2027}),/连续/);
 assert.throws(()=>buildBaziQuestionTimeline({...base,startYear:2020,endYear:2030}),/1 至 10 年/);
 assert.throws(()=>buildBaziQuestionTimeline({...base,startYear:1799,endYear:1800}),/1800–2200/);
 assert.throws(()=>buildBaziQuestionTimeline({...base,startYear:2200,endYear:2201}),/1800–2200/);
});
