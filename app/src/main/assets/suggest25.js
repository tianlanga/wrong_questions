let questionPass=null;
function suggestQuestions(l){
 const columns=QuestionScan.layout(l,p.width,p.height),gaps=QuestionScan.gaps(columns,p.width,p.height);
 questionPass={gen,columns,gaps,index:0};renderQuestions(questionPass,false);nextQuestionPass();
}
function nextQuestionPass(){
 let s=questionPass;if(!s||s.gen!==gen)return;
 if(s.index>=s.gaps.length){renderQuestions(s,true);questionPass=null;return}
 let g=s.gaps[s.index],strip=g.strip;
 let w=strip?Math.min(g.right-g.x,Math.ceil(p.width*.065)):g.right-g.x,h=g.bottom-g.y;
 let c=document.createElement('canvas');g.scale=Math.min(strip?4:2,2400/Math.max(w,h));c.width=Math.max(1,Math.round(w*g.scale));c.height=Math.max(1,Math.round(h*g.scale));
 let gc=ctx(c);gc.drawImage(formulaSheet,g.x,g.y,w,h,0,0,c.width,c.height);
 if(strip){let im=gc.getImageData(0,0,c.width,c.height);QuestionScan.enhance(im);gc.putImageData(im,0,0)}
 Native.recognize(data(c),'qscan:'+gen+':'+s.index+':'+Number(!!strip));
}
function questionPassDone(id,l){let s=questionPass;if(!s||s.gen!==gen)return;let g=s.gaps[s.index];if(!g||id!=='qscan:'+gen+':'+s.index+':'+Number(!!g.strip))return;let c=s.columns[g.k];QuestionScan.recover(c,g,l,g.scale);let missing=Array.from({length:g.to-g.from-1},(_,i)=>g.from+i+1).some(n=>!c.items.some(a=>a.n===n&&a.y>=g.y&&a.y<g.bottom));if(missing&&!g.strip)g.strip=true;else s.index++;nextQuestionPass()}
function renderQuestions(s,done){
 $('buttons').replaceChildren();let n=0;
 for(const col of s.columns)col.items.forEach((a,i)=>{
   let top=Math.max(0,Math.floor(a.y-8)),bottom=col.items[i+1]?Math.floor(col.items[i+1].y-8):p.height;
   if(bottom<=top+12)return;const b=elem('button',(s.columns.length>1?(col.x?'右栏 ':'左栏 '):'')+(a.main?'题 ':'小题 ')+a.n);
   b.onclick=()=>{select([col.x,top,col.right-col.x,bottom-top]);recognizeCrop()};$('buttons').append(b);n++;
 });
 if(!done){fail('发现题号不连续，正在本机放大复扫。');return}
 let missing=[];for(const g of s.gaps)for(let n=g.from+1;n<g.to;n++)if(!s.columns[g.k].items.some(a=>a.n===n&&a.y>=g.y&&a.y<g.bottom))missing.push(n);
 if(missing.length)fail('未确认题号 '+[...new Set(missing)].join('、')+'，可能漏题。可在原图手动框选。');
 else if(!n)fail('没有找到可靠的题号。请在原图手动框选。');
 else fail('找到 '+n+' 个选题建议。点题号后请核对题图边界。');
}
