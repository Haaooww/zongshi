import type { BaziAnalysisReport } from "./bazi-analysis";
import { STEM_ELEMENT, type Element } from "./five-elements";
import { HIDDEN_STEMS } from "./bazi-foundation";

const GENERATES:Record<Element,Element>={木:"火",火:"土",土:"金",金:"水",水:"木"};
const CONTROLS:Record<Element,Element>={木:"土",土:"水",水:"火",火:"金",金:"木"};
export interface BaziElementCirculationAudit {
  visible:Record<Element,string[]>;
  hidden:Record<Element,string[]>;
  absentElements:Element[];
  controlConflicts:Array<{controller:Element;controlled:Element;mediator:Element;mediatorPresent:boolean;mediatorVisible:boolean;mediatorPrincipalRoot:boolean;status:"有较强通关线索"|"有弱通关线索"|"通关线索不足";evidence:string[]}>;
  generationLinks:Array<{source:Element;target:Element;sourceLocations:string[];targetLocations:string[]}>;
  circulation:"五行俱全（仍需查流通）"|"存在五行缺项"|"五行分布不均";
  warnings:string[];
  ruleVersion:"bazi-element-circulation-audit-v1";
}
/** Element inventory and possible 通关 routes; absent element is never equated with a bad fate. */
export function auditBaziElementCirculation(report:BaziAnalysisReport):BaziElementCirculationAudit {
  const elements:Element[]=["木","火","土","金","水"];
  const visible:Record<Element,string[]>={木:[],火:[],土:[],金:[],水:[]};
  const hidden:Record<Element,string[]>={木:[],火:[],土:[],金:[],水:[]};
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  for(const key of keys) {
    const p=report.chart[key];
    const stemElement=STEM_ELEMENT[p.stem];
    visible[stemElement].push(labels[key]+"天干"+p.stem);
    for(const h of HIDDEN_STEMS[p.branch]) hidden[h.element].push(labels[key]+p.branch+"藏"+h.stem+"（"+h.role+"）");
  }
  const present=(e:Element)=>visible[e].length+hidden[e].length>0;
  const controlConflicts:BaziElementCirculationAudit["controlConflicts"]=[];
  for(const controller of elements) for(const controlled of elements) if(CONTROLS[controller]===controlled) {
    const mediator=GENERATES[controller];
    if(present(controller)&&present(controlled)) {
      const mediatorPresent=present(mediator);
      const mediatorVisible=visible[mediator].length>0;
      const mediatorPrincipalRoot=hidden[mediator].some(location=>location.includes("（本气）"));
      controlConflicts.push({
        controller,controlled,mediator,mediatorPresent,mediatorVisible,mediatorPrincipalRoot,
        status:mediatorVisible||mediatorPrincipalRoot?"有较强通关线索":mediatorPresent?"有弱通关线索":"通关线索不足",
        evidence:[
          controller+"克"+controlled+"的五行关系在命局元素中均有出现。",
          mediatorVisible?mediator+"有天干透出，具备较直接的通关候选。":mediatorPrincipalRoot?mediator+"在地支本气有根，存在较强通关线索。":mediatorPresent?mediator+"仅见藏干线索，尚不能视为有力通关。":"未见明显"+mediator+"中介五行，当前通关线索不足。"
        ]
      });
    }
  }
  const generationLinks=elements.flatMap(source=>{
    const target=GENERATES[source];
    return present(source)&&present(target)?[{source,target,sourceLocations:[...visible[source],...hidden[source]],targetLocations:[...visible[target],...hidden[target]]}]:[];
  });
  const absentElements=elements.filter(e=>!present(e));
  return {
    visible,hidden,absentElements,controlConflicts,generationLinks,
    circulation:absentElements.length===0?"五行俱全（仍需查流通）":absentElements.length>=2?"存在五行缺项":"五行分布不均",
    warnings:[
      "五行出现与否、数量及通关候选均不等于实际力量；必须结合月令、透干、根气、位置、制化与格局。",
      "缺少某五行不代表命局必坏，也不代表应在名字、饰物或生活中机械补该五行。",
      "本层仅筛查五行生克桥接，不判断合化成功或格局成败。"
    ],
    ruleVersion:"bazi-element-circulation-audit-v1"
  };
}
