// Local OCR suggestions; parentheses are treated as sub-questions when main numbers exist.
const QuestionScan=(()=>{
function label(s){s=String(s).normalize('NFKC').trim();let m=/^(\d{1,3})\s*(?:[.、。:](?!\s*\d)|(?=\s*[\u3400-\u9fff]))/.exec(s);if(m)return {n:+m[1],main:true};m=/^(?:\(\s*)?(\d{1,3})\s*\)/.exec(s);return m?{n:+m[1],main:false}:null}
function layout(lines,w,h){
 const all=lines.map(a=>({...label(a[0]),x:a[1],y:a[2],right:a[3]})).filter(a=>a.n>0&&a.y>=0&&a.y<h);
 const left=all.filter(a=>a.x<w*.24),right=all.filter(a=>a.x>=w*.46&&a.x<w*.73);
 // A full-width stem is evidence against splitting the page just because it has two-column subparts.
 const spans=lines.some(a=>a[1]<w*.24&&a[3]>w*.65);
 const count=(a)=>new Set(a.filter(q=>q.main).map(q=>q.n)).size;
 const two=count(right)>=2&&count(left)>=1&&!spans;
 return (two?[left,right]:[left]).map((group,i)=>{
   let main=group.some(a=>a.main), x=two&&i?Math.max(Math.floor(w*.38),Math.floor(Math.min(...group.filter(a=>a.main).map(a=>a.x))-w*.025)):0;
   let c={x,right:w,main,items:group.filter(a=>!main||a.main).sort((a,b)=>a.y-b.y)};
   c.items=c.items.filter((q,j,arr)=>!j||q.n!==arr[j-1].n||q.y-arr[j-1].y>h*.025);
   return c;
 }).map((c,i,arr)=>({...c,right:arr[i+1]?.x||w}));
}
function gaps(columns,w,h){let out=[];
 columns.forEach((c,k)=>c.items.forEach((a,i)=>{let b=c.items[i+1];if(b&&b.n>a.n+1&&b.n-a.n<=8&&b.y-a.y>24){let y=Math.ceil(a.y+8),bottom=Math.floor(b.y-4),x=Math.max(c.x,Math.floor(Math.min(a.x,b.x)-w*.025)),right=Math.min(c.right,Math.ceil(Math.max(a.x,b.x)+w*.14));out.push({k,from:a.n,to:b.n,x,y,right,bottom});}}));return out.slice(0,8);
}
function recover(c,g,lines,scale){for(const a of lines){let q=label(a[0]);if(!q){let m=/^\s*(\d{1,3})\s*$/.exec(String(a[0]).normalize('NFKC'));if(m)q={n:+m[1],main:c.main};}if(!q||q.n<=g.from||q.n>=g.to||(c.main&&!q.main)||a[1]/scale>(g.right-g.x)*.46)continue;if(c.items.some(t=>t.n===q.n&&t.y>=g.y&&t.y<g.bottom))continue;c.items.push({...q,x:g.x+a[1]/scale,y:g.y+a[2]/scale});}c.items.sort((a,b)=>a.y-b.y);}
function enhance(im){const a=im.data,h=new Uint32Array(256);for(let i=0;i<a.length;i+=4)h[(77*a[i]+150*a[i+1]+29*a[i+2])>>8]++;let bg=255,sum=0;while(bg>0&&(sum+=h[bg])<a.length/16)bg--;const threshold=Math.max(35,bg-60);for(let i=0;i<a.length;i+=4){let v=(77*a[i]+150*a[i+1]+29*a[i+2])>>8;a[i]=a[i+1]=a[i+2]=v<=threshold?0:255}return im}
return {label,layout,gaps,recover,enhance};})();
if(typeof module!=='undefined')module.exports=QuestionScan;
