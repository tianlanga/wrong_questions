// Track only manual edits, separately from the display canvas and automatic cleanup.
const examErasePage=document.createElement('canvas'),examEraseCrop=document.createElement('canvas');
let examEraseGen=-1,examEraseDirty=false;
function resetExamErase(){examEraseGen=-1;examEraseDirty=false;examErasePage.width=examErasePage.height=1;examEraseCrop.width=examEraseCrop.height=1;}
function loadExamEraseCrop(fromPage){
 examEraseCrop.width=c.width;examEraseCrop.height=c.height;
 const source=fromPage&&examEraseGen===gen?examErasePage:orig;
 ctx(examEraseCrop).drawImage(source,...rect,0,0,c.width,c.height);
 examEraseDirty=!fromPage&&activeSheet===gen&&examEraseGen===gen;
}
function editExamErase(fn){if(activeSheet!==gen)return;fn(examEraseCrop);examEraseDirty=true;}
function saveExamEraseCrop(){
 if(!examEraseDirty||activeSheet!==gen||!rect||examEraseCrop.width!==rect[2]||examEraseCrop.height!==rect[3])return;
 if(examEraseGen!==gen){examErasePage.width=orig.width;examErasePage.height=orig.height;ctx(examErasePage).drawImage(orig,0,0);examEraseGen=gen;}
 ctx(examErasePage).drawImage(examEraseCrop,rect[0],rect[1]);examEraseDirty=false;
}
function examEraseSource(useManual){if(!useManual)return orig;saveExamEraseCrop();return examEraseGen===gen?examErasePage:orig;}
