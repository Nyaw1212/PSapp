/* Browser-only photo ingestion; the original stays on the user's device. */
(function(){
 const picker=document.getElementById("photoFile");
 const open=document.getElementById("loadPhoto"), choose=document.getElementById("choosePhoto");
 const clear=document.getElementById("clearPhoto"), stage=document.getElementById("photoStage");
 const prompt=document.getElementById("photoPrompt"), preview=document.getElementById("photoPreview");
 const name=document.getElementById("photoName"), dimensions=document.getElementById("photoDimensions");
 const message=document.getElementById("photoMessage");
 let currentURL=null, pendingURL=null, request=0, dragDepth=0;
 function tell(text,error=false){message.textContent=text;message.classList.toggle("error",error);}
 function cancelPending(){request++;if(pendingURL){URL.revokeObjectURL(pendingURL);pendingURL=null;}}
 async function loadPhoto(file){
  if(!file)return;
  cancelPending();
  if(!/\.(jpe?g|png|webp|arw)$/i.test(file.name)){
   tell("Unsupported file. Use a JPG, PNG, WebP or Sony ARW.",true);return;
  }
  const token=request,raw=/\.arw$/i.test(file.name);
  tell(raw?"Extracting embedded RAW preview…":"Opening "+file.name+"…");
  let candidates;
  try {
   candidates=raw?ARWPreview.extract(await file.arrayBuffer()).map(x=>x.blob):[file];
  } catch(e) {
   if(token===request)tell(raw?(e.message||"Could not extract an ARW preview."):"Could not open this file.",true);
   return;
  }
  if(token!==request)return;
  function tryCandidate(index){
  if(token!==request)return;
  if(index>=candidates.length){tell(raw?"No embedded ARW preview could be decoded.":"This image could not be decoded. Try a valid JPG, PNG or WebP.",true);return;}
  let url;try{url=URL.createObjectURL(candidates[index]);}catch{tell("Could not open this file.",true);return;}
  pendingURL=url;const img=new Image();
  img.onload=()=>{
   if(token!==request)return;
   if(!img.naturalWidth||!img.naturalHeight){fail();return;}
   if(currentURL)URL.revokeObjectURL(currentURL);
   currentURL=url;pendingURL=null;
   preview.src=url;preview.hidden=false;prompt.hidden=true;
   clear.disabled=false;name.textContent=file.name;name.title=file.name;
   dimensions.textContent=img.naturalWidth.toLocaleString()+" × "+img.naturalHeight.toLocaleString()+" px";
   tell(raw?"ARW embedded JPEG preview loaded. Original RAW unchanged.":"Photo loaded. Original file unchanged.");
   document.dispatchEvent(new CustomEvent("psapp:photo-loaded",{detail:{image:img}}));
  };
  function fail(){if(token!==request)return;URL.revokeObjectURL(url);pendingURL=null;tryCandidate(index+1);}
  img.onerror=fail;img.src=url;
  }
  tryCandidate(0);
 }
 function reset(){
  cancelPending();
  preview.removeAttribute("src");preview.hidden=true;prompt.hidden=false;
  if(currentURL){URL.revokeObjectURL(currentURL);currentURL=null;}
  picker.value="";clear.disabled=true;name.textContent="No photograph loaded";name.removeAttribute("title");dimensions.textContent="";
  tell("Photos stay on this device.");
  document.dispatchEvent(new CustomEvent("psapp:photo-cleared"));
 }
 open.addEventListener("click",()=>picker.click());
 choose.addEventListener("click",()=>picker.click());
 clear.addEventListener("click",reset);
 picker.addEventListener("change",()=>{loadPhoto(picker.files[0]);picker.value="";});
 stage.addEventListener("dragenter",e=>{e.preventDefault();dragDepth++;stage.classList.add("dragging");});
 stage.addEventListener("dragover",e=>{e.preventDefault();e.dataTransfer.dropEffect="copy";});
 stage.addEventListener("dragleave",e=>{e.preventDefault();dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)stage.classList.remove("dragging");});
 stage.addEventListener("drop",e=>{e.preventDefault();dragDepth=0;stage.classList.remove("dragging");const files=e.dataTransfer.files;if(files.length>1){tell("Drop one photo at a time.",true);return;}loadPhoto(files[0]);});
 document.addEventListener("dragover",e=>{if(e.dataTransfer&&Array.from(e.dataTransfer.types).includes("Files"))e.preventDefault();});
 document.addEventListener("drop",e=>{if(e.dataTransfer&&e.dataTransfer.files.length)e.preventDefault();});
})();
