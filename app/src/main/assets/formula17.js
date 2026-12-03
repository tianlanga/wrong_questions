let f17id='',f21rev=-1,f37zoom=1,f37x=0,f37y=0,f37mode='view',f37drag=null,f37seq=0,f38rect=null,f38history=[];
const source20=document.createElement('canvas'),fc17=$('fc17'),f37pts=new Map();
const f37viewport=()=>$('formulaViewport37');
function formulaMove37(x,y){const v=f37viewport(),s=$('formulaStage37');function bound(n,windowSize,size){const margin=Math.min(36,windowSize/2,size/2);return Math.max(margin-size,Math.min(windowSize-margin,n));}f37x=bound(x,v.clientWidth,s.offsetWidth);f37y=bound(y,v.clientHeight,s.offsetHeight);s.style.transform=`translate(${f37x}px, ${f37y}px)`;}
function formulaScale37(n){f37zoom=Math.max(1,Math.min(typeof maxZoom==='number'?maxZoom:10,n));$('formulaStage37').style.width=100*f37zoom+'%';$('formulaZoom37').textContent=Math.round(100*f37zoom)+'%';}
function formulaZoom37(n,before,after=before){const v=f37viewport(),z=f37zoom;before=before||{x:v.clientWidth/2,y:v.clientHeight/2};after=after||before;formulaScale37(n);const r=f37zoom/z;formulaMove37(after.x-(before.x-f37x)*r,after.y-(before.y-f37y)*r);formulaPaint37(f38rect);}
function formulaPaint37(r){
 const g=ctx(fc17);g.drawImage(source20,0,0);if(!r)return;
 const [x,y,w,h]=r,B=fc17.getBoundingClientRect(),u=fc17.width/Math.max(1,B.width);
 g.strokeStyle='#ee7500';g.lineWidth=Math.max(1,2*u);g.strokeRect(...r);
 if(f37mode==='pick'){g.fillStyle='#ee7500';const n=Math.max(2,7*u);for(const [px,py] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h],[x+w/2,y],[x+w/2,y+h],[x,y+h/2],[x+w,y+h/2]])g.fillRect(px-n/2,py-n/2,n,n);}
}
function formulaControls38(){$('formulaUndo38').disabled=!f38history.length;$('formulaRun38').disabled=!f38rect;}
function formulaClearResult38(){f17id='';$('result17').hidden=true;}
function formulaUndo38(){if(!f38history.length)return;f37drag=null;f38rect=f38history.pop();formulaClearResult38();formulaControls38();formulaPaint37(f38rect);}
function formulaRecognize38(){if(f38rect)f37submit(f38rect);}
function formulaMode37(m){f37mode=m;f37drag=null;f37pts.clear();$('formulaView37').setAttribute('aria-pressed',String(m==='view'));$('formulaPick37').setAttribute('aria-pressed',String(m==='pick'));$('formulaHint37').textContent=m==='view'?'单指拖动、双指缩放，也可用＋／−。看清后切到「框选算式」。':'拖出选框后，可拖四边或四角微调，再点「识别框内算式」。';if(source20.width&&f21rev>=0)formulaPaint37(f38rect);}
function formulaHome37(){formulaScale37(1);formulaMove37(0,0);if(f21rev>=0)formulaPaint37(f38rect);}
function show17(){source20.width=c.width;source20.height=c.height;ctx(source20).drawImage(formulaCrop,0,0);f21rev=rev;fc17.width=c.width;fc17.height=c.height;$('math17').hidden=false;f38rect=null;f38history=[];formulaClearResult38();formulaControls38();formulaHome37();formulaMode37('view');$('math17').scrollIntoView?.({block:'start'});fail('公式图保留擦除和去红笔，不使用白底。修改题图后请重新打开。');}
function close17(){f17id='';f21rev=-1;f37drag=null;f37pts.clear();$('math17').hidden=true;}
function f37frame(){const [a,b=a]=f37pts.values(),v=f37viewport().getBoundingClientRect();return {x:(a.x+b.x)/2-v.left,y:(a.y+b.y)/2-v.top,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};}
function formulaEdges38(e){
 if(!f38rect)return [0,0];
 const [x,y,w,h]=f38rect,b=fc17.getBoundingClientRect(),sx=b.width/fc17.width,sy=b.height/fc17.height;
 const px=e.clientX-b.left,py=e.clientY-b.top,l=x*sx,r=(x+w)*sx,t=y*sy,d=(y+h)*sy,hit=16;
 if(px<l-hit||px>r+hit||py<t-hit||py>d+hit)return [0,0];
 const edge=(p,a,b)=>Math.min(Math.abs(p-a),Math.abs(p-b))<=hit?(Math.abs(p-a)<=Math.abs(p-b)?-1:1):0;
 return [edge(px,l,r),edge(py,t,d)];
}
function f37box(e){
 const [a,b]=f37drag.point,[x,y]=pos(e,fc17),[ex,ey]=f37drag.edges;
 if(!ex&&!ey)return [Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b)];
 let [l,t,w,h]=f37drag.base,r=l+w,d=t+h;
 if(ex<0)l=Math.max(0,Math.min(r-8,l+x-a));if(ex>0)r=Math.min(fc17.width,Math.max(l+8,r+x-a));
 if(ey<0)t=Math.max(0,Math.min(d-8,t+y-b));if(ey>0)d=Math.min(fc17.height,Math.max(t+8,d+y-b));
 return [l,t,r-l,d-t];
}
function f37submit(r){if(r[2]<8||r[3]<8)return;if(f21rev!==rev){f17id='';return fail('题图已变化，请重新打开本地公式识别，避免识别旧图');}const s=document.createElement('canvas');s.width=r[2];s.height=r[3];ctx(s).drawImage(source20,...r,0,0,s.width,s.height);const img=s.toDataURL('image/png');$('sample17').src=img;$('result17').hidden=false;$('cand17').value='';$('raw18').textContent='';warn18();f17id=rev+':'+ ++f37seq;fail('正在本机识别算式结构…');Native.formula17(img.split(',')[1],f17id);}
const f37v=f37viewport();
f37v.onpointerdown=e=>{if(e.button!==0)return;if(f37mode==='view'){if(f37pts.size>=2)return;f37pts.set(e.pointerId,{x:e.clientX,y:e.clientY});}else{if(f37drag||e.target!==fc17)return;f37drag={id:e.pointerId,point:pos(e,fc17),edges:formulaEdges38(e),base:f38rect};}f37v.setPointerCapture(e.pointerId);};
f37v.onpointermove=e=>{if(f37mode==='view'&&f37pts.has(e.pointerId)){const b=f37frame();f37pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=f37frame();formulaZoom37(f37zoom*a.d/b.d,b,a);}else if(f37drag?.id===e.pointerId)formulaPaint37(f37box(e));};
function f37end(e,submit){f37pts.delete(e.pointerId);if(f37drag?.id!==e.pointerId)return;const r=submit?f37box(e):null;f37drag=null;if(r&&r[2]>=8&&r[3]>=8&&(!f38rect||r.some((n,i)=>n!==f38rect[i]))){f38history.push(f38rect);if(f38history.length>30)f38history.shift();f38rect=r;formulaClearResult38();formulaControls38();}formulaPaint37(f38rect);}
f37v.onpointerup=e=>f37end(e,true);f37v.onpointercancel=f37v.onlostpointercapture=e=>f37end(e,false);
function warn18(){let e=$('cand17'),w=$('warn18');if($('write20'))$('write20').disabled=!e.value.trim()||/[□\\{}]/.test(e.value);w.replaceChildren();let raw=$('raw18').textContent||'',cleaned=ReadableFormula.operatorMark(cleanFormula(raw));if(cleaned){let fixed=ReadableFormula.convert(cleaned);if(fixed.plain&&e.value!==fixed.value){let b=elem('button','原图运算符没有上下标：去掉模型多余标记');b.onclick=()=>{e.value=fixed.value;warn18()};w.append(b)}}for(let [from,to] of [['∓','+'],['τ','5']]){if(!e.value.includes(from))continue;let b=elem('button','若原图是 '+to+'：将首个 '+from+' 改成 '+to);b.onclick=()=>{e.value=e.value.replace(from,to);warn18()};w.append(b)}}function cleanFormula(raw){return raw.trim().replace(/^\(\s*[0-9]+\s*\)(?=\s*(?:\\frac\b|\(|[0-9]|\\(?:left|bigl?)\b))/u,'').replace(/[;；.,，。]+\s*$/,'').trim()}function done17(raw){let [id,t]=JSON.parse(raw);if(id!==f17id||+id.split(':')[0]!==rev)return;$('raw18').textContent=t;let z;try{z=ReadableFormula.convert(cleanFormula(t))}catch(err){z={value:'□',plain:false}}$('cand17').value=String(z.value||'').trim()||'□';$('quality20').textContent=z.plain?'候选仍可能识错数字或正负号，请对照原图。':'已显示能转换的部分；□表示未支持或缺失的位置。请对照原图修改，修正前禁止写入。';if(ReadableFormula.operatorMark(t))$('quality20').textContent+=' 模型在运算符上生成了额外标记，请核对后再决定是否去除。';warn18();fail(z.plain?'请对照原图核对符号，再点写入；只有题号时会保留题号并追加算式。':'原始结果已保留，核对框已显示部分转换结果；请修改□，未改动题干。')}function insert17(){if(!f17id||+f17id.split(':')[0]!==rev||!val('cand17').trim())return fail('没有当前题可用的公式候选');let value=val('cand17').trim();if(/[\\{}]/.test(value)){let converted=ReadableFormula.convert(value);$('cand17').value=converted.value;value=converted.value;if(!converted.plain){warn18();return fail('仍有不支持的结构，请修改□后再写入')}}if(value.includes('□'))return fail('请先把□补成原图中的符号再写入');let e=$('text'),[a,b]=ReadableFormula.target(e.value,e.selectionStart,e.selectionEnd);e.setRangeText(value,a,b,'end');e.focus();fail('已写入题干，请核对后保存。')}const f17select=select;select=function(r){close17();f17select(r)};
