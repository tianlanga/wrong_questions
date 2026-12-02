const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const base='app/src/main/assets/';
let stored;
function start(){
 const els={};
 const env={Native:{getMaxZoom24:()=>stored,saveMaxZoom24:v=>{stored=v}},c:{style:{}},p:{},$:(id)=>els[id]??={style:{}},document:{addEventListener(){}},fail(){},select(){},draw(){},homeView(){},moveView(){},viewX:0,viewY:0};
 vm.createContext(env);vm.runInContext(fs.readFileSync(base+'editor5.js','utf8'),env);
 return env;
}
const env=start();env.magnify(100);assert.equal(env.$('zoomText').textContent,'1000%');
env.$('maxZoom24').value='6';env.saveMaxZoom();assert.equal(env.$('zoomText').textContent,'600%');assert.equal(stored,6);
env.$('maxZoom24').value='15';env.saveMaxZoom();env.magnify(20);assert.equal(env.$('zoomText').textContent,'1500%');
for (const bad of ['', '0', '31', '5.5']){
 env.$('maxZoom24').value=bad;env.saveMaxZoom();assert.equal(env.$('maxZoom24').value,15);assert.equal(stored,15);
}
const fresh=start();fresh.magnify(100);assert.equal(fresh.$('stage').style.width,'1500%');fresh.magnify(0.5);assert.equal(fresh.$('zoomText').textContent,'100%');
assert.match(fs.readFileSync(base+'pan.js','utf8'),/magnify\(/);
console.log('Zoom defaults, dynamic clamp, invalid input and persistence passed');
