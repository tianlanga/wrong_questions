// Pure RGBA kernels, shared by WebView and local regression tests.
const Ink=(()=>{
function red(im,blue=false,strength=75){const {width:w,height:h,data:a}=im,n=w*h,mask=new Uint8Array(n),seed=new Uint8Array(n);let total=0;if(strength<=0)return 0;let sensitivity=blue?1:Math.max(.24,1.75-strength*.015);
 for(let i=0;i<n;i++){let j=i*4,r=a[j+(blue?2:0)],s=blue?Math.min(r-a[j],(r-a[j+1])*1.8):Math.min(r-a[j+1],r-a[j+2]);if(s>Math.max(11,r*.073)*sensitivity)mask[i]=seed[i]=1;}
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x,j=i*4;if(!seed[i]&&(blue?a[j+2]-Math.max(a[j],a[j+1]):a[j]-Math.max(a[j+1],a[j+2]))>3&&(seed[i-1]||seed[i+1]||seed[i-w]||seed[i+w]))mask[i]=1;}
 const dirs=[[1,0],[0,1],[1,1],[-1,1]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x;if(!mask[i])continue;let best=Infinity,L=-1,R=-1,weight=0;for(let [dx,dy] of dirs){let ends=[],ds=[];for(let sign of [-1,1]){for(let t=1;t<=12;t++){let xx=x+dx*t*sign,yy=y+dy*t*sign;if(xx<0||xx>=w||yy<0||yy>=h)break;let k=yy*w+xx;if(!mask[k]){ends.push(k*4);ds.push(t);break;}}}if(ends.length!==2)continue;let [l,r]=ends,dist=(ds[0]+ds[1])*Math.hypot(dx,dy),score=dist*4+Math.abs(a[l+1]-a[r+1]);if(score<best){best=score;L=l;R=r;weight=ds[0]/(ds[0]+ds[1]);}}
 if(L!==-1){for(let k=0;k<3;k++)a[i*4+k]=Math.round(a[i*4+k]+(a[L+k]*(1-weight)+a[R+k]*weight-a[i*4+k])*(blue?1:Math.min(1,strength/65)));total++;}}
 return total;}
function box(im,x,y,w,h){const a=im.data,W=im.width,H=im.height; x=Math.max(0,Math.round(x));y=Math.max(0,Math.round(y));w=Math.min(W-x,Math.round(w));h=Math.min(H-y,Math.round(h));if(w<2||h<2)return; // Median of the brighter half of local paper samples.
 const step=16,nx=Math.ceil(w/step)+1,ny=Math.ceil(h/step)+1,grid=[];for(let gy=0;gy<ny;gy++)for(let gx=0;gx<nx;gx++){let z=[];for(let yy=-12;yy<=12;yy+=3)for(let xx=-12;xx<=12;xx+=3){let j=4*(Math.min(H-1,Math.max(0,y+gy*step+yy))*W+Math.min(W-1,Math.max(0,x+gx*step+xx)));z.push(j);}z.sort((u,v)=>a[u+1]-a[v+1]);let i=z[Math.floor(z.length*.78)];grid.push([a[i],a[i+1],a[i+2]]);}
 function bg(xx,yy,k){let ix=Math.floor(xx/step),iy=Math.floor(yy/step),fx=xx/step-ix,fy=yy/step-iy,j=iy*nx+ix;return (grid[j][k]*(1-fx)+grid[j+1][k]*fx)*(1-fy)+(grid[j+nx][k]*(1-fx)+grid[j+nx+1][k]*fx)*fy;}
 // Protect a continuous near-horizontal rule, including mildly skewed workbook pages.
 let path=null,bs=.82;if(w>=30){let stride=Math.max(1,Math.floor(w/100));for(let rise=-Math.min(8,Math.ceil(w*.05));rise<=Math.min(8,Math.ceil(w*.05));rise++)for(let b=0;b<h;b++){let hits=0,n=0;for(let i=0;i<w;i+=stride){let j=b+Math.round(rise*i/(w-1));n++;if(j<0||j>=h)continue;let q=4*((y+j)*W+x+i);if(a[q+1]<grid[(j>>4)*nx+(i>>4)][1]-32)hits++;}let score=hits/n;if(score>bs){bs=score;path=[rise,b];}}}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let q=4*((y+j)*W+x+i);if(path&&Math.abs(j-path[1]-Math.round(path[0]*i/(w-1)))<=1)continue;let paper=bg(i,j,1);if(a[q+1]>paper-9)continue;for(let k=0;k<3;k++)a[q+k]=Math.round(bg(i,j,k));}}
 return {red,box};})();if(typeof module!=='undefined')module.exports=Ink;
