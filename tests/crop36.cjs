const assert=require('node:assert/strict'),fs=require('node:fs'),Q=require('../app/src/main/assets/crop-text36.js');
const width=618,height=111,data=new Uint8Array(width*height*4).fill(255),im={width,height,data};
for(let x=254;x<437;x++)for(let c=0;c<3;c++)data[(44*width+x)*4+c]=30;
const left=['7.I want to write',31,17,243,41],right=['my friend',444,14,565,47],tail=['and tell her about my school club.',62,73,540,104];
const expected='7.I want to write _____ my friend\nand tell her about my school club.';
assert.equal(Q.assemble([right,left,tail],im),expected);
assert.equal(Q.assemble([right,left,tail]),expected.replace(' _____',''));
assert.equal(Q.assemble([['7.I want to write my friend',31,14,565,47,[left,right]],tail],im),expected);
assert.equal(Q.assemble([['7.I want to write _____',31,17,243,41],right,tail],im),expected);
if(process.env.SAMPLE_RGBA){const data=fs.readFileSync(process.env.SAMPLE_RGBA);assert.equal(Q.assemble([right,left,tail],{...im,data}),expected);}
console.log('Crop OCR: same-line order, actual line required, both OCR layouts and no duplicate blanks');
