const Gateway=(()=>{
let serial=0,pending=null,active=null,modelMetadata=new Map();
const config=()=>({url:val('url').trim(),model:val('model').trim(),autoV1:$('autoV127').checked,api:val('api27')||'chat',waitMinutes:Number(val('wait29'))||5,ua:val('ua27').trim(),proxy:val('proxy27')||'system',host:val('proxyHost27').trim(),port:val('proxyPort27').trim()});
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
function metadataParts(m){
 const parts=[];
 if(m.ratio!=null&&String(m.ratio).trim())parts.push(['基准倍率 '+m.ratio+'×','']);
 if(m.rateDiscount!=null&&String(m.rateDiscount).trim()){
  parts.push(['限时倍率 '+m.rateDiscount+'×','modelDiscount40']);
  if(m.rateDiscountTag)parts.push([m.rateDiscountTag,'']);
 }
 if(m.types?.length)parts.push([m.types.join(' / '),'']);
 return parts;
}
function metadataLabel(m){return metadataParts(m).map(p=>p[0]).join(' · ');}
function appendMetadata40(node,parts,separator=false){
 parts.forEach(([text,cls],i)=>{if(separator||i)node.append(elem('span',' · '));const span=elem('span',text);if(cls)span.className=cls;node.append(span);});
}
function filterModels(){
 const picker=$('modelPick25'),search=val('modelSearch34').trim().toLowerCase().split(/\s+/).filter(Boolean),current=val('model').trim();
 const matches=[...modelMetadata.values()].filter(m=>search.every(q=>(m.id+' '+metadataLabel(m)).toLowerCase().includes(q)));
 picker.replaceChildren();$('modelCount39').textContent=!modelMetadata.size?'请先拉取模型':!matches.length?'没有匹配的模型':`显示 ${matches.length} / ${modelMetadata.size} 个模型`;
 for(const m of matches){const b=elem('button','');b.append(elem('span',m.id));appendMetadata40(b,metadataParts(m),true);b.type='button';b.setAttribute('aria-pressed',String(m.id===current));b.onclick=()=>chooseModel(m.id);picker.append(b)}
 const info=$('modelInfo32'),model=modelMetadata.get(current);const parts=model?metadataParts(model):[];info.replaceChildren();appendMetadata40(info,parts);info.hidden=!parts.length;
}
function openModels(){const dialog=$('modelDialog39');$('modelSearch34').value='';filterModels();if(!dialog.open)dialog.showModal();}
function closeModels(){const dialog=$('modelDialog39');if(dialog.open)dialog.close();}
function modelChanged(){filterModels();save();}
function modelsDone(raw){const [id,err,models]=JSON.parse(raw),c=config();if(!pending||id!==pending.id)return;const p=pending;pending=null;if(modelRoute(c)!==p.route)return;if(err)return fail(err);modelMetadata.clear();for(const item of models){const m=typeof item==='string'?{id:item}:item;modelMetadata.set(m.id,m)}filterModels();const count=[...modelMetadata.values()].filter(m=>metadataLabel(m)).length;fail('已更新 '+models.length+' 个模型'+(count?'，其中 '+count+' 个带倍率或能力。':'；本次接口未返回可显示的倍率或能力。'));}
function clearModels(){pending=null;modelMetadata.clear();$('modelSearch34').value='';filterModels();}
function chooseModel(name){if(!modelMetadata.has(name))return;$('model').value=name;modelChanged();closeModels();fail('已选择模型：'+name);}
function save(){Native.saveGateway27(JSON.stringify(config()));}
function netChanged(){$('proxyAddr27').hidden=!explicit(config());clearModels();save();}
function load(){if(typeof Native.gateway27!=='function')return;const c=JSON.parse(Native.gateway27());for(const [id,v] of [['url',c.url||''],['model',c.model||''],['api27',c.api||'chat'],['wait29',String(c.waitMinutes||5)],['ua27',c.ua||''],['proxy27',c.proxy||'system'],['proxyHost27',c.host||''],['proxyPort27',c.port||'']])$(id).value=v;$('autoV127').checked=c.autoV1!==false;$('proxyAddr27').hidden=!explicit(config());}
function solve(){
 if(active&&ai===active.id)return fail('当前题目仍在等待 AI 答案，无需重复发送。');
 const opts=config(),error=issue(opts),mode=val('aiInput28')||'text';
 const sendImage=mode==='image'||mode==='both',text=mode==='image'?'':val('text').trim();
 if(error)return fail(error);
 if(!opts.model)return fail('尚未选择模型：请在设置里拉取并选择模型，或手动填写模型名。');
 if(mode!=='image'&&!text)return fail('当前题干为空：请先识别或填写题干，也可选择「仅当前题图」。');
 if(sendImage&&(!rect||blank||!c.width||!c.height||(rect[2]>=p.width&&rect[3]>=p.height)))return fail('请先框选一道题，不能发送整页照片。');
 const what=sendImage?(text?'当前题图和题干文字':'当前题图（不附带题干文字）'):'题干文字（不发送照片）';
 if(!confirm('将向所配置的 AI 网关发送'+what+'。'+(sendImage?'只发送当前裁选并编辑后的题图，不发送整页原图。请确认不含不想上传的信息。':'')+'确认发送？'))return;
 let image='';
 if(sendImage){try{image=c.toDataURL('image/jpeg',.9);if(!image.startsWith('data:image/jpeg;base64,')||image.length>7500000)throw Error();}catch(e){return fail('无法生成题图或题图过大，请缩小选区后重试。');}}
 const id=String(++serial);ai=id;active={id,answer:val('answer')};syncWait();
 Native.solve28(JSON.stringify(opts),key(),text,image,id);fail('正在用 '+opts.model+' 解析，网络正常时请耐心等待。');
}
function syncWait(){ $('solve29').textContent=active&&ai===active.id?'等待 AI 答案…':'用AI解析'; }
function take(id){if(!active||active.id!==id)return null;const r=active;active=null;syncWait();if(ai!==id){fail('AI 已返回，但当前题目已切换或重置，未写入答案。');return null}return r;}
function answerDone(raw){
 const [id,text]=JSON.parse(raw),r=take(id);if(!r)return;
 if(typeof text!=='string'||!text.trim())return fail('模型没有返回可写入的答案。');
 const field=$('answer');if(field.value!==r.answer&&!confirm('等待期间已修改答案框，是否用 AI 返回内容替换？'))return fail('已保留你修改的答案。');
 field.value=plainAiMath41(text);if(typeof field.scrollIntoView==='function')field.scrollIntoView({block:'nearest'});
 fail('AI 解析已填入「答案和解析」，请核对后保存。');
}
function solveError(raw){const [id,message]=JSON.parse(raw);if(take(id))fail(message);}
function connection(){const options=config();return {options,key:key(),error:issue(options)||(!options.model?'请在「设置 → 自定义 AI 网关」选择支持图片的模型。':'')}}
return {connection,modelChanged,filterModels,openModels,closeModels,load,save,netChanged,syncWait,fetchModels,modelsDone,clearModels,chooseModel,solve,answerDone,solveError};})();
function modelsDone25(raw){Gateway.modelsDone(raw)}
function solveError25(raw){Gateway.solveError(raw)}
Gateway.load();
