const Gateway=(()=>{
let request=0,pending=null;
const config=()=>({url:val('url').trim(),key:val('key').trim(),model:val('model').trim()});
function issue(c,needsKey=true){if(!c.url)return '请在「设置 → 自定义 AI 网关」填写 Base URL。';if(!/^(https:\/\/[^\s/?#@]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)(\/[^\s?#]*)?$/i.test(c.url))return '网关地址格式不正确：请填写 HTTPS Base URL（通常以 /v1 结尾）。';if(/\/(models|chat\/completions)\/?$/i.test(c.url))return '请填写网关 Base URL，不要包含 /models 或 /chat/completions。';if(needsKey&&!c.key)return '请在「设置 → 自定义 AI 网关」填写 Key。';return '';}
function fetchModels(){let c=config(),error=issue(c,false);if(error)return fail(error);const id=String(++request);pending={id,url:c.url,key:c.key};fail('正在从网关拉取模型列表…');Native.fetchModels25(c.url,c.key,id);}
function modelsDone(raw){const [id,err,models]=JSON.parse(raw),c=config();if(!pending||id!==pending.id)return;const p=pending;pending=null;if(c.url!==p.url||c.key!==p.key)return;if(err)return fail(err);const picker=$('modelPick25');picker.replaceChildren(elem('option','选择模型…'));picker.options[0].value='';for(const name of models){const option=elem('option',name);option.value=name;picker.append(option)}picker.value=models.includes(c.model)?c.model:'';fail('已更新 '+models.length+' 个模型，请在下拉框选择。');}
function clearModels(){pending=null;const s=$('modelPick25');s.replaceChildren(elem('option','请先拉取模型'));s.options[0].value='';}
function chooseModel(){const name=val('modelPick25');if(!name)return;$('model').value=name;save();fail('已选择模型：'+name);}
function save(){Native.saveGateway25(val('url').trim(),val('model').trim());}
function load(){if(typeof Native.gateway25!=='function')return;let c=JSON.parse(Native.gateway25());$('url').value=c.url;$('model').value=c.model;}
function solve(){const c=config(),error=issue(c),text=val('text').trim();if(error)return fail(error);if(!c.model)return fail('尚未选择模型：请在设置里拉取并选择模型，或手动填写模型名。');if(!text)return fail('当前题干为空：请先识别题图或手动填写题干。');if(confirm('只发送下方题干文字，不发送照片。确认发送？')){ai=JSON.stringify([rev,val('text'),Date.now()]);Native.solve(c.url,c.model,c.key,text,ai);fail('正在用 '+c.model+' 解析题干…');}}
return {load,save,fetchModels,modelsDone,clearModels,chooseModel,solve,issue};})();
function modelsDone25(raw){Gateway.modelsDone(raw)}
function solveError25(raw){const [req,message]=JSON.parse(raw);if(req===ai&&+JSON.parse(req)[0]===rev&&JSON.parse(req)[1]===val('text'))fail(message)}
Gateway.load();
