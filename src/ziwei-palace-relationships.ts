export type ZiweiPalaceName="命宫"|"兄弟"|"夫妻"|"子女"|"财帛"|"疾厄"|"迁移"|"交友"|"官禄"|"田宅"|"福德"|"父母";
export interface ZiweiPalacePosition { name:ZiweiPalaceName; branch:string; index:number; }
export interface ZiweiPalaceRelationship { palace:ZiweiPalaceName; opposite:ZiweiPalaceName; trineA:ZiweiPalaceName; trineB:ZiweiPalaceName; group:"命财官迁"|"兄友父疾"|"夫官迁福"|"子田兄仆"; }
const OPPOSITE:Readonly<Record<ZiweiPalaceName,ZiweiPalaceName>>={命宫:"迁移",兄弟:"交友",夫妻:"官禄",子女:"田宅",财帛:"福德",疾厄:"父母",迁移:"命宫",交友:"兄弟",官禄:"夫妻",田宅:"子女",福德:"财帛",父母:"疾厄"};
const TRIAD:Readonly<Record<ZiweiPalaceName,[ZiweiPalaceName,ZiweiPalaceName]>>={命宫:["财帛","官禄"],兄弟:["疾厄","田宅"],夫妻:["迁移","福德"],子女:["父母","交友"],财帛:["命宫","官禄"],疾厄:["兄弟","父母"],迁移:["夫妻","福德"],交友:["子女","兄弟"],官禄:["命宫","财帛"],田宅:["兄弟","子女"],福德:["夫妻","迁移"],父母:["疾厄","子女"]};
const GROUP:Readonly<Record<ZiweiPalaceName,ZiweiPalaceRelationship["group"]>>={命宫:"命财官迁",财帛:"命财官迁",官禄:"命财官迁",迁移:"命财官迁",兄弟:"兄友父疾",交友:"兄友父疾",父母:"兄友父疾",疾厄:"兄友父疾",夫妻:"夫官迁福",福德:"夫官迁福",子女:"子田兄仆",田宅:"子田兄仆"};
/** Resolves standard opposite and 三方关系 from already calculated twelve-palace positions. */
export function buildZiweiPalaceRelationships(positions:readonly ZiweiPalacePosition[]):ZiweiPalaceRelationship[]{
 if(positions.length!==12)throw new Error("紫微十二宫资料必须完整");
 const names=new Set(positions.map(x=>x.name));if(names.size!==12)throw new Error("紫微十二宫名称不可重复");
 for(const p of positions)if(!Number.isInteger(p.index)||p.index<0||p.index>11||!p.branch)throw new Error("宫位序号或地支无效");
 return positions.map(p=>({palace:p.name,opposite:OPPOSITE[p.name],trineA:TRIAD[p.name][0],trineB:TRIAD[p.name][1],group:GROUP[p.name]}));
}
export const ZIWEI_PALACE_RELATION_RULE_VERSION="ziwei-opposite-trine-relations-v1";
