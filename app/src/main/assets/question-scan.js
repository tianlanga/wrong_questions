// Local OCR suggestions; parentheses are treated as sub-questions when main numbers exist.
const QuestionScan=(()=>{
function label(s){s=String(s).normalize('NFKC').trim();let m=/^(\d{1,3})\s*(?:[.、。:](?!\s*\d)|(?=\s*[\u3400-\u9fff]))/.exec(s);if(m)return {n:+m[1],main:true};m=/^(?:\(\s*)?(\d{1,3})\s*\)/.exec(s);return m?{n:+m[1],main:false}:null}
function sectionLabel(s){const m=/^([一二三四五六七八九十]{1,3})\s*[、.．]/.exec(String(s).normalize('NFKC').trim());return m?m[1]:'';}
// Detect a long central divider, including dashed rules, without treating a wide page header as a question.
function divider(im){
 const {width:w,height:h,data:a}=im,start=Math.floor(w*.34),end=Math.ceil(w*.66),bands=16;
 if(w<120||h<120)return 0;
 const ink=(x,y)=>{let i=(y*w+x)*4;return a[i+3]>128&&a[i]*.299+a[i+1]*.587+a[i+2]*.114<150};
 let best=0,score=0;
 for(let x=start;x<end;x++){
  let total=0,covered=0;for(let k=1;k<bands-1;k++){
   let hits=0,steps=0;for(let y=Math.floor(h*k/bands);y<Math.floor(h*(k+1)/bands);y++){steps++;if(ink(x,y)&&!ink(x-4,y)&&!ink(x+4,y))hits++;}
   if(hits>=steps*.18)covered++;total+=hits;
  }
  if(covered>=10&&total>h*.27&&total>score){score=total;best=x;}
 }
 return best;
}
function column(lines,w,h,x,right,section=''){
 const edge=x+(right-x)*.34;
 const local=lines.filter(a=>a[1]>=x-2&&a[1]<edge&&a[2]>=0&&a[2]<h).sort((a,b)=>a[2]-b[2]);
 const headings=local.map(a=>({y:a[2],name:sectionLabel(a[0])})).filter(a=>a.name);
 const all=local.map(a=>({...label(a[0]),x:a[1],y:a[2]})).filter(a=>a.n>0);
 const main=all.some(a=>a.main);let group=0,previous=null;
 let previousItem=null;
 const items=all.filter(a=>!main||a.main).filter(a=>{
   if(previous&&a.n===previous.n&&Math.abs(a.y-previous.y)<Math.max(12,h*.012))return false;
   previous=a;return true;
 }).map(a=>{const heading=headings.filter(t=>t.y<=a.y).pop(),name=heading?.name||section;
   if(previousItem&&((heading?.y)!==previousItem.headingY||a.n<previousItem.n))group++;
   return previousItem={...a,section:name,headingY:heading?.y,group};
 });
 return {x,right,main,items,headings};
}
function layout(lines,w,h,split=0){
 if(!split){
  const main=lines.map(a=>({a,q:label(a[0])})).filter(({q})=>q?.main);
  const left=main.filter(({a})=>a[1]<w*.22),right=main.filter(({a})=>a[1]>=w*.39&&a[1]<w*.72);
  // Use whole-page numbered stems as evidence, not ordinary text spanning the center (often a header).
  const spans=left.filter(({a})=>a[3]>w*.59).length;
  if(left.length>=1&&right.length>=2&&spans<=Math.floor(left.length/4))split=Math.floor(Math.max(w*.33,Math.min(...right.map(({a})=>a[1]))-w*.025));
 }
 if(!split)return [column(lines,w,h,0,w)];
 const l=column(lines,w,h,0,split);return [l,column(lines,w,h,split,w,l.headings.at(-1)?.name||'')];
}
function gaps(columns,w,h){let out=[];
 columns.forEach((c,k)=>c.items.forEach((a,i)=>{let b=c.items[i+1];if(b&&a.group===b.group&&b.n>a.n+1&&b.n-a.n<=8&&b.y-a.y>24){let y=Math.ceil(a.y+8),bottom=Math.floor(b.y-4),x=Math.max(c.x,Math.floor(Math.min(a.x,b.x)-w*.025)),right=Math.min(c.right,Math.ceil(Math.max(a.x,b.x)+w*.14));out.push({k,from:a.n,to:b.n,x,y,right,bottom,section:a.section,group:a.group});}}));return out.slice(0,8);
}
function recover(c,g,lines,scale){for(const a of lines){let q=label(a[0]);if(!q){let m=/^\s*(\d{1,3})\s*$/.exec(String(a[0]).normalize('NFKC'));if(m)q={n:+m[1],main:c.main};}if(!q||q.n<=g.from||q.n>=g.to||(c.main&&!q.main)||a[1]/scale>(g.right-g.x)*.46)continue;if(c.items.some(t=>t.n===q.n&&t.y>=g.y&&t.y<g.bottom))continue;c.items.push({...q,section:g.section,group:g.group,x:g.x+a[1]/scale,y:g.y+a[2]/scale});}c.items.sort((a,b)=>a.y-b.y);}
function enhance(im){const a=im.data,h=new Uint32Array(256);for(let i=0;i<a.length;i+=4)h[(77*a[i]+150*a[i+1]+29*a[i+2])>>8]++;let bg=255,sum=0;while(bg>0&&(sum+=h[bg])<a.length/16)bg--;const threshold=Math.max(35,bg-60);for(let i=0;i<a.length;i+=4){let v=(77*a[i]+150*a[i+1]+29*a[i+2])>>8;a[i]=a[i+1]=a[i+2]=v<=threshold?0:255}return im}
return {label,layout,divider,single:(lines,w,h)=>column(lines,w,h,0,w),gaps,recover,enhance};})();
if(typeof module!=='undefined')module.exports=QuestionScan;
