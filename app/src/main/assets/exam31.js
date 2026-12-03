const Exam=(()=>{
let serial=0,active=null;
function mode(grading){$('examPanel').hidden=!grading;$('pickPanel32').hidden=grading;$('examAutoLabel32').hidden=!grading;$('examManualLabel33').hidden=!grading;$('examMode32').setAttribute('aria-pressed',String(grading));$('pickMode32').setAttribute('aria-pressed',String(!grading));}
function stop(){if(active){Native.cancelExam42(active.id);workEnd42("exam:"+active.id);active=null;}$("examRetry42").hidden=true;}
function reset(){stop();resetExamErase();$('examStart').disabled=false;$('examStatus').textContent='';$('examResult').value='';$('examRubric').value='';mode(false);}
function start(retry=false){
 if(active&&!retry)return fail("已发送给 AI，正在等待。需要重发请点「重送」。");
 if($('editor').hidden)return fail('请先导入一页作答后的试卷。');
 const connection=Gateway.connection();if(connection.error)return fail(connection.error);
 const rubric=val('examRubric').trim();if(rubric.length>6000)return fail('参考答案或评分标准请控制在 6000 字以内。');
 const auto=$('examAuto32').checked,manual=$('examManual33').checked;
 if(!confirm((active?'将中断本机等待并重新发送；旧请求可能仍在上游运行或计费。':'')+'将向已配置的 AI 网关发送整页试卷（含学生作答）。'+(manual?'会先应用「核对题图」中的手工擦除，再去红笔、白底。':'忽略手工擦除，仅去红笔、白底。')+(rubric?'同时发送评分参考。':'')+'。如有不想上传的信息，请先遮挡再导入。'+(auto?'错误、未作答和部分正确的完整纯文字题及答案将自动入库。':'本次不自动入库。')+'确认发送？'))return;
 let image,copy=document.createElement('canvas');
 try{copy.width=orig.width;copy.height=orig.height;const g=ctx(copy);g.drawImage(examEraseSource(manual),0,0);const im=g.getImageData(0,0,copy.width,copy.height);Ink.red(im,false,85);Tune.paper(im);g.putImageData(im,0,0);image=copy.toDataURL('image/jpeg',.92);if(!image.startsWith('data:image/jpeg;base64,')||image.length>7500000)throw Error();}catch(e){return fail('无法处理试卷图片或图片过大，请缩小照片后重新导入。');}finally{copy.width=copy.height=1;}
 const id=String(++serial),meta={};for(const field of ['person','grade','subject','topic','workbook'])meta[field]=val(field);meta.note=val('pageNote');
 stop();active={id,gen,auto,meta};$('examRetry42').hidden=false;workBegin42('exam:'+id,'AI 批改');$('examStatus').textContent='正在批改，等待 AI 返回…';$('examResult').value='';Native.gradeExam31(JSON.stringify(connection.options),connection.key,rubric,image,id);fail('已发送处理后的当前页，请等待批改结果。');
}
const statuses={correct:'正确',wrong:'错误',partial:'部分正确',blank:'未作答',review:'待核对'};
const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
function parse(result){try{const raw=result.trim().replace(/^```(?:json)?\s*\n/i,'').replace(/\n```\s*$/,'');const o=JSON.parse(raw);if(!Array.isArray(o.questions)||o.questions.length<1||o.questions.length>100)return null;let seen=new Set();return o.questions.map(q=>{if(!q||typeof q!=='object')throw Error();const id=str(q.id,40);if(!id||seen.has(id))throw Error();seen.add(id);return {id,status:Object.prototype.hasOwnProperty.call(statuses,q.status)?q.status:'review',format:q.format,complete:q.complete===true,stem:plainAiMath41(str(q.stem,4000)),answer:plainAiMath41(str(q.answer,4000)),explanation:plainAiMath41(str(q.explanation,4000))};});}catch(e){return null;}}
function render(questions){return '一、全部题目判定\n'+questions.map(q=>q.id+'：'+statuses[q.status]).join('\n')+'\n\n二、逐题说明\n'+questions.map(q=>q.id+'：'+(q.explanation||'待补充说明')+(q.answer?'\n参考答案：'+q.answer:'')).join('\n\n');}
function importWrong(questions,meta){
 const key=(j)=>JSON.stringify([j.person||'',j.grade||'',j.workbook||'',j.note||'',(j.text||'').trim().replace(/\s+/g,' ')]);
 const seen=new Set(Object.values(JSON.parse(Native.list())).map(key));let saved=0,skipped=0,failed=0;const reasons={};const skip=(why)=>{skipped++;reasons[why]=(reasons[why]||0)+1;};
 for(const q of questions){if(!['wrong','blank','partial'].includes(q.status)){skip(statuses[q.status]||'待核对');continue;}if(q.format!=='text'){skip('非纯文字题或题型不明');continue;}if(!q.complete||!q.stem||!q.answer){skip('题干或参考答案不完整');continue;}
  const j={...meta,slots:1,kind:'text',qw:100,aw:100,hasPic:false,text:q.stem,answer:q.answer+(q.explanation?'\n\n解析：'+q.explanation:''),date:Date.now()};
  const k=key(j);if(seen.has(k)){skip("重复题");continue;}if(Native.save(JSON.stringify(j),'','')){seen.add(k);saved++;}else failed++;
 }
 if(saved)refresh();return '自动入库 '+saved+' 题，跳过 '+skipped+' 题'+(failed?'，保存失败 '+failed+' 题':'')+(skipped?'（'+Object.entries(reasons).map(([k,v])=>k+' '+v+' 题').join('、')+'）':'')+'。';
}
function done(raw){const [id,error,result]=JSON.parse(raw);if(!active||active.id!==id||active.gen!==gen)return;const job=active;active=null;workEnd42('exam:'+id);$('examRetry42').hidden=!!error?false:true;
 if(error){$('examStatus').textContent=error;return fail(error);}
 const questions=parse(result);$('examResult').value=questions?render(questions):plainAiMath41(result);
 let message='批改完成，请对照原卷复核。';
 if(job.auto&&$('examAuto32').checked){try{message+=' '+(questions?importWrong(questions,job.meta):'AI 未返回可校验的逐题数据，本次未自动入库。');}catch(e){message+=' 自动入库未能完成，请检查档案。';}}
 $('examStatus').textContent=message;fail(message);
}
return {mode,start,done,reset,parse,render,importWrong};})();
function examDone31(raw){Exam.done(raw)}
if(typeof Native.examAuto32==='function')$('examAuto32').checked=Native.examAuto32();
if(typeof Native.examManual33==='function')$('examManual33').checked=Native.examManual33();
