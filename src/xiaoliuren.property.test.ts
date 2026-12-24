import test from "node:test";
import assert from "node:assert/strict";
import { calculateXiaoLiuRen, XIAO_LIU_REN_PALACES, xiaoLiuRenHourBranches } from "./xiaoliuren";

test("all 4,320 valid month-day-hour combinations follow the documented modulo-six rule",()=>{
 const hours=xiaoLiuRenHourBranches();
 for(let month=1;month<=12;month++){
  for(let day=1;day<=30;day++){
   for(let hourIndex=0;hourIndex<12;hourIndex++){
    const result=calculateXiaoLiuRen(month,day,hours[hourIndex]);
    const expected=((month-1)+(day-1)+hourIndex)%6;
    assert.equal(result.finalPalace.name,XIAO_LIU_REN_PALACES[expected].name,
     `month ${month}, day ${day}, hour ${hours[hourIndex]}`);
    assert.equal(result.monthPalace,XIAO_LIU_REN_PALACES[(month-1)%6].name);
    assert.equal(result.dayPalace,XIAO_LIU_REN_PALACES[((month-1)+(day-1))%6].name);
   }
  }
 }
});

test("palace result is periodic across six lunar months, six days and six double-hours",()=>{
 for(let month=1;month<=6;month++){
  for(let day=1;day<=30;day++){
   for(let hourIndex=0;hourIndex<6;hourIndex++){
    const hour=xiaoLiuRenHourBranches()[hourIndex];
    const baseline=calculateXiaoLiuRen(month,day,hour).finalPalace.name;
    assert.equal(calculateXiaoLiuRen(month+6,day,hour).finalPalace.name,baseline);
    if(day+6<=30) assert.equal(calculateXiaoLiuRen(month,day+6,hour).finalPalace.name,baseline);
    assert.equal(calculateXiaoLiuRen(month,day,xiaoLiuRenHourBranches()[hourIndex+6]).finalPalace.name,baseline);
   }
  }
 }
});
