const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const env={};vm.createContext(env);for(const name of ['readable18.js','ai-math41.js'])vm.runInContext(fs.readFileSync('app/src/main/assets/'+name,'utf8'),env);
const run=env.plainAiMath41;
const sample=String.raw`参考答案：（1）排序结果：$-3<-2<-1$；（2）在数轴上正确表示4、0、-1、$-\frac{3}{2}$，排序结果：$-\frac{3}{2} < -1 < 0 < 4$
第3题：$-\frac{3}{5} > -\frac{4}{5}$，$\left|-\frac{3}{5}\right|=\frac{3}{5}$，$-3.14> -\pi$
第4题：$|-2|=2$；第5题：$-3<□<2$`;
assert.equal(run(sample),`参考答案：（1）排序结果：-3 < -2 < -1；（2）在数轴上正确表示4、0、-1、-3/2，排序结果：-3/2 < -1 < 0 < 4
第3题：-3/5 > -4/5，|-3/5| = 3/5，-3.14 > -π
第4题：|-2| = 2；第5题：-3 < □ < 2`);
assert.equal(run(String.raw`\(\frac{a+b}{c+d}\)；\[\frac{1}{2}\]；$$\frac{1}{4}$$`),'(a+b)/(c+d)；1/2；1/4');
assert.equal(run('普通文本 $5 或 $10'), '普通文本 $5 或 $10');
assert.equal(run(String.raw`$\unknown{x}$`),String.raw`\unknown{x}`);
console.log('AI answer math: user sample, fractions, absolute values, inequality, delimiters and fallback passed');
