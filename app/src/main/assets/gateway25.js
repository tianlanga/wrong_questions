const Gateway=(()=>{
let serial=0,pending=null,active=null;
const config=()=>({url:val('url').trim(),model:val('model').trim(),autoV1:$('autoV127').checked,api:val('api27')||'chat',ua:val('ua27').trim(),proxy:val('proxy27')||'system',host:val('proxyHost27').trim(),port:val('proxyPort27').trim()});
const key=()=>val('key').trim();
const explicit=c=>['http','socks'].includes(c.proxy);
function issue(c){
 if(!c.url)return '请在「设置 → 自定义 AI 网关」填写 Base URL。';
 if(!/^(https:\/\/[^\s/?#@]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)(\/[^\s?#]*)?$/i.test(c.url))return '网关地址格式不正确：请填写 HTTPS Base URL。';
 if(/\/(models|responses|chat\/completions)\/*$/i.test(c.url))return '请只填写 Base URL，不要填 /models、/responses 或 /chat/completions。';
 if(c.ua&&!/^[\x20-\x7e]{1,512}$/.test(c.ua))return 'User-Agent 请使用不超过 512 个字符的可打印 ASCII 文本。';
 if(explicit(c)&&(!c.host||!/^[^\s/?#@]+$/.test(c.host)))return '请填写代理主机（IP 或域名，不含协议）。';
 if(explicit(c)&&(!/^\d+$/.test(c.port)||+c.port<1||+c.port>65535))return '请填写 1～65535 的代理端口。';
 return '';
}
const modelRoute=c=>JSON.stringify([c.url,c.autoV1,c.ua,c.proxy,c.host,c.port,key()]);
function fetchModels(){const c=config(),error=issue(c);if(error)return fail(error);const id=String(++serial);pending={id,route:modelRoute(c)};fail('正在从网关拉取模型列表…');Native.fetchModels27(JSON.stringify(c),key(),id);}
function modelsDone(raw){const [id,err,models]=JSON.parse(raw),c=config();if(!pending||id!==pending.id)return;const p=pending;pending=null;if(modelRoute(c)!==p.route)return;if(err)return fail(err);const picker=$('modelPick25');picker.replaceChildren(elem('option','选择模型…'));picker.options[0].value='';for(const name of models){const option=elem('option',name);option.value=name;picker.append(option)}picker.value=models.includes(c.model)?c.model:'';fail('已更新 '+models.length+' 个模型，请在下拉框选择。');}
function clearModels(){pending=null;const s=$('modelPick25');s.replaceChildren(elem('option','请先拉取模型'));s.options[0].value='';}
function chooseModel(){const name=val('modelPick25');if(!name)return;$('model').value=name;save();fail('已选择模型：'+name);}
function save(){Native.saveGateway27(JSON.stringify(config()));}
function netChanged(){$('proxyAddr27').hidden=!explicit(config());clearModels();save();}
function load(){if(typeof Native.gateway27!=='function')return;const c=JSON.parse(Native.gateway27());for(const [id,v] of [['url',c.url||''],['model',c.model||''],['api27',c.api||'chat'],['ua27',c.ua||''],['proxy27',c.proxy||'system'],['proxyHost27',c.host||''],['proxyPort27',c.port||'']])$(id).value=v;$('autoV127').checked=c.autoV1!==false;$('proxyAddr27').hidden=!explicit(config());}
function solve(){const c=config(),error=issue(c),text=val('text').trim();if(error)return fail(error);if(!c.model)return fail('尚未选择模型：请在设置里拉取并选择模型，或手动填写模型名。');if(!text)return fail('当前题干为空：请先识别题图或手动填写题干。');if(confirm('只发送题干文字，不发送照片。确认发送？')){const id=String(++serial);ai=id;active={id,text,answer:val('answer')};Native.solve27(JSON.stringify(c),key(),text,id);fail('正在用 '+c.model+' 解析题干…');}}
function take(id){if(!active||active.id!==id)return null;const r=active;active=null;return ai===id&&r.text===val('text').trim()?r:null;}
function answerDone(raw){const [id,text]=JSON.parse(raw),r=take(id);if(!r)return;if(typeof text!=='string'||!text.trim())return fail('模型没有返回可写入的答案。');if(val('answer')!==r.answer&&!confirm('等待期间已修改答案框，是否用 AI 返回内容替换？'))return fail('已保留你修改的答案。');$('answer').value=text;fail('AI 解析已填入「答案和解析」，请核对后保存。');}
function solveError(raw){const [id,message]=JSON.parse(raw);if(take(id))fail(message);}
return {load,save,netChanged,fetchModels,modelsDone,clearModels,chooseModel,solve,answerDone,solveError};})();
function modelsDone25(raw){Gateway.modelsDone(raw)}
function solveError25(raw){Gateway.solveError(raw)}
Gateway.load();
