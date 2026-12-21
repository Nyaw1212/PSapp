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
 function loadPhoto(file){
  if(!file)return;
  cancelPending();
  if(!/\.(jpe?g|png|webp)$/i.test(file.name)){
   tell("Unsupported file. Use a JPG, PNG or WebP. Sony ARW files need to be exported first.",true);return;
  }
  const token=request;
  let url;try{url=URL.createObjectURL(file);}catch{tell("Could not open this file.",true);return;}
  pendingURL=url;const img=new Image();
  tell("Opening "+file.name+"…");
  img.onload=()=>{
   if(token!==request)return;
   if(!img.naturalWidth||!img.naturalHeight){fail();return;}
   if(currentURL)URL.revokeObjectURL(currentURL);
   currentURL=url;pendingURL=null;
   preview.src=url;preview.hidden=false;prompt.hidden=true;
   clear.disabled=false;name.textContent=file.name;name.title=file.name;
   dimensions.textContent=img.naturalWidth.toLocaleString()+" × "+img.naturalHeight.toLocaleString()+" px";
   tell("Photo loaded. Original file unchanged.");
  };
  function fail(){if(token!==request)return;URL.revokeObjectURL(url);pendingURL=null;tell("This image could not be decoded. Try a valid JPG, PNG or WebP.",true);}
  img.onerror=fail;img.src=url;
 }
 function reset(){
  cancelPending();
  preview.removeAttribute("src");preview.hidden=true;prompt.hidden=false;
  if(currentURL){URL.revokeObjectURL(currentURL);currentURL=null;}
  picker.value="";clear.disabled=true;name.textContent="No photograph loaded";name.removeAttribute("title");dimensions.textContent="";
  tell("Photos stay on this device.");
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
