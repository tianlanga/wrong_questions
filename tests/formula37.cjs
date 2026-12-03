const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements={},calls=[],requests=[];
let env;
function el(id){return elements[id]??={style:{},clientWidth:300,clientHeight:240,get offsetWidth(){return (parseFloat(this.style.width)||100)*3},get offsetHeight(){return this.offsetWidth/2},getBoundingClientRect(){if(id!=='fc17')return {left:0,top:0,width:300,height:240};return vm.runInContext('({left:f37x,top:f37y,width:300*f37zoom,height:150*f37zoom})',env)},setAttribute(k,v){this[k]=v},setPointerCapture(){},replaceChildren(){},value:'',textContent:''};}
const c={width:600,height:300};
env={c,formulaCrop:{},maxZoom:4,rev:1,$:el,select(){},fail(){},ctx:()=>({drawImage:(...a)=>calls.push(a),strokeRect(){},fillRect(){}}),document:{createElement:()=>({toDataURL:()=> 'data:image/png;base64,TEST'})},ReadableFormula:{operatorMark:()=>null},Native:{formula17:(...a)=>requests.push(a)},pos(e,canvas){let r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*canvas.width/r.width),Math.round((e.clientY-r.top)*canvas.height/r.height)]}};
vm.createContext(env);vm.runInContext(fs.readFileSync('app/src/main/assets/formula17.js','utf8'),env);
const v=el('formulaViewport37'),fc=el('fc17'),e=(id,x,y)=>({pointerId:id,button:0,clientX:x,clientY:y,target:fc});
env.show17();assert.equal(el('formulaView37')['aria-pressed'],'true');
v.onpointerdown(e(1,100,100));v.onpointermove(e(1,120,120));v.onpointerup(e(1,120,120));assert.equal(requests.length,0);assert.equal(el('formulaStage37').style.transform,'translate(20px, 20px)');
v.onpointerdown(e(1,100,100));v.onpointerdown(e(2,150,100));v.onpointermove(e(2,200,100));v.onpointerup(e(1,100,100));v.onpointerup(e(2,200,100));assert.equal(el('formulaZoom37').textContent,'200%');
env.formulaZoom37(15);assert.equal(el('formulaZoom37').textContent,'400%');env.formulaHome37();env.formulaZoom37(2,{x:0,y:0});env.formulaMode37('pick');assert.equal(el('formulaZoom37').textContent,'200%');
v.onpointerdown(e(1,70,80));v.onpointermove(e(1,140,110));v.onpointerup(e(1,140,110));assert.equal(requests.length,0);
const rect=()=>Array.from(vm.runInContext('f38rect||[]',env));assert.deepEqual(rect(),[70,80,70,30]);
for(const [a,b,expected] of [[[140,95],[157,95],[70,80,87,30]],[[70,95],[55,95],[55,80,102,30]],[[105,80],[105,67],[55,67,102,43]],[[105,110],[105,120],[55,67,102,53]]]){v.onpointerdown(e(1,...a));v.onpointerup(e(1,...b));assert.deepEqual(rect(),expected);}
env.formulaUndo38();assert.deepEqual(rect(),[55,67,102,43]);env.formulaRecognize38();assert.deepEqual(calls.at(-1).slice(1),[55,67,102,43,0,0,102,43]);assert.deepEqual(requests,[['TEST','1:1']]);
for(let i=0;i<4;i++)env.formulaUndo38();assert.deepEqual(rect(),[]);assert.equal(el('formulaUndo38').disabled,true);assert.equal(el('formulaRun38').disabled,true);
env.close17();assert.equal(el('math17').hidden,true);
console.log('Formula viewport: pan, pinch, zoom cap, mode switch and unscaled crop passed');
