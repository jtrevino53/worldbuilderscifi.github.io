"use strict";
const scenes = [
 {title:"The Doors of Christmas", label:"Christmas Eve", text:"Welcome to The Doors of Christmas. Come in. There's a place for you here.", alt:"The doors of a snowy Christmas manor open onto a warmly glowing entrance."},
 {title:"A Lifetime and a Beginning",label:"The first door",text:"For him, a lifetime of Christmas memories. For this little one, the very first.",alt:"A grandfather cradles his sleeping newborn grandchild beside the Christmas tree."},
 {title:"Coming Home",label:"The second door",text:"Sometimes, the greatest gift is simply having someone come home.",alt:"A mother embraces her adult son at a Christmas railway station."},
 {title:"The People We Remember",label:"The third door",text:"Those we have lost still have a place in our Christmas, and in our hearts.",alt:"An elderly widower hangs a treasured ornament beside his wedding photograph."},
 {title:"An Act of Kindness",label:"The fourth door",text:"A small act of kindness can remind someone that they haven't been forgotten.",alt:"A neighbor brings a Christmas meal to an older woman."},
 {title:"A Place at the Table",label:"The fifth door",text:"The spirit of Christmas lives wherever we make room for one another.",alt:"Two men share a meal and conversation in a welcoming community dining hall."},
 {title:"Across Generations",label:"The sixth door",text:"We may forget what was beneath the tree, but we'll remember who was around the table.",alt:"A multicultural family celebrates Christmas dinner together."},
 {title:"Peace on Earth",label:"The seventh door",text:"Of all the gifts we could wish for this Christmas, may the greatest be peace on Earth.",alt:"People of many backgrounds hold hands around an illuminated Christmas tree."},
 {title:"Our Christmas Wish",label:"The final door",text:"May the memories of Christmases past bring you comfort, the moments of Christmas present bring you joy, and the promise of Christmases yet to come fill your heart with hope. May there be peace on Earth and kindness in every heart.",alt:"A magnificent snowy garden lit with golden Christmas lights."}
];
const el = id => document.getElementById(id);
const film=el("film"), still=el("still"), music=el("music"), next=el("next"), back=el("back"), replay=el("replay"), notice=el("notice"), greeting=el("greeting"), canvas=el("sparkles");
let index=-1, playing=false, muted=false, revealed=false, frame=0, token=0;
const auto=el("auto"), pause=el("pause"), hint=el("mode-hint");
let autoMode=false, paused=false, advanceTimer=null;
const HOLD_MS=2200, FADE_MS=4500;
let musicEnded=false, fadeFrame=0;
function cancelFade(){cancelAnimationFrame(fadeFrame);fadeFrame=0;music.volume=1;musicEnded=false;}
function silenceMusic(){cancelAnimationFrame(fadeFrame);fadeFrame=0;music.pause();music.volume=0;}
function fadeMusic(){
  musicEnded=true;
  if(music.paused||document.hidden){silenceMusic();return;}
  const started=performance.now(), from=music.volume;
  function step(now){
    if(!musicEnded)return;
    const t=Math.max(0,Math.min(1,(now-started)/FADE_MS));
    music.volume=from*(1-t);
    if(t<1)fadeFrame=requestAnimationFrame(step);else silenceMusic();
  }
  fadeFrame=requestAnimationFrame(step);
}
function cancelAdvance(){if(advanceTimer!==null){clearTimeout(advanceTimer);advanceTimer=null;}}
function controls(){
  const atHome=index<0, continuous=autoMode&&!atHome, error=!!notice.textContent;
  auto.classList.toggle("hidden",!atHome);
  next.parentElement.classList.toggle("entrance-choices",atHome);
  back.classList.toggle("hidden",atHome||continuous);
  replay.classList.toggle("hidden",atHome||continuous);
  next.classList.toggle("hidden",continuous&&!error);
  pause.classList.toggle("hidden",!continuous||error);
  hint.classList.toggle("hidden",!atHome);
  pause.textContent=paused?"▶ Resume journey":"Ⅱ Pause journey";
}
function scheduleAdvance(){
  cancelAdvance();
  if(!autoMode||paused||document.hidden||playing||index<0||index>=8||notice.textContent)return;
  const own=token;
  advanceTimer=setTimeout(()=>{advanceTimer=null;if(own===token&&autoMode&&!paused&&!document.hidden&&!playing)playScene(index+1);},HOLD_MS);
}
function begin(continuous){autoMode=continuous;paused=false;playScene(0);}
function togglePause(){
  if(!autoMode)return;
  paused=!paused;
  if(paused){cancelAdvance();music.pause();film.pause();}
  else if(!document.hidden){startMusic();if(playing)resumeFilm(token);else scheduleAdvance();}
  controls();
}
const file=(name,i,ext)=>"assets/"+name+"-"+String(i+1).padStart(2,"0")+"."+ext;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const dots=scenes.map(()=>{const d=document.createElement("span");d.className="dot";d.setAttribute("aria-hidden","true");el("progress").append(d);return d;});
function progress(){dots.forEach((d,i)=>{d.classList.toggle("done",i<index);d.classList.toggle("active",i===Math.max(0,index));});el("progress").setAttribute("aria-label",index<0?"Before the entrance":(index+1)+" of "+scenes.length+" moments");}
function button(text){next.textContent=text;const arrow=document.createElement("span");arrow.setAttribute("aria-hidden","true");arrow.textContent=text==="Begin again"?" ↻":" →";next.append(arrow);}
function clearGreeting(){revealed=false;cancelAnimationFrame(frame);canvas.classList.add("hidden");greeting.classList.add("hidden");greeting.classList.remove("show");el("signature").classList.add("hidden");}
function setSound(){film.muted=muted;music.muted=muted;el("sound").setAttribute("aria-pressed",String(muted));el("sound").setAttribute("aria-label",muted?"Unmute sound":"Mute sound");el("sound").querySelector("span").textContent=muted?"Sound off":"Sound on";}
function startMusic(){if(!musicEnded&&!paused&&!document.hidden&&music.paused)music.play().catch(()=>{});}
function home(){token++;cancelAdvance();cancelFade();autoMode=false;paused=false;music.pause();music.currentTime=0;film.pause();film.removeAttribute("src");film.load();film.classList.add("hidden");still.classList.remove("hidden");still.src="assets/entrance.webp";still.alt="Snowy manor entrance with Christmas wreaths and warm lights";el("loading").classList.add("hidden");clearGreeting();index=-1;playing=false;el("eyebrow").textContent="Christmas Eve";el("scene-title").textContent="The Doors of Christmas";el("caption").textContent="Come in. There's a place for you here.";back.disabled=true;replay.disabled=true;next.disabled=false;button("Explore at your own pace");notice.textContent="";progress();controls();}
function showFinal(){if(revealed||index!==8)return;revealed=true;greeting.classList.remove("hidden");el("signature").classList.remove("hidden");if(reduced){greeting.classList.add("show");return;}
  canvas.classList.remove("hidden");const box=el("stage").getBoundingClientRect(),w=Math.max(1,Math.floor(box.width)),h=Math.max(1,Math.floor(box.height));canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d");const buffer=document.createElement("canvas");buffer.width=w;buffer.height=h;const b=buffer.getContext("2d");
  b.font="italic "+Math.min(w*.075,70)+"px Georgia";b.textAlign="center";b.textBaseline="middle";b.fillText("Merry Christmas",w/2,h*.202);
  const rgba=b.getImageData(0,0,w,h).data, pts=[], step=Math.max(3,Math.round(w/300));for(let y=0;y<h*.36;y+=step)for(let x=0;x<w;x+=step)if(rgba[(y*w+x)*4+3]>145)pts.push({x,y,sx:w*(.12+Math.random()*.76),sy:h*(.08+Math.random()*.65),r:.7+Math.random()*1.1});
  const started=performance.now();function draw(now){if(index!==8)return;let t=Math.min(1,(now-started)/2400),smooth=1-Math.pow(1-t,3);ctx.clearRect(0,0,w,h);ctx.fillStyle="#ffe6aa";ctx.shadowBlur=5;ctx.shadowColor="#ffd17a";ctx.globalAlpha=t>.77?Math.max(0,(1-t)/.23):.85;for(const p of pts){ctx.beginPath();ctx.arc(p.sx+(p.x-p.sx)*smooth,p.sy+(p.y-p.sy)*smooth,p.r,0,Math.PI*2);ctx.fill();}if(t>.6)greeting.classList.add("show");if(t<1)frame=requestAnimationFrame(draw);else canvas.classList.add("hidden");}frame=requestAnimationFrame(draw);
}
function finish(){if(!playing||index<0)return;playing=false;el("loading").classList.add("hidden");still.alt=scenes[index].alt;const own=token;still.onload=()=>{if(!playing&&token===own){still.classList.remove("hidden");film.classList.add("hidden");}};still.src=file("end",index,"webp");if(still.complete&&still.naturalWidth)still.onload();if(index===8)showFinal();next.disabled=false;back.disabled=false;replay.disabled=false;button(index===8?"Begin again":index===7?"Open the final door":index===0?"Step inside":"Continue");notice.textContent="";progress();if(index===8){autoMode=false;paused=false;fadeMusic();}controls();scheduleAdvance();}
async function playScene(i){cancelAdvance();cancelFade();const own=++token;film.pause();clearGreeting();index=i;playing=true;el("loading").classList.remove("hidden");notice.textContent="";still.onload=null;still.src=i===0?"assets/entrance.webp":file("start",i,"webp");still.alt=scenes[i].alt;still.classList.remove("hidden");film.classList.add("hidden");el("eyebrow").textContent=scenes[i].label;el("scene-title").textContent=scenes[i].title;el("caption").textContent=scenes[i].text;back.disabled=false;replay.disabled=true;next.disabled=true;button("Playing…");progress();controls();
  film.src=file("scene",i,"mp4");film.muted=muted;film.setAttribute("aria-label",scenes[i].alt);
  startMusic();await resumeFilm(own);
}
async function resumeFilm(own){
  if(paused||document.hidden||own!==token)return;
  try{
    await film.play();
    if(own!==token||paused||document.hidden)return;
    film.classList.remove("hidden");still.classList.add("hidden");el("loading").classList.add("hidden");
  }catch(e){
    if(own!==token||paused||document.hidden||!playing)return;
    playing=false;cancelAdvance();el("loading").classList.add("hidden");next.disabled=false;button("Play scene");
    notice.textContent="Tap Play scene to begin, or check your connection.";replay.disabled=false;controls();
  }
}
film.addEventListener("timeupdate",()=>{if(index===8&&film.currentTime>=9.5)showFinal();});
film.addEventListener("ended",finish);
film.addEventListener("error",()=>{if(!playing)return;playing=false;el("loading").classList.add("hidden");notice.textContent="The scene could not load. Please try Play scene.";replay.disabled=false;next.disabled=false;button("Play scene");cancelAdvance();controls();});
next.addEventListener("click",()=>{if(index<0){begin(false);return;}if(notice.textContent){paused=false;playScene(index);return;}if(index===8){home();return;}playScene(index+1);});
auto.addEventListener("click",()=>begin(true));
pause.addEventListener("click",togglePause);
back.addEventListener("click",()=>{if(index<=0){home();return;}playScene(index-1);});
replay.addEventListener("click",()=>{if(index>=0)playScene(index);});
el("sound").addEventListener("click",()=>{muted=!muted;setSound();if(index>=0&&!muted)startMusic();});
document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAdvance();if(musicEnded)silenceMusic();else music.pause();film.pause();}else if(index>=0&&!paused){startMusic();if(playing)resumeFilm(token);else scheduleAdvance();}});
progress();setSound();controls();
