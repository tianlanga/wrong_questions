// Rebuild reading order from OCR boxes. A long horizontal ink run, not just a gap, marks a blank.
const CropText=(()=>{
function rows(lines){
 const out=[];
 for(const [text,x,y,right,bottom,words] of [...lines].sort((a,b)=>a[2]-b[2]||a[1]-b[1])){
  if(!text||bottom<=y||right<=x)continue;
  const h=bottom-y,mid=(y+bottom)/2;
  let row=null,best=Infinity;
  for(const r of out){const dist=Math.abs(mid-r.mid),overlap=Math.min(bottom,r.bottom)-Math.max(y,r.top);if(dist<best&&dist<=Math.max(4,Math.min(h,r.height)*.62)&&overlap>=Math.min(h,r.height)*.3){row=r;best=dist;}}
  if(!row){row={mid,top:y,bottom,height:h,parts:[]};out.push(row);}
  row.parts.push({text:text.trim(),x,y,right,bottom,words});
 }
 return out.sort((a,b)=>a.mid-b.mid);
}
function blanks(im,row,lo,hi){
 if(!im)return false;
 const {width:w,height:h,data:d}=im,unit=row.height;
 lo=Math.max(0,Math.ceil(lo));hi=Math.min(w,Math.floor(hi));
 const min=Math.max(14,Math.round(unit*1.18));if(hi-lo<min)return false;
 for(let y=Math.max(1,Math.floor(row.mid+unit*.04));y<Math.min(h-1,Math.ceil(row.bottom+unit*.45));y++){
  let first=-1,last=-1,count=0;
  for(let x=lo;x<hi;x++){
   const i=4*(y*w+x),above=i-4*w,below=i+4*w;
   const dark=d[i+3]>150&&d[i+1]<150&&(d[above+1]>d[i+1]+28||d[below+1]>d[i+1]+28);
   if(dark){if(first<0||x-last>3){first=x;count=0}last=x;count++;if(x-first+1>=min&&count>=(x-first+1)*.78)return true;}
  }
 }
 return false;
}
function inner(part,row,im){
 const words=Array.isArray(part.words)?part.words.filter(w=>w[0]):[];
 if(words.length<2||part.text.includes('___'))return part.text;
 let from=0;const inserts=[];
 for(let i=0;i<words.length;i++){
  const w=words[i],at=part.text.indexOf(w[0],from);if(at<0)return part.text;
  if(i&&blanks(im,row,words[i-1][3]+1,w[1]-1))inserts.push([from,at]);
  from=at+w[0].length;
 }
 let text=part.text;for(let i=inserts.length-1;i>=0;i--){const [a,b]=inserts[i];if(!text.slice(a,b).trim())text=text.slice(0,a)+' _____ '+text.slice(b);}
 return text;
}
function assemble(lines,im){
 return rows(lines).map(row=>{
  const p=row.parts.sort((a,b)=>a.x-b.x);let text='';
  for(let i=0;i<p.length;i++){
   const cur=p[i],prev=p[i-1];
   if(prev){const has=blanks(im,row,prev.right+1,cur.x-1)&&!(/_{2,}$/.test(prev.text)||/^_{2,}/.test(cur.text));text+=has?' _____ ':' ';}
   else if(im&&!/^\s*_{2,}/.test(cur.text)&&blanks(im,row,Math.max(0,cur.x-row.height*10),cur.x-2))text+='_____ ';
   text+=inner(cur,row,im);
  }
  const last=p[p.length-1];if(im&&!/_{2,}\s*$/.test(last.text)&&blanks(im,row,last.right+2,Math.min(im.width,last.right+row.height*10)))text+=' _____';
  return text;
 }).join('\n');
}
return {assemble};})();
if(typeof module!=='undefined')module.exports=CropText;
