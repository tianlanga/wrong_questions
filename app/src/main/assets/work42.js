const workJobs42=new Map();let workTimer42;
function workPaint42(){const box=document.getElementById('work42'),label=document.getElementById('workText42');box.hidden=!workJobs42.size;if(!workJobs42.size)return;label.textContent=[...workJobs42.values()].map(j=>{const n=Math.max(0,Math.floor((Date.now()-j.at)/1000));return j.name+' '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}).join(' · ');}
function workBegin42(id,name){workJobs42.set(id,{name,at:Date.now()});workPaint42();if(!workTimer42)workTimer42=setInterval(workPaint42,1000);}
function workEnd42(id){workJobs42.delete(id);if(!workJobs42.size&&workTimer42){clearInterval(workTimer42);workTimer42=null;}workPaint42();}
function nativeWork42(raw){const [id,name]=JSON.parse(raw);if(name)workBegin42(id,name);else workEnd42(id);}
