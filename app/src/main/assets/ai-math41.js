// Convert math spans without rewriting surrounding prose. Preserve unsupported math rather than guessing.
function plainAiMath41(text){
 const math=body=>{const raw=body.trim();const normalized=raw.replace(/\\(?:lvert|rvert|vert)\b/g,'|').replace(/\\(?:lt|gt)\b/g,m=>m==='\\lt'?'<':'>');const result=ReadableFormula.convert(normalized);return result.plain?result.value.replace(/([=<>≤≥≠≈]+)/g,' $1 '):raw;};
 return String(text).replace(/\\\$|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([^\n]*?)\\\)|(?<!\$)\$(?!\$|\s)((?:\\[^\n]|[^$\\\n])+?)\$(?![\d$])/g,(whole,...args)=>{
  if(whole==='\\$')return whole;
  const body=args.slice(0,4).find(v=>v!==undefined);return body?.trim()?math(body):whole;
 });
}
