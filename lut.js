/* .cube parsing and trilinear color interpolation, independent of the UI. */
(function(root){
"use strict";
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
function parse(text,fallback="Imported LUT"){
 let name=fallback,size=0,kind=0,min=[0,0,0],max=[1,1,1],values=null,count=0;
 function fail(message,line){throw Error(line?"Line "+line+": "+message:message);}
 const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/);
 for(let i=0;i<lines.length;i++){
  const line=lines[i].replace(/#(?=(?:[^"]*"[^"]*")*[^"]*$).*$/,"").trim();if(!line)continue;
  const tokens=line.split(/\s+/),tag=tokens[0];
  if(tag==="TITLE"){name=line.slice(5).trim().replace(/^"|"$/g,"")||fallback;continue;}
  if(tag==="LUT_3D_SIZE"||tag==="LUT_1D_SIZE"){
   if(size)fail("Combined or repeated LUT tables are not supported.",i+1);
   size=Number(tokens[1]);kind=tag==="LUT_3D_SIZE"?3:1;
   if(tokens.length!==2||!Number.isInteger(size)||size<2||size>(kind===3?128:65536))fail("Invalid or unsupported LUT size.",i+1);
   values=new Float32Array((kind===3?size**3:size)*3);continue;
  }
  if(tag==="DOMAIN_MIN"||tag==="DOMAIN_MAX"){
   const a=tokens.slice(1).map(Number);if(a.length!==3||!a.every(Number.isFinite))fail("Invalid domain.",i+1);
   if(tag==="DOMAIN_MIN")min=a;else max=a;continue;
  }
  if(tag==="LUT_3D_INPUT_RANGE"||tag==="LUT_1D_INPUT_RANGE"){
   const a=tokens.slice(1).map(Number);if(a.length!==2||!a.every(Number.isFinite))fail("Invalid input range.",i+1);
   min=[a[0],a[0],a[0]];max=[a[1],a[1],a[1]];continue;
  }
  if(!size)fail("Expected a LUT size before RGB rows.",i+1);
  const rgb=tokens.map(Number);
  if(rgb.length!==3||!rgb.every(x=>Number.isFinite(x)&&Math.abs(x)<1e10))fail("Invalid RGB row.",i+1);
  if(count+3>values.length)fail("Too many RGB rows.",i+1);
  values.set(rgb,count);count+=3;
 }
 if(!size||count!==values.length)fail("Incomplete LUT table.");
 if(!min.every((v,i)=>v<max[i]))fail("Invalid domain: minimum must be below maximum.");
 return {name,size,kind,min,max,values};
}
function create(name,transform,size=17){
 const values=new Float32Array(size**3*3);let p=0;
 for(let b=0;b<size;b++)for(let g=0;g<size;g++)for(let r=0;r<size;r++){
  const rgb=transform(r/(size-1),g/(size-1),b/(size-1));for(let c=0;c<3;c++)values[p++]=clamp(rgb[c]);
 }
 return {name,size,kind:3,min:[0,0,0],max:[1,1,1],values};
}
function apply(src,lut,amount=1,out=new Uint8ClampedArray(src.length)){
 if(out.length!==src.length||src.length%4)throw Error("Invalid RGBA buffer.");
 amount=clamp(amount);
 if(!lut||amount===0){out.set(src);return out;}
 const n=lut.size,m=n-1,v=lut.values,kind=lut.kind;
 const s=lut.min.map((x,i)=>m/(lut.max[i]-x)),bias=lut.min.map((x,i)=>-x*s[i]);
 for(let p=0;p<src.length;p+=4){
  const r=clamp(src[p]/255*s[0]+bias[0],0,m),g=clamp(src[p+1]/255*s[1]+bias[1],0,m),b=clamp(src[p+2]/255*s[2]+bias[2],0,m);
  if(kind===1){
   for(let c=0;c<3;c++){const x=c===0?r:c===1?g:b,i=Math.floor(x),f=x-i;const y=(v[i*3+c]*(1-f)+v[Math.min(i+1,m)*3+c]*f)*255;out[p+c]=src[p+c]+(y-src[p+c])*amount;}
  }else{
   const ri=Math.floor(r),gi=Math.floor(g),bi=Math.floor(b),rf=r-ri,gf=g-gi,bf=b-bi;
   const dr=ri<m?3:0,dg=gi<m?n*3:0,db=bi<m?n*n*3:0;
   const q=(ri+gi*n+bi*n*n)*3;
   for(let c=0;c<3;c++){let k=q+c;
    const a=v[k]+(v[k+dr]-v[k])*rf, z=v[k+dg]+(v[k+dg+dr]-v[k+dg])*rf;
    k+=db;const d=v[k]+(v[k+dr]-v[k])*rf,e=v[k+dg]+(v[k+dg+dr]-v[k+dg])*rf;
    const x=a+(z-a)*gf,y=d+(e-d)*gf,graded=(x+(y-x)*bf)*255;
    out[p+c]=src[p+c]+(graded-src[p+c])*amount;
   }
  }
  out[p+3]=src[p+3];
 }
 return out;
}
const api={parse,create,apply};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.CubeLUT=api;
})(typeof globalThis!=="undefined"?globalThis:this);
