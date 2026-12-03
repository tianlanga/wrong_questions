let questionPass=null,questionLines=null;
function suggestQuestions(l){
 questionLines={gen,lines:l};const mode=val('scanLayout35'),w=p.width,h=p.height;
 let split=0;
 if(mode!=='single'){
  const tmp=document.createElement('canvas');tmp.width=Math.min(w,640);tmp.height=Math.round(h*tmp.width/w);
  const g=ctx(tmp);g.drawImage(orig,0,0,tmp.width,tmp.height);const x=QuestionScan.divider(g.getImageData(0,0,tmp.width,tmp.height));
  if(x)split=Math.round(x*w/tmp.width);
  else if(mode==='double')split=Math.round(w/2);
  else split=QuestionScan.layout(l,w,h)[1]?.x||0;
 }
 if(!split){prepareQuestions(l,0,mode==='single');return;}
 const s={gen,split,full:l,parts:[],side:0};questionPass=s;
 $('buttons').replaceChildren();fail('正在分别识别左右栏题号…');scanSide(s);
}
function rescanLayout35(){if(questionLines?.gen===gen)suggestQuestions(questionLines.lines);}
let questionRun35=0;
function scanSide(s){
 const x=s.side?s.split:0,w=s.side?p.width-s.split:s.split;
 const tile=document.createElement('canvas');tile.width=w;tile.height=p.height;ctx(tile).drawImage(formulaSheet,x,0,w,p.height,0,0,w,p.height);
 s.req='qscan:'+gen+':side:'+ ++questionRun35;Native.recognize(data(tile),s.req);
}
function prepareQuestions(l,split,single=false){
 const columns=single?[QuestionScan.single(l,p.width,p.height)]:QuestionScan.layout(l,p.width,p.height,split),gaps=QuestionScan.gaps(columns,p.width,p.height);
 questionPass={gen,columns,gaps,index:0};if(gaps.length)renderQuestions(questionPass,false);nextQuestionPass();
}
function nextQuestionPass(){
 let s=questionPass;if(!s||s.gen!==gen)return;
 if(s.index>=s.gaps.length){renderQuestions(s,true);questionPass=null;return}
 let g=s.gaps[s.index],strip=g.strip;
 let w=strip?Math.min(g.right-g.x,Math.ceil(p.width*.065)):g.right-g.x,h=g.bottom-g.y;
 let c=document.createElement('canvas');g.scale=Math.min(strip?4:2,2400/Math.max(w,h));c.width=Math.max(1,Math.round(w*g.scale));c.height=Math.max(1,Math.round(h*g.scale));
 let gc=ctx(c);gc.drawImage(formulaSheet,g.x,g.y,w,h,0,0,c.width,c.height);
 if(strip){let im=gc.getImageData(0,0,c.width,c.height);QuestionScan.enhance(im);gc.putImageData(im,0,0)}
 s.req='qscan:'+gen+':gap:'+ ++questionRun35;Native.recognize(data(c),s.req);
}
function questionPassDone(id,l){
 const s=questionPass;if(!s||s.gen!==gen||id!==s.req)return;
 if(s.parts){
  const x=s.side?s.split:0,right=s.side?p.width:s.split;
  const rows=l.map(a=>[a[0],a[1]+x,a[2],a[3]+x,a[4]]);
  const backup=s.full.filter(a=>a[1]>=x-2&&a[3]<=right+3&&!rows.some(b=>Math.abs(b[2]-a[2])<p.height*.009&&Math.abs(b[1]-a[1])<p.width*.04));
  s.parts.push(...rows,...backup);
  if(!s.side){s.side=1;scanSide(s);}else prepareQuestions(s.parts,s.split);
  return;
 }
 const g=s.gaps[s.index];if(!g)return;const c=s.columns[g.k];QuestionScan.recover(c,g,l,g.scale);
 const missing=Array.from({length:g.to-g.from-1},(_,i)=>g.from+i+1).some(n=>!c.items.some(a=>a.n===n&&a.y>=g.y&&a.y<g.bottom));
 if(missing&&!g.strip)g.strip=true;else s.index++;nextQuestionPass();
}
function renderQuestions(s,done){
 $('buttons').replaceChildren();let n=0;
 for(const col of s.columns)col.items.forEach((a,i)=>{
   let top=Math.max(0,Math.floor(a.y-8)),bottom=Math.max(top,Math.floor(Math.min(col.items[i+1]?.y??p.height,col.headings.find(h=>h.y>a.y)?.y??p.height)-8));
   if(bottom<=top+12)return;const b=elem('button',(s.columns.length>1?(col.x?'右栏 ':'左栏 '):'')+(a.section?a.section+'·':'')+(a.main?'题 ':'小题 ')+a.n);
   b.onclick=()=>{select([col.x,top,col.right-col.x,bottom-top]);recognizeCrop()};$('buttons').append(b);n++;
 });
 if(!done){fail('发现题号不连续，正在本机放大复扫。');return}
 let missing=[];for(const g of s.gaps)for(let n=g.from+1;n<g.to;n++)if(!s.columns[g.k].items.some(a=>a.n===n&&a.y>=g.y&&a.y<g.bottom))missing.push(n);
 if(missing.length)fail('未确认题号 '+[...new Set(missing)].join('、')+'，可能漏题。可在原图手动框选。');
 else if(!n)fail('没有找到可靠的题号。请在原图手动框选。');
 else fail('找到 '+n+' 个选题建议。点题号后请核对题图边界。');
}
