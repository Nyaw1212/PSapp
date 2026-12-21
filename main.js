/* UI-only prototype. The preview art illustrates palette differences; LUT effects are not applied. */
const looks = [
  {name:"Original",category:"All",sky:"#4689c3",grass:"#589449",wall:"#ebebdf",shadow:"#555d63"},
  {name:"Cinematic",category:"Film",sky:"#3b678b",grass:"#5b6944",wall:"#e8dac1",shadow:"#293944"},
  {name:"Natural",category:"Landscape",sky:"#669ac2",grass:"#759358",wall:"#edece3",shadow:"#555e62"},
  {name:"Kodak Inspired",category:"Film",sky:"#839ea7",grass:"#81865c",wall:"#f0dfb5",shadow:"#675d4c"},
  {name:"Golden Hour",category:"Landscape",sky:"#b6a7a4",grass:"#929064",wall:"#f5d49c",shadow:"#786a5c"},
  {name:"Moody",category:"Film",sky:"#42576c",grass:"#4a5d50",wall:"#bfc1b3",shadow:"#2c3438"},
  {name:"Heritage",category:"Landscape",sky:"#829eab",grass:"#86876e",wall:"#e4d5bc",shadow:"#615e56"},
  {name:"Monochrome",category:"B&W",sky:"#8b8b8b",grass:"#666666",wall:"#dedede",shadow:"#363636"},
  {name:"Matte",category:"Film",sky:"#90a4ae",grass:"#788a77",wall:"#dfdacb",shadow:"#66655e"}
];
let category="All", selected="Cinematic";
const grid=document.getElementById("presets"),status=document.getElementById("status");
function art(look){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 130" aria-hidden="true"><rect width="110" height="130" fill="${look.sky}"/><path d="M0 27Q20 12 43 30T110 25V41Q75 30 45 50T0 47Z" fill="${look.wall}" opacity=".65"/><rect y="90" width="110" height="40" fill="${look.grass}"/><path d="M17 92V65H23V55H39V65H44V92M66 92V65H71V55H87V65H93V92M42 78H70V92H42Z" fill="${look.wall}"/><path d="M31 72V83M79 72V83M51 81V92M61 81V92" stroke="${look.shadow}" stroke-width="4"/><ellipse cx="55" cy="102" rx="35" ry="10" fill="${look.wall}"/><path d="M55 102V14" stroke="${look.wall}" stroke-width="2"/><path d="M56 15L72 25L56 33Z" fill="${look.name==="Monochrome"?"#777":"#b54344"}"/><path d="M44 106H66L72 125H38Z" fill="${look.shadow}"/></svg>`;}
function render(){
 const q=document.getElementById("search").value.trim().toLowerCase();
 const shown=looks.filter(l=>(category==="All"||l.category===category)&&l.name.toLowerCase().includes(q));
 document.getElementById("count").textContent=`${shown.length} looks`;
 grid.replaceChildren();
 for(const look of shown){
  const button=document.createElement("button");button.type="button";
  button.className="preset"+(selected===look.name?" active":"");
  button.setAttribute("aria-pressed",String(selected===look.name));
  button.innerHTML=`<span class="thumb">${art(look)}</span><span class="preset-name"></span>`;
  button.querySelector(".preset-name").textContent=look.name;
  button.addEventListener("click",()=>{selected=look.name;status.textContent=`Selected ${look.name}. Preview rendering and applying LUTs are planned for Phase 2.`;render()});
  grid.appendChild(button);
 }
}
document.getElementById("search").addEventListener("input",render);
document.querySelectorAll(".category").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.category;document.querySelectorAll(".category").forEach(x=>x.classList.toggle("selected",x===b));render()}));
document.getElementById("amount").addEventListener("input",e=>document.getElementById("value").textContent=e.target.value+"%");
document.getElementById("reset").addEventListener("click",()=>{selected="Original";document.getElementById("amount").value=80;document.getElementById("value").textContent="80%";status.textContent="Selection reset. Photoshop document unchanged.";render()});
render();
