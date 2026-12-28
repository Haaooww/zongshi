export interface ZongshiAiRequest {
  question:string;
  calculationContext:Readonly<Record<string,unknown>>;
  consentToSendPersonalData:boolean;
}
export interface ZongshiAiConfig {
  endpoint:string;
  accessToken?:string;
  timeoutMs?:number;
}
export interface ZongshiAiResponse {
  answer:string;
  model:string;
  sourceRefs:string[];
  limitations:string[];
}
export type AiTransport=(url:string,init:{method:"POST";headers:Record<string,string>;body:string;signal?:AbortSignal})=>Promise<{ok:boolean;status:number;json:()=>Promise<unknown>}>;
function validHttpsEndpoint(endpoint:string):boolean {
 try { const url=new URL(endpoint); return url.protocol==="https:" || url.hostname==="localhost" || url.hostname==="127.0.0.1"; }
 catch { return false; }
}
export function buildZongshiAiPayload(input:ZongshiAiRequest):string {
 if(!input.question.trim()) throw new Error("问题不能为空");
 if(!input.consentToSendPersonalData) throw new Error("发送分析资料前必须取得用户明确授权");
 return JSON.stringify({
  question:input.question.trim(),
  calculationContext:input.calculationContext,
  policy:{
   doNotAlterCalculations:true,
   distinguishEngineFactsFromTraditionalInterpretation:true,
   citeProvidedSourceRefs:true,
   doNotInventClassicalQuotesOrPredictions:true
  }
 });
}
export function parseZongshiAiResponse(value:unknown):ZongshiAiResponse {
 if(!value||typeof value!=="object") throw new Error("AI 服务响应格式无效");
 const data=value as Record<string,unknown>;
 if(typeof data.answer!=="string"||!data.answer.trim()) throw new Error("AI 服务未返回有效分析内容");
 if(typeof data.model!=="string"||!data.model.trim()) throw new Error("AI 服务未提供模型标识");
 const sourceRefs=Array.isArray(data.sourceRefs)?data.sourceRefs.filter((x):x is string=>typeof x==="string"):[];
 const limitations=Array.isArray(data.limitations)?data.limitations.filter((x):x is string=>typeof x==="string"):[];
 return {answer:data.answer,model:data.model,sourceRefs,limitations};
}
/** Calls a user-configured HTTPS gateway; no provider secret is embedded in the APK. */
export async function requestZongshiAi(
 config:ZongshiAiConfig,
 input:ZongshiAiRequest,
 transport:AiTransport,
 signal?:AbortSignal
):Promise<ZongshiAiResponse> {
 if(!validHttpsEndpoint(config.endpoint)) throw new Error("AI 网关必须使用 HTTPS（本地开发地址除外）");
 const timeout=config.timeoutMs??30000;
 if(!Number.isInteger(timeout)||timeout<1000||timeout>120000) throw new Error("AI 请求超时必须在 1 至 120 秒之间");
 const headers:Record<string,string>={"Content-Type":"application/json","Accept":"application/json"};
 if(config.accessToken) headers.Authorization="Bearer "+config.accessToken;
 const controller=new AbortController();
 const abortFromCaller=()=>controller.abort();
 if(signal?.aborted) controller.abort();
 else signal?.addEventListener("abort",abortFromCaller,{once:true});
 const timer=setTimeout(()=>controller.abort(),timeout);
 try {
  const response=await transport(config.endpoint,{
   method:"POST",headers,body:buildZongshiAiPayload(input),signal:controller.signal
  });
  if(!response.ok) throw new Error("AI 网关请求失败，HTTP "+response.status);
  return parseZongshiAiResponse(await response.json());
 } catch(error) {
  if(controller.signal.aborted) throw new Error("AI 请求超时或已取消");
  throw error;
 } finally {
  clearTimeout(timer);
  signal?.removeEventListener("abort",abortFromCaller);
 }
}
