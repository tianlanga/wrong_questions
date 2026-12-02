const Exam=(()=>{
let serial=0,active=null;
function reset(){active=null;$('examStart').disabled=false;$('examStatus').textContent='';$('examResult').value='';$('examRubric').value='';$('examPanel').hidden=true;}
function open(){if(!orig.width||!orig.height||$('editor').hidden)return fail('请先导入一页作答后的试卷。');$('examPanel').hidden=false;$('examPanel').scrollIntoView({block:'nearest'});}
function start(){
 if(active)return;
 if($('editor').hidden)return fail('请先导入一页作答后的试卷。');
 const connection=Gateway.connection();if(connection.error)return fail(connection.error);
 const rubric=val('examRubric').trim();if(rubric.length>6000)return fail('参考答案或评分标准请控制在 6000 字以内。');
 if(!confirm('将向已配置的 AI 网关发送当前整页试卷照片（含学生作答）'+(rubric?'及你填写的参考答案或评分标准':'')+'。如含姓名、学号等不想上传的信息，请先取消并遮挡后重新导入。确认发送？'))return;
 let image;try{image=orig.toDataURL('image/jpeg',.92);if(!image.startsWith('data:image/jpeg;base64,')||image.length>7500000)throw Error();}catch(e){return fail('无法生成试卷图片或图片过大，请缩小照片后重新导入。');}
 const id=String(++serial);active={id,gen};$('examStart').disabled=true;$('examStatus').textContent='正在批改，等待 AI 返回…';$('examResult').value='';Native.gradeExam31(JSON.stringify(connection.options),connection.key,rubric,image,id);fail('已发送当前页，请等待批改结果。');
}
function done(raw){const [id,error,result]=JSON.parse(raw);if(!active||active.id!==id||active.gen!==gen)return;active=null;$('examStart').disabled=false;$('examStatus').textContent=error||'批改完成，请对照原卷复核。';if(!error)$('examResult').value=result;fail(error||'已返回逐题批改建议。');}
return {open,start,done,reset};})();
function examDone31(raw){Exam.done(raw)}
