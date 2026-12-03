const assert=require('node:assert/strict'),Q=require('../app/src/main/assets/question-scan.js');
const line=(s,x,y,r)=>[s,x,y,r,y+25];
const rows=[line('第四课时 Section B',55,110,1200),line('一、单词',60,200,590),line('1. I would like',60,320,590),line('2. We can see',60,440,590),line('二、横线填空',60,1450,590),line('1. Be careful',61,1570,610),line('2. My brother',60,1690,590),line('3. We often read',60,1800,590),line('4. I will be',660,195,1200),line('5. I will never',660,310,1200),line('三、选择词语',660,1130,1200),line('1. I want',660,1380,1200)];
const cols=Q.layout(rows,1280,1956,632);assert.deepEqual(cols.map(c=>c.items.map(a=>a.section+a.n)),[['一1','一2','二1','二2','二3'],['二4','二5','三1']]);
assert.equal(cols[0].right,632);assert.equal(cols[1].x,632);assert.equal(Q.gaps(cols,1280,1956).length,0);assert.equal(Q.layout(rows,1280,1956).length,2);
const w=320,h=460,data=new Uint8ClampedArray(w*h*4).fill(255);for(let y=42;y<h-24;y++)if(y%7<4)for(let c=0;c<3;c++)data[(y*w+158)*4+c]=30;assert.equal(Q.divider({width:w,height:h,data}),158);
console.log('Double column: dashed divider, wide header, cross-column continuation and section restart passed');
