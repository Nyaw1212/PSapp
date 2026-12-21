/* Sony ARW browser preview extraction. No full sensor-data demosaicing. */
(function(root){
 "use strict";
 function tiffInfo(bytes,base=0){
  const empty={orientation:0,offset:0,length:0};
  if(base+8>bytes.length)return empty;
  const little=bytes[base]===73&&bytes[base+1]===73;
  if(!little&&!(bytes[base]===77&&bytes[base+1]===77))return empty;
  const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const u16=p=>dv.getUint16(p,little),u32=p=>dv.getUint32(p,little);
  if(u16(base+2)!==42)return empty;
  const dir=base+u32(base+4);
  if(dir<base+8||dir+2>bytes.length)return empty;
  const count=u16(dir);
  if(dir+2+12*count>bytes.length)return empty;
  const info={...empty};
  for(let i=0;i<count;i++){
   const p=dir+2+i*12,tag=u16(p),type=u16(p+2);
   if(u32(p+4)!==1||(type!==3&&type!==4))continue;
   const v=type===3?u16(p+8):u32(p+8);
   if(tag===274&&v>=1&&v<=8)info.orientation=v;
   if(tag===513)info.offset=base+v;
   if(tag===514)info.length=v;
  }
  return info;
 }
 function jpegInfo(b,start,limit=b.length){
  if(b[start]!==255||b[start+1]!==216)return null;
  let p=start+2,w=0,h=0,orientation=0,sawScan=false,entropy=false;
  while(p<limit){
   if(entropy){while(p<limit&&b[p]!==255)p++;}
   if(p>=limit||b[p++]!==255)return null;
   while(p<limit&&b[p]===255)p++;
   if(p>=limit)return null;
   const m=b[p++];
   if(entropy&&(m===0||(m>=208&&m<=215)))continue;
   if(m===217)return w&&h&&sawScan?{start,end:p,width:w,height:h,orientation}:null;
   entropy=false;
   if(m===216||m===0||p+2>limit)return null;
   if(m===1||(m>=208&&m<=215))continue;
   const len=b[p]*256+b[p+1],end=p+len;
   if(len<2||end>limit)return null;
   if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(m)){
    if(len<8)return null;
    h=b[p+3]*256+b[p+4];w=b[p+5]*256+b[p+6];
   }
   if(m===225&&len>=16&&b[p+2]===69&&b[p+3]===120&&b[p+4]===105&&b[p+5]===102&&b[p+6]===0&&b[p+7]===0)
    orientation=tiffInfo(b.subarray(0,end),p+8).orientation||orientation;
   if(m===218){sawScan=true;entropy=true;}
   p=end;
  }
  return null;
 }
 function orientationSegment(o){
  // APP1 Exif with a single little-endian TIFF Orientation entry.
  return Uint8Array.from([255,225,0,34,69,120,105,102,0,0,73,73,42,0,8,0,0,0,1,0,18,1,3,0,1,0,0,0,o,0,0,0,0,0,0,0]);
 }
 function extract(buffer){
  const b=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer);
  const t=tiffInfo(b);
  if(!((b[0]===73&&b[1]===73&&b[2]===42&&b[3]===0)||(b[0]===77&&b[1]===77&&b[2]===0&&b[3]===42)))throw Error("Not a valid Sony ARW/TIFF file.");
  const results=[],seen=new Set();
  function add(start,limit){
   if(seen.has(start))return;
   const x=jpegInfo(b,start,limit);
   if(x){results.push(x);seen.add(start);}
  }
  if(t.offset>0&&t.length>0&&t.offset+t.length<=b.length)add(t.offset,t.offset+t.length);
  // Fallback for RAW variants with preview pointers in different IFDs.
  for(let p=0;p+2<b.length;p++){
   if(b[p]===255&&b[p+1]===216&&b[p+2]===255)add(p,b.length);
  }
  results.sort((a,c)=>c.width*c.height-a.width*a.height||c.end-c.start-(a.end-a.start));
  if(!results.length)throw Error("No usable embedded JPEG preview was found in this ARW file.");
  return results.map(x=>{
   const orientation=x.orientation||t.orientation||1;
   const parts=x.orientation||orientation===1?[b.subarray(x.start,x.end)]:[b.subarray(x.start,x.start+2),orientationSegment(orientation),b.subarray(x.start+2,x.end)];
   return {blob:new Blob(parts,{type:"image/jpeg"}),width:orientation>=5?x.height:x.width,height:orientation>=5?x.width:x.height,orientation};
  });
 }
 const api={extract};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 else root.ARWPreview=api;
})(typeof globalThis!=="undefined"?globalThis:this);
