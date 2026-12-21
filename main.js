/* Local photo grading workspace. Grading does not modify the source file. */
(function(){
"use strict";
const $=id=>document.getElementById(id),grid=$("presets"),status=$("status"),canvas=$("gradePreview"),preview=$("photoPreview");
const builtins=[
 ["Cinematic","Film",1.12,.82,-.015,.035],["Natural","Landscape",1.04,1.03,0,0],
 ["Golden Hour","Landscape",1.03,.93,.055,.005],["Moody","Film",1.17,.70,-.025,-.035],
 ["Heritage","Landscape",1.06,.78,.025,.015],["Monochrome","B&W",1.12,0,0,0],
 ["Matte Film","Film",.82,.78,.02,.045]
];
const looks=[{id:"original",name:"Original",category:"Original",lut:null}];
for(const [name,category,contrast,saturation,warmth,lift] of builtins){
 const lut=CubeLUT.create(name,(r,g,b)=>{
  const l=.2126*r+.7152*g+.0722*b;
  const t=x=>((l+(x-l)*saturation)-.5)*contrast+.5+lift;
  return [t(r)+warmth*(.25+.75*l),t(g)+warmth*.12,t(b)-warmth*(.25+.75*l)];
 });
 looks.push({id:"built-"+name,name,category,lut});
}
let selected=looks[0],category="All",source=null,thumbSource=null,baseCanvas=null,gradedCanvas=null,gradedPixels=null,cacheId=null,thumbJob=0,frame=0,before=false,importing=false,importId=0;
const thumbs=new Map(),cards=new Map();
function makeCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function fit(img,max){const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=makeCanvas(Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c;}
function grade(src,lut,c){const ctx=c.getContext("2d");const data=ctx.createImageData(src.width,src.height);CubeLUT.apply(src.data,lut,1,data.data);ctx.putImageData(data,0,0);}
function render(){
 const q=$("search").value.trim().toLowerCase(),shown=looks.filter(l=>(category==="All"||l.category===category)&&l.name.toLowerCase().includes(q));
 $("count").textContent=shown.length+" looks";grid.replaceChildren();cards.clear();
 for(const look of shown){
  const button=document.createElement("button");button.type="button";button.className="preset"+(selected===look?" active":"");button.setAttribute("aria-pressed",String(selected===look));button.title=look.name;
  const wrapper=document.createElement("span");wrapper.className="thumb";
  if(thumbs.has(look.id)){const img=document.createElement("img");img.alt="";img.src=thumbs.get(look.id);wrapper.appendChild(img);}
  else{const text=document.createElement("span");text.className="thumb-empty";text.textContent=source?"Rendering…":"Open photo";wrapper.appendChild(text);}
  const label=document.createElement("span");label.className="preset-name";label.textContent=look.name;
  button.append(wrapper,label);button.addEventListener("click",()=>{selected=look;before=false;updateSelection();schedulePreview();});
  grid.appendChild(button);cards.set(look.id,{button,wrapper});
 }
}
function updateSelection(){
 for(const [id,{button}] of cards){button.classList.toggle("active",selected.id===id);button.setAttribute("aria-pressed",String(selected.id===id));}
 $("compare").disabled=!source||!selected.lut;$("compare").textContent=before?"Show after":"Show before";$("compare").setAttribute("aria-pressed",String(before));
 $("amount").disabled=!source||!selected.lut;
 status.textContent=source?(selected.lut?selected.name+" · "+$("amount").value+"% strength"+(before?" · original view":""):"Original · no color grade"):"Open a photo to preview "+selected.name+".";
}
function schedulePreview(){cancelAnimationFrame(frame);frame=requestAnimationFrame(drawPreview);}
function drawPreview(){
 if(!source){canvas.hidden=true;return;}
 if(!selected.lut||before){canvas.hidden=true;preview.hidden=false;updateSelection();return;}
 if(cacheId!==selected.id){grade(source,selected.lut,gradedCanvas);gradedPixels=gradedCanvas.getContext("2d").getImageData(0,0,source.width,source.height).data;cacheId=selected.id;}
 const ctx=canvas.getContext("2d"),amount=Number($("amount").value)/100;
 if(amount===1)ctx.putImageData(new ImageData(gradedPixels,source.width,source.height),0,0);
 else if(amount===0)ctx.putImageData(source,0,0);
 else {
  const result=ctx.createImageData(source.width,source.height),a=source.data,b=gradedPixels;
  for(let p=0;p<a.length;p+=4){for(let channel=0;channel<3;channel++)result.data[p+channel]=a[p+channel]+(b[p+channel]-a[p+channel])*amount;result.data[p+3]=a[p+3];}
  ctx.putImageData(result,0,0);
 }
 canvas.hidden=false;preview.hidden=true;updateSelection();
}
function queueThumbnails(){
 const job=++thumbJob;if(!thumbSource)return;
 const list=looks.filter(l=>!thumbs.has(l.id));let index=0;
 const c=makeCanvas(thumbSource.width,thumbSource.height);
 function step(){
  if(job!==thumbJob||!thumbSource)return;
  const begin=performance.now();while(index<list.length&&performance.now()-begin<20){
   const look=list[index++];grade(thumbSource,look.lut,c);const url=c.toDataURL("image/jpeg",.82);thumbs.set(look.id,url);
   const card=cards.get(look.id);if(card){const img=document.createElement("img");img.alt="";img.src=url;card.wrapper.replaceChildren(img);}
  }
  if(index<list.length)setTimeout(step,0);
 }
 setTimeout(step,0);
}
document.addEventListener("psapp:photo-loaded",e=>{
 cacheId=null;before=false;thumbs.clear();thumbJob++;
 baseCanvas=fit(e.detail.image,1200);source=baseCanvas.getContext("2d").getImageData(0,0,baseCanvas.width,baseCanvas.height);
 gradedCanvas=makeCanvas(source.width,source.height);canvas.width=source.width;canvas.height=source.height;
 const tc=fit(e.detail.image,200);thumbSource=tc.getContext("2d").getImageData(0,0,tc.width,tc.height);
 render();updateSelection();schedulePreview();queueThumbnails();
});
document.addEventListener("psapp:photo-cleared",()=>{
 thumbJob++;cancelAnimationFrame(frame);source=thumbSource=baseCanvas=gradedCanvas=gradedPixels=null;cacheId=null;before=false;thumbs.clear();canvas.hidden=true;render();updateSelection();
});
$("search").addEventListener("input",render);
document.querySelectorAll(".category").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.category;document.querySelectorAll(".category").forEach(x=>x.classList.toggle("selected",x===b));render();}));
$("amount").addEventListener("input",()=>{$("value").textContent=$("amount").value+"%";updateSelection();schedulePreview();});
$("reset").addEventListener("click",()=>{selected=looks[0];before=false;$("amount").value=100;$("value").textContent="100%";updateSelection();schedulePreview();});
$("compare").addEventListener("click",()=>{before=!before;updateSelection();schedulePreview();});
$("importLUT").addEventListener("click",()=>$("lutFiles").click());
$("lutFiles").addEventListener("change",async()=>{
 const files=Array.from($("lutFiles").files);$("lutFiles").value="";if(!files.length||importing)return;
 importing=true;$("importLUT").disabled=true;const errors=[];let added=0;
 for(const file of files){
  try{
   if(!/\.cube$/i.test(file.name))throw Error("Not a CUBE file");
   if(file.size>32*1024*1024)throw Error("File exceeds 32 MB");
   const lut=CubeLUT.parse(await file.text(),file.name.replace(/\.cube$/i,""));
   looks.push({id:"import-"+(++importId),name:lut.name,category:"Imported",lut});added++;
  }catch(e){errors.push(file.name+": "+e.message);}
 }
 importing=false;$("importLUT").disabled=false;
 $("importStatus").textContent=added+" imported"+(errors.length?" · "+errors.length+" failed: "+errors.slice(0,3).join("; "):".");
 $("importStatus").title=errors.join("\n");
 if(added){$("search").value="";document.querySelector('[data-category="Imported"]').click();queueThumbnails();}
});
render();updateSelection();
})();
