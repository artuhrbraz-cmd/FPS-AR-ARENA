const $=id=>document.getElementById(id);
let audioContext=null,audioMaster=null,audioSfxGain=null,audioMusicGain=null,musicNodes=[],musicStarted=false,musicTimer=null,shotNoiseBuffer=null;
function audioReady(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  if(!audioContext){audioContext=new C();audioMaster=audioContext.createGain();audioSfxGain=audioContext.createGain();audioMusicGain=audioContext.createGain();audioSfxGain.connect(audioMaster);audioMusicGain.connect(audioMaster);audioMaster.connect(audioContext.destination);}
  if(!shotNoiseBuffer){const size=Math.floor(audioContext.sampleRate*.12);shotNoiseBuffer=audioContext.createBuffer(1,size,audioContext.sampleRate);const data=shotNoiseBuffer.getChannelData(0);for(let i=0;i<size;i++)data[i]=(Math.random()*2-1)*(1-i/size);}
  if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  applyAudioVolumes();return audioContext;
 }catch(e){return null;}
}
function readVolume(id,key,fallback){const el=$(id),stored=localStorage.getItem(key),raw=el?el.value:(stored??fallback);return Math.max(0,Math.min(100,Number(raw)||0))/100;}
function applyAudioVolumes(){
 if(!audioContext||!audioMaster)return;
 const music=readVolume('musicVolume','fpsar_music_volume',35),sfx=readVolume('sfxVolume','fpsar_sfx_volume',75),effectsEnabled=$('soundToggle')?.checked!==false,now=audioContext.currentTime;
 audioMaster.gain.setTargetAtTime(1.08,now,.035);
 audioMusicGain.gain.setTargetAtTime(music*2.15,now,.035);
 audioSfxGain.gain.setTargetAtTime(effectsEnabled?sfx*1.95:0,now,.035);
}
function tone(freq,duration,type='sine',volume=.12,slide=0){
 const c=audioReady();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);
 if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),c.currentTime+duration);
 g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(volume,c.currentTime+.012);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);
 o.connect(g);g.connect(audioSfxGain);o.start();o.stop(c.currentTime+duration+.03);
}
function noise(duration,volume,filterFreq){
 const c=audioReady();if(!c)return;const n=Math.floor(c.sampleRate*duration),buf=c.createBuffer(1,n,c.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);
 const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=filterFreq;g.gain.setValueAtTime(volume,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);
 src.connect(f);f.connect(g);g.connect(audioSfxGain);src.start();
}
function mechClick(){
 const c=audioReady();if(!c)return;const t=c.currentTime;
 const hit=(freq,at,dur,vol,type='square')=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,t+at);o.frequency.exponentialRampToValueAtTime(Math.max(35,freq*.48),t+at+dur);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.004);g.gain.exponentialRampToValueAtTime(.0001,t+at+dur);o.connect(g);g.connect(audioSfxGain);o.start(t+at);o.stop(t+at+dur+.01);};
 hit(1150,0,.025,.09);hit(420,.025,.055,.11,'triangle');noise(.045,.055,2400);
}
function playShotSound(){
 const c=audioReady();if(!c||!shotNoiseBuffer)return;
 const now=c.currentTime,src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
 src.buffer=shotNoiseBuffer;filter.type='lowpass';filter.frequency.setValueAtTime(2100,now);
 gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.42,now+.004);gain.gain.exponentialRampToValueAtTime(.0001,now+.12);
 src.connect(filter);filter.connect(gain);gain.connect(audioSfxGain);src.start(now);
 const osc=c.createOscillator(),og=c.createGain();osc.type='triangle';osc.frequency.setValueAtTime(82,now);osc.frequency.exponentialRampToValueAtTime(38,now+.11);
 og.gain.setValueAtTime(.0001,now);og.gain.linearRampToValueAtTime(.19,now+.004);og.gain.exponentialRampToValueAtTime(.0001,now+.12);
 osc.connect(og);og.connect(audioSfxGain);osc.start(now);osc.stop(now+.13);
}
function playSfx(kind){
 if(!$('soundToggle')?.checked)return;
 if(kind==='tap')mechClick();
 else if(kind==='shot')playShotSound();
 else if(kind==='reload'){
  // Recarga com impacto grave inspirado na textura do disparo, mas mais curto e abafado.
  const c=audioReady();if(!c)return;const t=c.currentTime;
  const hit=(delay,duration,volume,cutoff,pitch)=>{
   const at=t+delay,n=Math.floor(c.sampleRate*duration),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<n;i++){const x=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-x,2.1);}
   const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
   src.buffer=buf;f.type='lowpass';f.frequency.value=cutoff;f.Q.value=.8;
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.003);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
   src.connect(f);f.connect(g);g.connect(audioSfxGain);src.start(at);
   const o=c.createOscillator(),og=c.createGain();o.type='triangle';o.frequency.setValueAtTime(pitch,at);o.frequency.exponentialRampToValueAtTime(Math.max(42,pitch*.52),at+duration);
   og.gain.setValueAtTime(.0001,at);og.gain.exponentialRampToValueAtTime(volume*.72,at+.005);og.gain.exponentialRampToValueAtTime(.0001,at+duration);
   o.connect(og);og.connect(audioSfxGain);o.start(at);o.stop(at+duration+.015);
  };
  // Primeiro movimento: batida abafada e curta.
  hit(0,.13,.27,1650,105);
  // Encaixe do carregador: impacto mais cheio, sem imitar o estampido do tiro.
  hit(.48,.17,.34,1250,88);
  // Travamento final: clique seco e agudo, bem mais discreto que o disparo.
  hit(.92,.09,.16,2850,360);
 }

}

function playCasingDrop(){
 const c=audioReady();if(!c||!$('soundToggle')?.checked)return;const start=c.currentTime+.60;
 const strike=(at,freq,vol,dur)=>{const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(freq,start+at);o.frequency.exponentialRampToValueAtTime(Math.max(150,freq*.48),start+at+dur);filter.type='highpass';filter.frequency.value=1050;g.gain.setValueAtTime(.0001,start+at);g.gain.exponentialRampToValueAtTime(vol,start+at+.003);g.gain.exponentialRampToValueAtTime(.0001,start+at+dur);o.connect(filter);filter.connect(g);g.connect(audioSfxGain);o.start(start+at);o.stop(start+at+dur+.02);};
 strike(0,1650,.12,.05);strike(.12,980,.075,.07);strike(.27,690,.045,.09);
 const n=Math.floor(c.sampleRate*.09),buf=c.createBuffer(1,n,c.sampleRate),data=buf.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=2200;f.Q.value=1.7;g.gain.value=.026;g.gain.exponentialRampToValueAtTime(.0001,start+.09);src.connect(f);f.connect(g);g.connect(audioSfxGain);src.start(start+.01);
}
function startMenuMusic(){
 if(musicStarted)return;const c=audioReady();if(!c)return;musicStarted=true;
 // Original high-intensity cinematic combat score, generated locally with Web Audio.
 const master=c.createGain();master.gain.value=.78;master.connect(audioMusicGain);musicNodes.push(master);
 const bass=c.createOscillator(),bassGain=c.createGain(),bassFilter=c.createBiquadFilter();bass.type='sawtooth';bass.frequency.value=55;bassFilter.type='lowpass';bassFilter.frequency.value=145;bassGain.gain.value=.11;bass.connect(bassFilter);bassFilter.connect(bassGain);bassGain.connect(master);bass.start();musicNodes.push(bass,bassGain,bassFilter);
 const pad1=c.createOscillator(),pad2=c.createOscillator(),padGain=c.createGain(),padFilter=c.createBiquadFilter();pad1.type='sawtooth';pad2.type='triangle';pad1.frequency.value=110;pad2.frequency.value=164.81;padFilter.type='lowpass';padFilter.frequency.value=430;padGain.gain.value=.075;pad1.connect(padFilter);pad2.connect(padFilter);padFilter.connect(padGain);padGain.connect(master);pad1.start();pad2.start();musicNodes.push(pad1,pad2,padGain,padFilter);
 const lead=c.createOscillator(),leadGain=c.createGain(),leadFilter=c.createBiquadFilter();lead.type='sawtooth';lead.frequency.value=220;leadFilter.type='lowpass';leadFilter.frequency.value=850;leadGain.gain.value=.0001;lead.connect(leadFilter);leadFilter.connect(leadGain);leadGain.connect(master);lead.start();musicNodes.push(lead,leadGain,leadFilter);
 const chord=[110,130.81,146.83,98,110,164.81,146.83,130.81],riff=[220,261.63,293.66,220,196,220,329.63,293.66,261.63,220,196,174.61,196,220,261.63,293.66];let step=0,beat=0;
 const hit=(freq,dur,vol,type='sine',filterType='lowpass')=>{const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(35,freq*.42),t+dur);f.type=filterType;f.frequency.value=filterType==='lowpass'?2200:130;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);};
 const drum=(vol,bright)=>{const n=Math.floor(c.sampleRate*.13),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=bright?2600:180;g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.13);src.connect(f);f.connect(g);g.connect(master);src.start();};
 musicTimer=setInterval(()=>{if(!audioContext||!musicStarted)return;const now=c.currentTime;const b=beat++%16;
 bass.frequency.setTargetAtTime([55,55,65.41,55,73.42,65.41,55,49][b%8],now,.025);
 lead.frequency.setTargetAtTime(riff[step++%riff.length],now,.018);leadGain.gain.cancelScheduledValues(now);leadGain.gain.setTargetAtTime(b%4===0?.055:.027,now,.012);leadGain.gain.setTargetAtTime(.0001,now+.17,.045);
 if(b%4===0){hit(48,.24,.20,'sine');drum(.23,false);hit(110,.12,.065,'triangle');}
 else if(b%4===2){drum(.09,true);hit(185,.08,.035,'triangle');}
 else if(b%2===1){drum(.035,true);}
 if(b%8===0){const root=chord[Math.floor(b/2)%chord.length];hit(root*2,.34,.09,'sawtooth');hit(root*3,.27,.045,'triangle');}
 },185);
}
function stopMenuMusic(){
 if(!musicStarted)return;if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
 musicNodes.forEach(n=>{try{if(n.stop)n.stop();n.disconnect();}catch(e){}});musicNodes=[];musicStarted=false;
}
// Menu inicial: arma em movimento sutil e fumaça contínua, sem sistema de disparos.
(()=>{const weapon=$('promoWeapon');if(weapon&&!weapon.querySelector('.menu-muzzle-smoke')){const smoke=document.createElement('span');smoke.className='menu-muzzle-smoke';smoke.setAttribute('aria-hidden','true');weapon.appendChild(smoke);}})();

const screens=[...document.querySelectorAll('.screen')];
function shareGame(){const payload={title:'FPS AR ARENA',text:'🎯 A batalha está no seu ambiente! Entre na arena e teste o FPS AR ARENA direto pelo celular:',url:location.origin+'/'};if(navigator.share){navigator.share(payload).catch(()=>{});}else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(payload.text+' '+payload.url).then(()=>toast('LINK COPIADO PARA COMPARTILHAR')).catch(()=>{});}else{prompt('Copie o link do FPS AR ARENA:',payload.url);}}
$('promoPlay')?.addEventListener('click',e=>{e.preventDefault();const b=e.currentTarget;if(b._opening)return;b._opening=true;b.disabled=true;setTimeout(()=>{b.disabled=false;b._opening=false;show('modes');},370);});$('promoShare')?.addEventListener('click',shareGame);
function show(id){updateOrientationNotice();screens.forEach(s=>s.classList.toggle('active',s.id===id));document.body.classList.toggle('training-active',id==='training');if(id==='training')stopMenuMusic();else startMenuMusic();}
async function immersive(){const root=document.documentElement;try{if(!document.fullscreenElement&&root.requestFullscreen){await root.requestFullscreen({navigationUI:'hide'});}}catch(e){}try{if(screen.orientation?.lock)await screen.orientation.lock('landscape');}catch(e){}updateOrientationNotice();}
function updateOrientationNotice(){const notice=$('orientationNotice');if(!notice)return;const portrait=window.matchMedia?.('(orientation: portrait)').matches??(window.innerHeight>window.innerWidth);notice.setAttribute('aria-hidden',portrait?'false':'true');document.body.classList.toggle('portrait-device',portrait);}
window.addEventListener('resize',updateOrientationNotice,{passive:true});window.addEventListener('orientationchange',updateOrientationNotice,{passive:true});document.addEventListener('DOMContentLoaded',updateOrientationNotice);updateOrientationNotice();
document.addEventListener('click',e=>{if(e.target.closest('button'))immersive();});
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.page)));
document.querySelectorAll('.back').forEach(b=>b.addEventListener('click',()=>show(b.dataset.page)));
$('playBtn').onclick=e=>{e.preventDefault();const b=e.currentTarget;if(b._opening)return;b._opening=true;b.disabled=true;setTimeout(()=>{b.disabled=false;b._opening=false;show('modes');},370);};
let activeRoom='';
function createRoom(){activeRoom='AR'+Math.random().toString(36).slice(2,7).toUpperCase();$('roomCode').textContent=activeRoom;$('roomNote').textContent='Sala demonstrativa: o código é gerado nesta interface, mas ainda não conecta outro aparelho. O serviço multiplayer será ligado na próxima etapa.';show('create');}
$('createRoom').onclick=createRoom;$('joinRoom').onclick=()=>show('join');
$('joinSubmit').onclick=()=>{$('joinNotice').textContent='A conexão online ainda não está ativa. O código digitado não será usado para entrar em uma partida nesta versão.';};
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(activeRoom);$('copyCode').textContent='CÓDIGO COPIADO';}catch(e){$('roomNote').textContent='Seu código é '+activeRoom+'. Selecione e copie o código acima.';}};
$('shareInvite').onclick=async()=>{const url=location.origin+location.pathname+'?room='+encodeURIComponent(activeRoom);try{if(navigator.share)await navigator.share({title:'Convite FPS AR ARENA',text:'Entre na minha sala: '+activeRoom,url});else{await navigator.clipboard.writeText(url);$('roomNote').textContent='Link de convite copiado. A conexão multiplayer será ativada em breve.';}}catch(e){}};
$('exitMenu').onclick=$('exitTop').onclick=()=>{$('exitDialog').hidden=false;};$('continueBtn').onclick=()=>$('exitDialog').hidden=true;
$('exitGameBtn').onclick=()=>{try{window.close();}catch(e){}setTimeout(()=>{if(!document.hidden){const p=$('exitDialog').querySelector('p');p.textContent='O navegador não permite que o jogo feche a aba automaticamente. Para sair, use o botão Voltar do celular ou feche esta aba no navegador.';$('exitGameBtn').textContent='ENTENDI';$('exitGameBtn').onclick=()=>$('exitDialog').hidden=true;}},180);};
$('soundToggle').onchange=e=>{localStorage.setItem('fpsar_sound',e.target.checked?'1':'0');audioReady();applyAudioVolumes();};
function setVolume(which,value){
 const v=Math.max(0,Math.min(100,Number(value)||0)),music=which==='music';
 localStorage.setItem(music?'fpsar_music_volume':'fpsar_sfx_volume',String(v));
 const slider=$(music?'musicVolume':'sfxVolume'),label=$(music?'musicVolumeValue':'sfxVolumeValue');
 if(slider){slider.value=String(v);slider.style.setProperty('--volume-progress',v+'%');}if(label)label.textContent=v+'%';
 audioReady();applyAudioVolumes();
}
$('musicVolume').addEventListener('input',e=>setVolume('music',e.target.value));
$('musicVolume').addEventListener('change',e=>setVolume('music',e.target.value));
$('sfxVolume').addEventListener('input',e=>setVolume('sfx',e.target.value));
$('sfxVolume').addEventListener('change',e=>setVolume('sfx',e.target.value));
$('vibrationToggle').onchange=e=>localStorage.setItem('fpsar_vibration',e.target.checked?'1':'0');
$('quality').onchange=e=>localStorage.setItem('fpsar_quality',e.target.value);
try{$('soundToggle').checked=localStorage.getItem('fpsar_sound')!=='0';$('vibrationToggle').checked=localStorage.getItem('fpsar_vibration')!=='0';const mv=localStorage.getItem('fpsar_music_volume'),sv=localStorage.getItem('fpsar_sfx_volume');if(mv!==null)$('musicVolume').value=mv;if(sv!==null)$('sfxVolume').value=sv;$('musicVolumeValue').textContent=$('musicVolume').value+'%';$('sfxVolumeValue').textContent=$('sfxVolume').value+'%';$('musicVolume').style.setProperty('--volume-progress',$('musicVolume').value+'%');$('sfxVolume').style.setProperty('--volume-progress',$('sfxVolume').value+'%');const savedQuality=localStorage.getItem('fpsar_quality');if(savedQuality)$('quality').value=savedQuality;}catch(e){}
if(location.search.includes('room=')){const code=new URLSearchParams(location.search).get('room');$('joinCode').value=(code||'').toUpperCase();show('join');}
let cameraStream=null,ammo=30,reserveMags=10,reloading=false,reloadTimer=null,trainingRequestActive=false,toastTimer,deviceTilt={gamma:0,beta:0,yaw:0},tiltReady=false,baseAlpha=null;
function toast(msg){const el=$('trainingToast');el.textContent=msg;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),1500);}
async function enterTraining(){
 if(trainingRequestActive)return;
 trainingRequestActive=true;immersive();show('training');
 $('cameraStatus').textContent='ABRINDO CÂMERA · MODO LEVE';
 $('presenceStatus').textContent='DETECTOR DESLIGADO · MODO DESEMPENHO';
 stopPresenceDetection();
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('Câmera indisponível. Abra o jogo em HTTPS no Chrome.');
  const quality=$('quality')?.value||'DESEMPENHO';
  const profiles=quality==='ALTA'?{width:640,height:480,fps:24}:quality==='ECONOMIA'?{width:320,height:240,fps:15}:{width:480,height:360,fps:20};
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:profiles.width,max:profiles.width},height:{ideal:profiles.height,max:profiles.height},frameRate:{ideal:profiles.fps,max:profiles.fps}}});
  if(!$('training')?.classList.contains('active')){stream.getTracks().forEach(t=>t.stop());return;}
  cameraStream=stream;$('trainingCamera').srcObject=stream;
  await $('trainingCamera').play();
  $('cameraStatus').textContent='CÂMERA ATIVA · '+profiles.width+'×'+profiles.height;
  if(bombMode){$('presenceStatus').textContent='RECONHECIMENTO DE CORES ATIVO';}
  clearTimeout(targetRespawnTimer);targetHp=100;targetScore=0;targetActive=false;
  $('trainingTarget')?.classList.add('defeated');
  if($('trainingTargetHp'))$('trainingTargetHp').textContent='MODO TESTE';
 }catch(err){
  $('cameraStatus').textContent='CÂMERA NÃO DISPONÍVEL';
  toast(err.name==='NotAllowedError'?'Permita o acesso à câmera para jogar.':(err.message||'Não foi possível abrir a câmera.'));
 }finally{trainingRequestActive=false;}
}
$('trainingBtn').onclick=enterTraining;
function stopTraining(){
 bombMode=false;clearInterval(bombClock);clearTimeout(bombScanTimer);stopBombDisarmHold();document.body.classList.remove('bomb-briefing-active','bomb-mode-active');$('bombBriefing').hidden=true;$('bombMissionHud').hidden=true;$('bombResult').hidden=true;$('disarmBtn').hidden=true;$('bombOutlineDisarm').hidden=true;$('bombOutlineDestroy').hidden=true;
 stopAutoFire();stopPresenceDetection();setTacticalVision(false);
 clearTimeout(targetRespawnTimer);clearTimeout(reloadTimer);reloading=false;targetActive=false;
 if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;}
 $('trainingCamera').pause();$('trainingCamera').srcObject=null;
 $('casingLayer').replaceChildren();$('impactLayer').replaceChildren();
 $('trainingTarget')?.classList.add('defeated');show('home');
}
$('trainingBack').onclick=stopTraining;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopAutoFire();stopPresenceDetection();$('trainingCamera')?.pause();}
 else if($('training')?.classList.contains('active')&&cameraStream?.active){
  $('trainingCamera')?.play().catch(()=>{});
  $('presenceStatus').textContent='DETECTOR DESLIGADO · MODO DESEMPENHO';
 }
});
function updateAmmo(){$('ammoCount').innerHTML=ammo+' <i>/ '+reserveMags+' PENTES</i>';}
function showBulletImpact(){const layer=$('impactLayer');if(!layer)return;while(layer.childElementCount>=8)layer.firstElementChild.remove();const mark=document.createElement('span');mark.className='bullet-impact';const x=Math.max(8,Math.min(92,50-((deviceTilt.yaw||deviceTilt.gamma||0)*.72)));const y=Math.max(8,Math.min(92,50+(deviceTilt.beta||0)*.42));mark.style.left=x+'%';mark.style.top=y+'%';layer.appendChild(mark);mark.addEventListener('animationend',()=>mark.remove(),{once:true});}
let flashAnimation=null,lastShotRayShape=-1;
const shotRayShapes=[
 'polygon(50% 0,57% 31%,88% 2%,70% 39%,100% 23%,76% 51%,98% 88%,62% 66%,69% 100%,49% 73%,21% 100%,37% 64%,0 80%,28% 49%,0 18%,39% 37%,16% 0,47% 33%)',
 'polygon(48% 0,63% 36%,76% 0,72% 42%,100% 34%,70% 54%,94% 100%,57% 68%,51% 100%,43% 69%,8% 94%,31% 54%,0 42%,35% 42%,22% 4%,46% 34%)',
 'polygon(50% 0,54% 39%,96% 8%,69% 46%,100% 56%,68% 59%,86% 100%,53% 70%,34% 100%,39% 66%,0 91%,31% 53%,3% 24%,40% 40%,28% 0,49% 32%)',
 'polygon(52% 0,66% 29%,91% 0,72% 43%,100% 18%,74% 55%,100% 91%,61% 65%,76% 100%,48% 72%,16% 100%,35% 61%,0 70%,29% 47%,0 12%,42% 35%,31% 0,49% 31%)',
 'polygon(50% 0,59% 38%,100% 0,70% 47%,96% 40%,72% 57%,100% 100%,57% 68%,46% 100%,42% 68%,0 100%,29% 54%,0 35%,37% 42%,18% 0,48% 33%)'
];
function showShotFlash(){
 const flash=$('shotFlash');if(!flash)return;
 let nextShape=Math.floor(Math.random()*shotRayShapes.length);
 if(shotRayShapes.length>1&&nextShape===lastShotRayShape)nextShape=(nextShape+1+Math.floor(Math.random()*(shotRayShapes.length-1)))%shotRayShapes.length;
 lastShotRayShape=nextShape;
 flash.style.setProperty('--shot-ray-shape',shotRayShapes[nextShape]);
 flash.style.setProperty('--shot-ray-rotation',(Math.round(Math.random()*36)-18)+'deg');
 if(flashAnimation)flashAnimation.cancel();
 if(flash.animate)flashAnimation=flash.animate(
  [{opacity:0,transform:'translate(-50%,-50%) scale(.25)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.12)',offset:.22},{opacity:0,transform:'translate(-50%,-50%) scale(.68)'}],
  {duration:125,easing:'ease-out'}
 );
 else{flash.classList.remove('active');flash.classList.add('active');}
}
function setTacticalVision(enabled){const screen=$('training');if(!screen)return;screen.classList.remove('night-vision');}

let autoFireTimer=null,weaponRecoilAnimation=null,shotCadenceTimer=null,shotsFired=0;

function ejectCasing(){const layer=$('casingLayer');if(!layer)return;while(layer.childElementCount>=5)layer.firstElementChild.remove();const shell=document.createElement('span');shell.className='spent-casing';const h=window.innerHeight;const dx=330+Math.random()*190;const fall=h*(.88+Math.random()*.24);const arc=-(95+Math.random()*55);const spin=(760+Math.random()*900)*(Math.random()<.5?-1:1);const variation=Math.random();const startX=49+Math.random()*4;const startY=73+Math.random()*6;shell.style.setProperty('--sx',startX+'%');shell.style.setProperty('--sy',startY+'%');shell.style.setProperty('--dx',dx.toFixed(1)+'px');shell.style.setProperty('--dx10',(dx*.12).toFixed(1)+'px');shell.style.setProperty('--dx35',(dx*.36).toFixed(1)+'px');shell.style.setProperty('--dx68',(dx*.72).toFixed(1)+'px');shell.style.setProperty('--dy',fall.toFixed(1)+'px');shell.style.setProperty('--dy10',(-22-variation*13).toFixed(1)+'px');shell.style.setProperty('--dy35',arc.toFixed(1)+'px');shell.style.setProperty('--dy68',(fall*.46).toFixed(1)+'px');shell.style.setProperty('--arc',arc.toFixed(1)+'px');shell.style.setProperty('--depth',(20+Math.random()*50).toFixed(1)+'px');shell.style.setProperty('--tilt',((Math.random()*70-35).toFixed(1))+'deg');shell.style.setProperty('--spin',spin.toFixed(1)+'deg');shell.style.setProperty('--scale35',(1.08+variation*.1).toFixed(2));shell.style.setProperty('--scale68',(1.04+variation*.12).toFixed(2));shell.style.setProperty('--end-scale',(0.82+variation*.2).toFixed(2));shell.style.setProperty('--flight',(.78+Math.random()*.16)+'s');layer.appendChild(shell);shell.addEventListener('animationend',()=>shell.remove(),{once:true});}
function fireOnce(){
 if(reloading)return false;
 if(ammo<=0){stopAutoFire();$('ammoState').textContent='SEM MUNIÇÃO · RECARREGUE';toast('PENTE VAZIO · RECARREGUE');return false;}
 ammo--;updateAmmo();
 const hitZone=targetActive?getVirtualHitZone():null;
 if(hitZone)window.registerTargetHit(hitZone.damage,hitZone.label);
 if(bombMode&&bombDetections.destroy&&bombTargets.destroy.done<BOMB_REQUIRED)bombShotHit();
 showShotFlash();playSfx('shot');shotsFired++;ejectCasing();
 $('ammoState').textContent=ammo===0?'PENTE VAZIO':'DISPARO';
 const weapon=$('trainingWeapon');
 if(weapon?.animate){
  if(weaponRecoilAnimation)weaponRecoilAnimation.cancel();
  // Recuo lateral para a direita, sem empurrar a arma para baixo.
  weaponRecoilAnimation=weapon.animate(
   [{translate:'0 0',rotate:'0deg'},{translate:'14px 1px',rotate:'1.1deg',offset:.3},{translate:'0 0',rotate:'0deg'}],
   {duration:175,easing:'cubic-bezier(.18,.72,.25,1)'}
  );
 }
 if(navigator.vibrate&&localStorage.getItem('fpsar_vibration')!=='0'&&shotsFired%4===1)navigator.vibrate(10);
 return true;
}
let autoFireActive=false;
function stopAutoFire(){
 autoFireActive=false;
 if(autoFireTimer){clearTimeout(autoFireTimer);autoFireTimer=null;}
 $('fireBtn').classList.remove('firing');
 if(ammo>0&&!reloading)$('ammoState').textContent='PRONTO';
}
function scheduleNextShot(){
 if(!autoFireActive||autoFireTimer)return;
 autoFireTimer=setTimeout(()=>{
  autoFireTimer=null;
  if(!autoFireActive)return;
  if(!fireOnce()){stopAutoFire();return;}
  scheduleNextShot();
 },110);
}
function startAutoFire(e){
 e.preventDefault();if(autoFireActive||reloading)return;
 try{$('fireBtn').setPointerCapture(e.pointerId);}catch(_){}
 autoFireActive=true;
 $('fireBtn').classList.add('firing');
 if(!fireOnce()){stopAutoFire();return;}
 scheduleNextShot();
}
$('fireBtn').addEventListener('pointerdown',startAutoFire);
['pointerup','pointercancel','lostpointercapture'].forEach(type=>$('fireBtn').addEventListener(type,stopAutoFire));
window.addEventListener('pointerup',stopAutoFire);window.addEventListener('blur',stopAutoFire);
$('reloadBtn').onclick=()=>{if(reloading||ammo===30)return;if(reserveMags<=0){reserveMags=10;toast('RESERVA DE TREINO REABASTECIDA');}reloading=true;stopAutoFire();$('ammoState').textContent='RECARREGANDO';$('reloadBtn').classList.add('reloading');const weapon=$('trainingWeapon');weapon.classList.remove('weapon-reload');void weapon.offsetWidth;weapon.classList.add('weapon-reload');playSfx('reload');clearTimeout(reloadTimer);reloadTimer=setTimeout(()=>{reserveMags--;ammo=30;reloading=false;$('reloadBtn').classList.remove('reloading');weapon.classList.remove('weapon-reload');updateAmmo();$('ammoState').textContent='PRONTO';toast('PENTE INSERIDO');},1500);};

/* v0.6.37 — instalação PWA integrada ao menu e aviso inicial */
let deferredInstallPrompt=null,installNoticeTimer=null;
const isInstalledApp=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
function updateInstallMenu(){
 const button=$('installMenu');if(!button)return;
 if(isInstalledApp()){button.querySelector('span:nth-child(2)').innerHTML='JOGO INSTALADO<small>FPS AR ARENA NO CELULAR</small>';button.querySelector('b').textContent='✓';button.disabled=true;button.classList.add('is-installed');}
}
function showInstallNotice(){
 if(isInstalledApp())return;
 const notice=$('installNotice');if(!notice)return;
 notice.hidden=false;requestAnimationFrame(()=>notice.classList.add('visible'));
}
function hideInstallNotice(){
 const notice=$('installNotice');if(!notice)return;
 notice.classList.remove('visible');setTimeout(()=>notice.hidden=true,220);
}
function showInstallHelp(){
 const help=$('installHelp');if(!help)return;
 $('installHelpText').textContent=isInstalledApp()?'O FPS AR ARENA já está instalado neste dispositivo.':'No Chrome, toque no menu ⋮ e escolha “Instalar aplicativo”. Se essa opção não aparecer, escolha “Adicionar à tela inicial”.';
 help.hidden=false;
}
async function installGame(){
 if(isInstalledApp()){updateInstallMenu();return;}
 if(deferredInstallPrompt){
  deferredInstallPrompt.prompt();
  try{const choice=await deferredInstallPrompt.userChoice;if(choice?.outcome==='accepted')hideInstallNotice();}catch(e){}
  deferredInstallPrompt=null;
 }else showInstallHelp();
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();deferredInstallPrompt=event;
 clearTimeout(installNoticeTimer);
 installNoticeTimer=setTimeout(showInstallNotice,1300);
});
window.addEventListener('appinstalled',()=>{
 deferredInstallPrompt=null;hideInstallNotice();updateInstallMenu();
});
$('installNow')?.addEventListener('click',installGame);
$('installClose')?.addEventListener('click',hideInstallNotice);
$('installMenu')?.addEventListener('click',installGame);
$('installHelpClose')?.addEventListener('click',()=>$('installHelp').hidden=true);
$('installHelpOk')?.addEventListener('click',()=>$('installHelp').hidden=true);
updateInstallMenu();
if(!isInstalledApp())installNoticeTimer=setTimeout(showInstallNotice,4200);

if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));

/* BUILD 0.6.128 — jogabilidade revisada, detecção tolerante e progresso estável */
let bombMode=false,bombColors={disarm:{id:'red',name:'VERMELHO',hex:'#ef3434',test:(r,g,b)=>r>125&&r>g*1.42&&r>b*1.35},destroy:{id:'yellow',name:'AMARELO',hex:'#ffd43b',test:(r,g,b)=>r>145&&g>125&&b<105&&Math.abs(r-g)<100}},bombScanTimer=null,bombScanBusy=false,bombDetections={disarm:null,destroy:null},bombHoldTimer=null,bombHoldActive=false,bombTargets={disarm:{done:0,progress:0,completed:[],current:null},destroy:{done:0,hp:100,completed:[],current:null}},bombTimeLeft=180,bombClock=null,bombCanvasContext=null;
const BOMB_REQUIRED=3;
function randomBombColors(){
 $('disarmSwatch').style.background=bombColors.disarm.hex;$('destroySwatch').style.background=bombColors.destroy.hex;
 $('disarmColorName').textContent=bombColors.disarm.name;$('destroyColorName').textContent=bombColors.destroy.name;
}
function openBombBriefing(){
 bombMode=false;clearInterval(bombClock);clearTimeout(bombScanTimer);stopBombDisarmHold();
 if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;}
 $('trainingCamera').pause();$('trainingCamera').srcObject=null;
 randomBombColors();$('bombBriefing').hidden=false;$('bombMissionHud').hidden=true;$('disarmBtn').hidden=true;$('bombResult').hidden=true;
 $('bombOutlineDisarm').hidden=true;$('bombOutlineDestroy').hidden=true;
 $('bombBriefing').classList.add('ready');show('training');document.body.classList.add('bomb-briefing-active');
 $('cameraStatus').textContent='MISSÃO PRONTA';$('presenceStatus').textContent='AGUARDANDO INÍCIO DA PARTIDA';
}
$('soloBombBtn')?.addEventListener('click',openBombBriefing);
async function startBombMatch(){
 $('bombBriefing').hidden=true;$('bombBriefing').classList.remove('ready');document.body.classList.remove('bomb-briefing-active');document.body.classList.add('bomb-mode-active');bombMode=true;
 bombTargets={disarm:{done:0,progress:0,completed:[],current:null,misses:0},destroy:{done:0,hp:100,completed:[],current:null,misses:0}};bombDetections={disarm:null,destroy:null};
 $('bombMilestone').hidden=true;clearTimeout(window.bombMilestoneTimer);bombTimeLeft=180;bombHoldActive=false;
 targetActive=false;clearInterval(bombClock);clearTimeout(bombScanTimer);
 ammo=30;reserveMags=10;updateAmmo();$('bombResult').hidden=true;$('bombMissionHud').hidden=false;
 $('bombMissionName').textContent='OPERAÇÃO CAÇA-BOMBAS';
 $('bombTimer').textContent='03:00';$('bombDetectionStatus').textContent='LOCALIZE AS BOMBAS NO AMBIENTE';
 $('bombProgressFill').style.width='0%';$('disarmBtn').hidden=true;$('disarmBtn').disabled=true;
 $('trainingTarget').classList.add('defeated');$('trainingTargetHp').textContent='MISSÃO SOLO';
 $('cameraStatus').textContent='INICIANDO CÂMERA';$('presenceStatus').textContent='BUSCANDO BOMBAS VERMELHAS E AMARELAS';
 $('trainingHudLeft')?.classList.add('bomb-hud-hidden');
 updateBombProgress();await enterTraining();
 if(!cameraStream?.active){bombMode=false;$('bombMissionHud').hidden=true;$('disarmBtn').hidden=true;$('bombDetectionStatus').textContent='CÂMERA NÃO INICIOU · VERIFIQUE A PERMISSÃO';toast('Não foi possível iniciar a câmera. Permita o acesso e tente novamente.');$('bombBriefing').hidden=false;document.body.classList.add('bomb-briefing-active');return;}
 $('cameraStatus').textContent='CÂMERA ATIVA · OPERAÇÃO CAÇA-BOMBAS';
 bombClock=setInterval(()=>{
  if(!bombMode)return;
  bombTimeLeft--;const mm=String(Math.floor(bombTimeLeft/60)).padStart(2,'0'),ss=String(bombTimeLeft%60).padStart(2,'0');
  $('bombTimer').textContent=mm+':'+ss;
  if(bombTimeLeft<=15){tone(1120,.075,'square',.085);setTimeout(()=>{if(bombMode)tone(850,.06,'square',.06);},260);}else tone(760,.045,'square',.045);
  if(bombTimeLeft<=0)finishBombMission(false,'O TEMPO ACABOU. Você não conseguiu neutralizar todas as bombas.');
 },1000);
 scanBombColor();
}
$('startBombMatch').onclick=startBombMatch;
function paintBombOutline(type,box,color){
 const el=$('bombOutline'+(type==='disarm'?'Disarm':'Destroy'));if(!el)return;
 if(!box||bombTargets[type].done>=BOMB_REQUIRED){el.hidden=true;return;}
 el.hidden=false;el.style.left=box.x+'%';el.style.top=box.y+'%';el.style.width=box.w+'%';el.style.height=box.h+'%';el.style.setProperty('--bomb-outline-color',color.hex);
 el.querySelector('span').textContent=(type==='disarm'?'DESARMAR · ':'DESTRUIR · ')+color.name;
}
function findColorComponents(data,w,h,color){
 const gw=w/2,gh=h/2,total=gw*gh,mask=new Uint8Array(total),seen=new Uint8Array(total);
 for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
  const i=((gy*2)*w+gx*2)*4,r=data[i],g=data[i+1],b=data[i+2];
  if(Math.max(r,g,b)-Math.min(r,g,b)>34&&color.test(r,g,b))mask[gy*gw+gx]=1;
 }
 const components=[],queue=new Int32Array(total);
 for(let p=0;p<total;p++){
  if(!mask[p]||seen[p])continue;
  let head=0,tail=0,minX=gw,minY=gh,maxX=0,maxY=0,count=0;
  queue[tail++]=p;seen[p]=1;
  while(head<tail){
   const q=queue[head++],x=q%gw,y=(q/gw)|0;count++;
   if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    if(!ox&&!oy)continue;const nx=x+ox,ny=y+oy;
    if(nx<0||nx>=gw||ny<0||ny>=gh)continue;
    const n=ny*gw+nx;if(mask[n]&&!seen[n]){seen[n]=1;queue[tail++]=n;}
   }
  }
  if(count>=5&&maxX-minX>=1&&maxY-minY>=1)components.push({
   x:minX*2/w*100,y:minY*2/h*100,w:(maxX-minX+1)*2/w*100,h:(maxY-minY+1)*2/h*100,
   cx:(minX+maxX+1)/gw/2,cy:(minY+maxY+1)/gh/2,area:count
  });
 }
 return components.sort((a,b)=>b.area-a.area);
}
function selectBombComponent(type,components){
 const state=bombTargets[type];if(state.done>=BOMB_REQUIRED)return null;
 const available=components.filter(c=>!(state.completed||[]).some(done=>Math.hypot(c.cx-done.cx,c.cy-done.cy)<.13));
 if(state.current){
  const same=available.find(c=>Math.hypot(c.cx-state.current.cx,c.cy-state.current.cy)<.20);
  if(same){state.current={cx:same.cx,cy:same.cy};return same;}
  state.current=null;
 }
 const target=available[0]||null;if(target)state.current={cx:target.cx,cy:target.cy};return target;
}
function scanBombColor(){
 if(!bombMode||!cameraStream?.active||bombScanBusy)return;bombScanBusy=true;
 try{
  const video=$('trainingCamera'),canvas=$('colorScanCanvas');
  if(video.readyState>=2){
   const w=160,h=90;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const ctx=bombCanvasContext||(bombCanvasContext=canvas.getContext('2d',{willReadFrequently:true}));
   ctx.drawImage(video,0,0,w,h);const data=ctx.getImageData(0,0,w,h).data;
   for(const type of ['disarm','destroy']){
    const state=bombTargets[type],previous=bombDetections[type];
    const components=findColorComponents(data,w,h,bombColors[type]),found=selectBombComponent(type,components);
    if(found){state.misses=0;bombDetections[type]={visible:true,box:found};}
    else if(previous&&state.misses<4){state.misses++;bombDetections[type]=previous;}
    else{state.misses=0;bombDetections[type]=null;}
    paintBombOutline(type,bombDetections[type]?.box||null,bombColors[type]);
   }
   const disarmSeen=!!bombDetections.disarm&&bombTargets.disarm.done<BOMB_REQUIRED;
   const destroySeen=!!bombDetections.destroy&&bombTargets.destroy.done<BOMB_REQUIRED;
   $('disarmBtn').hidden=!disarmSeen;$('disarmBtn').disabled=!disarmSeen;
   if(bombHoldActive&&!disarmSeen)stopBombDisarmHold();
   $('bombDetectionStatus').textContent=bombHoldActive?'DESARMANDO BOMBA VERMELHA · '+Math.round(bombTargets.disarm.progress)+'%':
    disarmSeen&&destroySeen?'DUAS BOMBAS IDENTIFICADAS':disarmSeen?'BOMBA VERMELHA IDENTIFICADA · SEGURE DESARMAR':destroySeen?'BOMBA AMARELA IDENTIFICADA · SEGURE ATIRAR':'MOVA A CÂMERA DEVAGAR ATÉ ENCONTRAR AS CORES';
   $('presenceStatus').textContent=disarmSeen||destroySeen?'ALVO COLORIDO IDENTIFICADO':'PROCURANDO ALVOS';
  }
 }catch(e){
  bombDetections={disarm:null,destroy:null};
  paintBombOutline('disarm',null,bombColors.disarm);paintBombOutline('destroy',null,bombColors.destroy);
 }finally{bombScanBusy=false;if(bombMode)bombScanTimer=setTimeout(scanBombColor,160);}
}
function updateBombProgress(){
 const disarmPct=(bombTargets.disarm.done*100+bombTargets.disarm.progress)/BOMB_REQUIRED;
 const destroyPct=(bombTargets.destroy.done*100+(100-bombTargets.destroy.hp))/BOMB_REQUIRED;
 $('bombProgressFill').style.width=Math.max(0,Math.min(100,(disarmPct+destroyPct)/2))+'%';
 $('bombMissionTarget').textContent='VERMELHAS · DESARMAR '+bombTargets.disarm.done+'/'+BOMB_REQUIRED+'  |  AMARELAS · DESTRUIR '+bombTargets.destroy.done+'/'+BOMB_REQUIRED;
}
function finishBombMission(won,message){
 if(!bombMode)return;bombMode=false;document.body.classList.remove('bomb-mode-active');clearInterval(bombClock);clearTimeout(bombScanTimer);stopBombDisarmHold();stopAutoFire();
 $('bombResultTitle').textContent=won?'MISSÃO CONCLUÍDA':'MISSÃO FALHOU';$('bombResultText').textContent=message;
 $('bombResult').hidden=false;$('disarmBtn').hidden=true;$('bombMissionHud').hidden=true;$('bombOutlineDisarm').hidden=true;$('bombOutlineDestroy').hidden=true;
 if(won){tone(880,.2,'sine',.12,350);toast('SEIS BOMBAS NEUTRALIZADAS!');}else toast('MISSÃO ENCERRADA');
}
function showBombMilestone(title,message,next){
 const panel=$('bombMilestone');if(!panel)return;
 $('bombMilestoneTitle').textContent=title;$('bombMilestoneText').textContent=message;$('bombMilestoneNext').textContent=next;
 panel.hidden=false;clearTimeout(window.bombMilestoneTimer);window.bombMilestoneTimer=setTimeout(()=>{panel.hidden=true;},4200);
}
function checkBombVictory(){
 if(bombTargets.disarm.done>=BOMB_REQUIRED&&bombTargets.destroy.done>=BOMB_REQUIRED)finishBombMission(true,'Você desarmou as três bombas vermelhas e destruiu as três bombas amarelas. Missão cumprida!');
}
function bombShotHit(){
 if(!bombMode||!bombDetections.destroy||bombTargets.destroy.done>=BOMB_REQUIRED)return;
 bombTargets.destroy.hp=Math.max(0,bombTargets.destroy.hp-12.5);updateBombProgress();
 $('bombDetectionStatus').textContent='DESTRUINDO BOMBA AMARELA · '+Math.ceil(bombTargets.destroy.hp)+'%';
 if(bombTargets.destroy.hp<=0){
  bombTargets.destroy.done++;bombTargets.destroy.hp=100;bombTargets.destroy.completed.push({cx:bombDetections.destroy.box.cx,cy:bombDetections.destroy.box.cy});bombTargets.destroy.misses=0;bombTargets.destroy.current=null;
  bombDetections.destroy=null;$('bombOutlineDestroy').hidden=true;
  showBombMilestone('BOMBA AMARELA DESTRUÍDA!',bombTargets.destroy.done+'/'+BOMB_REQUIRED+' bombas amarelas neutralizadas.',bombTargets.destroy.done>=BOMB_REQUIRED?'Agora conclua as bombas vermelhas.':'Encontre outra bomba amarela e destrua-a.');
  updateBombProgress();checkBombVictory();if(bombMode)$('bombDetectionStatus').textContent='BOMBA DESTRUÍDA · PROCURE A PRÓXIMA';
 }
}
function startBombDisarmHold(e){
 if(!bombMode||bombHoldActive||bombTargets.disarm.done>=BOMB_REQUIRED)return;e.preventDefault();
 if(!bombDetections.disarm){toast('ENCONTRE UMA BOMBA VERMELHA');return;}
 bombHoldActive=true;$('disarmBtn').classList.add('holding');$('disarmBtn').querySelector('b').textContent='DESARMANDO 0%';
 bombHoldTimer=setInterval(()=>{
  if(!bombMode||!bombHoldActive||!bombDetections.disarm||bombTargets.disarm.done>=BOMB_REQUIRED){stopBombDisarmHold();return;}
  bombTargets.disarm.progress=Math.min(100,bombTargets.disarm.progress+2.5);updateBombProgress();
  $('bombDetectionStatus').textContent='DESARMANDO BOMBA VERMELHA · '+Math.round(bombTargets.disarm.progress)+'%';$('disarmBtn').querySelector('b').textContent='DESARMANDO '+Math.round(bombTargets.disarm.progress)+'%';
  if(bombTargets.disarm.progress>=100){
   bombTargets.disarm.done++;bombTargets.disarm.progress=0;bombTargets.disarm.completed.push({cx:bombDetections.disarm.box.cx,cy:bombDetections.disarm.box.cy});bombTargets.disarm.misses=0;bombTargets.disarm.current=null;
   stopBombDisarmHold();bombDetections.disarm=null;$('bombOutlineDisarm').hidden=true;
   showBombMilestone('BOMBA VERMELHA DESARMADA!',bombTargets.disarm.done+'/'+BOMB_REQUIRED+' bombas vermelhas neutralizadas.',bombTargets.disarm.done>=BOMB_REQUIRED?'Agora conclua as bombas amarelas.':'Encontre outra bomba vermelha e desarme-a.');
   updateBombProgress();checkBombVictory();if(bombMode)$('bombDetectionStatus').textContent='BOMBA DESARMADA · PROCURE A PRÓXIMA';
  }
 },100);
}
function stopBombDisarmHold(){bombHoldActive=false;clearInterval(bombHoldTimer);$('disarmBtn')?.classList.remove('holding');if($('disarmBtn')&&!$('disarmBtn').hidden&&bombTargets.disarm.done<BOMB_REQUIRED)$('disarmBtn').querySelector('b').textContent=bombTargets.disarm.progress>0?'CONTINUAR '+Math.round(bombTargets.disarm.progress)+'%':'DESARMAR';}
// Evita o menu nativo de contexto do vídeo durante o toque longo no controle.
$('trainingCamera')?.addEventListener('contextmenu',e=>e.preventDefault());
$('disarmBtn')?.addEventListener('contextmenu',e=>e.preventDefault());
$('disarmBtn')?.addEventListener('pointerdown',e=>{
 e.preventDefault();
 try{$('disarmBtn').setPointerCapture(e.pointerId);}catch(_){}
 startBombDisarmHold(e);
});['pointerup','pointercancel','lostpointercapture'].forEach(t=>$('disarmBtn').addEventListener(t,stopBombDisarmHold));window.addEventListener('pointerup',stopBombDisarmHold);
$('bombRetry').onclick=()=>{bombMode=false;$('bombResult').hidden=true;openBombBriefing();};
$('bombExit').onclick=()=>{bombMode=false;$('bombResult').hidden=true;stopTraining();};
/* Alvo holográfico de treino: exclusivamente virtual; nunca identifica pessoas reais. */
let targetHp=100,targetActive=false,targetRespawnTimer=null,targetScore=0;
function getVirtualHitZone(){
 const target=$('trainingTarget');if(!target||!targetActive)return null;
 const r=target.getBoundingClientRect(),x=window.innerWidth/2,y=window.innerHeight/2;
 if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;
 return {damage:25,label:'ALVO VIRTUAL'};
}
window.addEventListener('deviceorientation',event=>{if(typeof event.alpha==='number'){if(baseAlpha===null)baseAlpha=event.alpha;let delta=event.alpha-baseAlpha;if(delta>180)delta-=360;if(delta<-180)delta+=360;deviceTilt.yaw=Math.max(-35,Math.min(35,delta));}if(typeof event.gamma==='number'&&typeof event.beta==='number'){deviceTilt.gamma=Math.max(-35,Math.min(35,event.gamma));deviceTilt.beta=Math.max(-35,Math.min(35,event.beta));tiltReady=true;}},{passive:true});
window.registerTargetHit=function(damage=25,zone='TRONCO'){
 const marker=$('hitMarker');if(!marker||!targetActive)return;
 const dealt=Math.max(0,Number(damage)||0);targetHp=Math.max(0,targetHp-dealt);targetScore+=dealt;
 $('hitScore').textContent='+'+dealt+' PTS';const hp=$('trainingTargetHp');if(hp)hp.textContent=targetHp+' HP';
 marker.classList.remove('show');void marker.offsetWidth;marker.classList.add('show');
 tone(880,.09,'sine',.08,260);
 if(targetHp===0){targetActive=false;$('trainingTarget')?.classList.add('defeated');toast('ALVO VIRTUAL NEUTRALIZADO');clearTimeout(targetRespawnTimer);targetRespawnTimer=setTimeout(()=>{targetHp=100;targetActive=true;$('trainingTarget')?.classList.remove('defeated');if(hp)hp.textContent='100 HP';},1800);}
};
window.registerSurfaceImpact=function(){/* Sem rastreamento espacial: não desenhar impactos falsos. */};
window.enterTraining=enterTraining;window.stopTraining=stopTraining;



/* BUILD 0.6.61 — dano por regiões no alvo virtual e detector mais sensível */
let presenceModel=null,presenceLoopActive=false,presenceBusy=false,presenceLastRun=0,presenceScriptPromise=null;
function loadPresenceScript(src){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=src;script.async=true;
  script.onload=resolve;script.onerror=()=>reject(new Error('Não foi possível carregar o detector.'));
  document.head.appendChild(script);
 });
}
async function ensurePresenceModel(){
 if(presenceModel)return presenceModel;
 if(!presenceScriptPromise)presenceScriptPromise=(async()=>{
  if(!window.tf)await loadPresenceScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');
  if(!window.cocoSsd)await loadPresenceScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js');
  try{await tf.setBackend('webgl');}catch(e){await tf.setBackend('cpu');}
  await tf.ready();
  presenceModel=await cocoSsd.load({base:'lite_mobilenet_v2'});
  return presenceModel;
 })().catch(error=>{presenceScriptPromise=null;presenceModel=null;throw error;});
 return presenceScriptPromise;
}
function drawPresence(predictions){
 const canvas=$('presenceCanvas'),video=$('trainingCamera'),ctx=canvas?.getContext('2d');
 if(!canvas||!ctx||!video.videoWidth||!video.videoHeight)return;
 const w=video.videoWidth,h=video.videoHeight;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 ctx.clearRect(0,0,w,h);
 const people=predictions.filter(p=>p.class==='person'&&p.score>=.35);
 const status=$('presenceStatus');
 if(status){status.textContent=people.length?people.length+' PESSOA(S) DETECTADA(S)':'NENHUMA PESSOA DETECTADA';status.classList.toggle('detected',people.length>0);}
}
async function runPresenceDetection(){
 if(!presenceLoopActive)return;
 const video=$('trainingCamera'),now=performance.now();
 if(video?.readyState>=2&&!presenceBusy&&now-presenceLastRun>330){
  presenceBusy=true;presenceLastRun=now;
  try{const model=await ensurePresenceModel();if(presenceLoopActive){const results=await model.detect(video,12,.35);drawPresence(results);}}
  catch(error){const status=$('presenceStatus');if(status)status.textContent='DETECÇÃO INDISPONÍVEL · CÂMERA CONTINUA ATIVA';}
  finally{presenceBusy=false;}
 }
 if(presenceLoopActive)requestAnimationFrame(runPresenceDetection);
}
function startPresenceDetection(){
 const status=$('presenceStatus');if(status)status.textContent='CARREGANDO DETECTOR…';
 const canvas=$('presenceCanvas');if(canvas)canvas.hidden=false;
 presenceLoopActive=true;presenceLastRun=0;requestAnimationFrame(runPresenceDetection);
}
function stopPresenceDetection(){
 presenceLoopActive=false;
 const canvas=$('presenceCanvas'),ctx=canvas?.getContext('2d');
 if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);
 if(canvas)canvas.hidden=true;
 const status=$('presenceStatus');if(status){status.textContent='DETECÇÃO PAUSADA';status.classList.remove('detected');}
}


// BUILD 0.6.67 — salas 1v1 reais com Supabase Realtime
const FPSAR_SUPA_URL='https://xlazpgwsxilrjtvohyij.supabase.co';
const FPSAR_SUPA_KEY='sb_publishable_i5dism7cXa4dAj2G0vEhwQ_IhK8nnK3';
const FPSAR_SERVER_PUBLIC_KEY='MCowBQYDK2VwAyEA0WE9T6CqzrEnTAGDAyXtzjB3lu/D33+eu3W73M1mGbs=';
let onlineDb=null,onlineChannel=null,onlineRoomToken=null,onlinePlayerId=localStorage.getItem('fpsar_player_id')||('p-'+(crypto.randomUUID?crypto.randomUUID().slice(0,12):Math.random().toString(36).slice(2,14))),onlinePlayerName='OPERADOR',onlineHost=false,onlinePlayers=[],onlineMatch=false,onlineStarting=false,onlineOpponentScore=0;
localStorage.setItem('fpsar_player_id',onlinePlayerId);
function onlineClient(){
 if(!window.supabase)throw new Error('O serviço multiplayer não carregou. Verifique sua internet.');
 if(!onlineDb)onlineDb=window.supabase.createClient(FPSAR_SUPA_URL,FPSAR_SUPA_KEY,{realtime:{params:{eventsPerSecond:10}}});
 return onlineDb;
}
async function onlineServerApi(action,extra={}){
 const room=activeRoom;
 const response=await fetch(FPSAR_SUPA_URL+'/functions/v1/laser-wars-authority',{
  method:'POST',headers:{'Content-Type':'application/json','apikey':FPSAR_SUPA_KEY},
  body:JSON.stringify({action,room,playerId:onlinePlayerId,name:onlinePlayerName,token:onlineRoomToken,...extra})
 });
 const data=await response.json().catch(()=>({ok:false,error:'Resposta inválida do servidor.'}));
 if(!response.ok||!data.ok){const error=new Error(data.error||'Falha no serviço multiplayer.');error.code=data.error||'server_error';throw error;}
 return data;
}
function onlineCanonical(value){
 if(value===null||typeof value!=='object')return JSON.stringify(value);
 if(Array.isArray(value))return '['+value.map(onlineCanonical).join(',')+']';
 return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+onlineCanonical(value[k])).join(',')+'}';
}
let onlineVerifyKey=null;
async function verifyOnlineEnvelope(envelope){
 try{
  if(!envelope?.payload||typeof envelope.signature!=='string')return null;
  if(!onlineVerifyKey)onlineVerifyKey=await crypto.subtle.importKey('spki',Uint8Array.from(atob(FPSAR_SERVER_PUBLIC_KEY),c=>c.charCodeAt(0)),{name:'Ed25519'},false,['verify']);
  const sig=Uint8Array.from(atob(envelope.signature),c=>c.charCodeAt(0));
  return await crypto.subtle.verify({name:'Ed25519'},onlineVerifyKey,sig,new TextEncoder().encode(onlineCanonical(envelope.payload)))?envelope.payload:null;
 }catch(e){return null;}
}
function updateOnlineLobby(){
 if(!onlineChannel)return;
 const state=onlineChannel.presenceState();
 onlinePlayers=Object.values(state).flat().filter(p=>p&&p.id);
 const self=onlinePlayers.find(p=>p.id===onlinePlayerId);
 const other=onlinePlayers.find(p=>p.id!==onlinePlayerId);
 $('slotSelfName').textContent=(self?.name||onlinePlayerName)+(onlineHost?' · ANFITRIÃO':' · VOCÊ');
 $('slotSelfStatus').textContent=self?'CONECTADO':'CONECTANDO';
 $('slotOtherName').textContent=other?.name||'JOGADOR 2';
 $('slotOtherSub').textContent=other?'OPERADOR ONLINE':'AGUARDANDO CONEXÃO';
 $('slotOtherStatus').textContent=other?'CONECTADO':'AGUARDANDO';
 $('slotOtherStatus').className=other?'joined':'pending';
 const start=$('startMatch');
 start.disabled=!onlineHost||onlinePlayers.length!==2||onlineMatch;
 start.innerHTML=onlineMatch?'PARTIDA EM ANDAMENTO <small>1V1 ONLINE</small>':onlinePlayers.length===2?'INICIAR PARTIDA <small>DOIS OPERADORES CONECTADOS</small>':'INICIAR PARTIDA <small>AGUARDANDO 2º JOGADOR</small>';
 $('roomNote').textContent=onlinePlayers.length===2?'Dois jogadores conectados. O anfitrião pode iniciar a partida.':'Sala online ativa. Compartilhe o código para convidar um jogador.';
}
async function connectOnlineRoom(){
 if(onlineChannel){try{await onlineChannel.unsubscribe()}catch(e){}onlineChannel=null;}
 const channel=onlineClient().channel('lw-room-'+activeRoom.toLowerCase(),{config:{broadcast:{self:false},presence:{key:onlinePlayerId}}});
 onlineChannel=channel;
 channel.on('presence',{event:'sync'},updateOnlineLobby).on('presence',{event:'join'},updateOnlineLobby).on('presence',{event:'leave'},updateOnlineLobby);
 channel.on('broadcast',{event:'server_start'},async({payload})=>{
  const signed=await verifyOnlineEnvelope(payload);
  if(signed?.room===activeRoom&&!onlineMatch)startOnlineMatch();
 });
 channel.on('broadcast',{event:'server_close'},async({payload})=>{
  const signed=await verifyOnlineEnvelope(payload);
  if(signed?.room===activeRoom){closeOnlineSession('O outro jogador encerrou a sala.');}
 });
 channel.on('broadcast',{event:'score_update'},({payload})=>{
  if(!payload||payload.playerId===onlinePlayerId)return;
  onlineOpponentScore=Math.max(0,Number(payload.score)||0);
  if($('onlineOpponentScore'))$('onlineOpponentScore').textContent=String(onlineOpponentScore);
 });
 await new Promise((resolve,reject)=>{
  let settled=false;
  const timeout=setTimeout(()=>finish(new Error('Tempo esgotado ao conectar à sala.')),14000);
  const finish=error=>{if(settled)return;settled=true;clearTimeout(timeout);error?reject(error):resolve();};
  channel.subscribe(async status=>{
   if(status==='SUBSCRIBED'){
    try{
     const others=Object.values(channel.presenceState()).flat().filter(p=>p?.id&&p.id!==onlinePlayerId);
     if(others.length>=2)throw new Error('Esta sala já está cheia.');
     const tracked=await channel.track({id:onlinePlayerId,name:onlinePlayerName,host:onlineHost,joined:Date.now()});
     if(tracked!=='ok')throw new Error('O servidor não confirmou sua presença.');
     updateOnlineLobby();finish();
    }catch(error){finish(error);}
   }else if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status))finish(new Error('Falha na conexão Realtime: '+status));
  });
 });
}
async function enterOnlineRoom(host,code=''){
 if(onlineRoomToken)await leaveOnlineRoom();
 onlinePlayerName=(host?$('playerName')?.value:$('joinName')?.value||'').trim().slice(0,16)||'OPERADOR';
 localStorage.setItem('fpsar_player_name',onlinePlayerName);
 if($('playerName'))$('playerName').value=onlinePlayerName;
 if($('joinName'))$('joinName').value=onlinePlayerName;
 onlineHost=host;
 activeRoom=(code||('AR'+Math.random().toString(36).slice(2,7))).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
 $('roomCode').textContent=activeRoom;
 $('create').querySelector('h2').innerHTML=host?'CRIAR <em>SALA</em>':'SALA <em>ONLINE</em>';
 $('roomNote').textContent='Conectando ao servidor multiplayer...';
 show('create');
 try{
  const session=await onlineServerApi(host?'create':'join');
  onlineRoomToken=session.token;
  await connectOnlineRoom();
  history.replaceState({},'',location.pathname+'?room='+encodeURIComponent(activeRoom));
  $('copyCode').textContent='COPIAR CÓDIGO';
 }catch(error){
  $('roomNote').textContent=error.message||'Não foi possível conectar.';
  toast(error.message||'Falha ao entrar na sala.');
  if(onlineRoomToken){try{await onlineServerApi('leave')}catch(e){}}
  if(onlineChannel){try{await onlineChannel.unsubscribe()}catch(e){}onlineChannel=null;}
  onlineRoomToken=null;onlinePlayers=[];
 }
}
async function leaveOnlineRoom(){
 if(!onlineRoomToken)return;
 const token=onlineRoomToken;
 try{await onlineServerApi('leave');}catch(e){}
 onlineRoomToken=null;onlineMatch=false;onlineStarting=false;
 if(onlineChannel){try{await onlineChannel.untrack();await onlineChannel.unsubscribe()}catch(e){}onlineChannel=null;}
 onlinePlayers=[];onlineOpponentScore=0;
 if(location.search.includes('room='))history.replaceState({},'',location.pathname);
}
function closeOnlineSession(message){
 onlineRoomToken=null;onlineMatch=false;onlineStarting=false;
 if(onlineChannel){try{onlineChannel.unsubscribe()}catch(e){}onlineChannel=null;}
 if($('training')?.classList.contains('active'))stopTraining();
 $('onlineScoreboard').hidden=true;show('home');
 if(message)toast(message);
}
async function startOnlineMatch(){
 if(onlineStarting||onlineMatch)return;
 onlineStarting=true;
 try{
  if(!cameraStream?.active)await enterTraining();
  if(!cameraStream?.active){toast('A câmera precisa estar ativa para iniciar.');return;}
  onlineMatch=true;targetHp=100;targetScore=0;targetActive=true;onlineOpponentScore=0;
  $('trainingTarget')?.classList.remove('defeated');
  if($('trainingTargetHp'))$('trainingTargetHp').textContent='100 HP';
  $('trainingTitle')?.querySelector('small');
  const title=document.querySelector('.training-title small');if(title)title.textContent='PARTIDA ONLINE 1V1';
  const hud=document.querySelector('.training-hud-left');if(hud){hud.querySelector('span').textContent='MULTIPLAYER 1V1';hud.querySelector('b').textContent='ALVO VIRTUAL';hud.querySelector('small').textContent='PONTUAÇÃO DE TREINO';}
  $('cameraStatus').textContent='ONLINE · SALA '+activeRoom;
  $('presenceStatus').textContent='2 OPERADORES CONECTADOS';
  $('onlineSelfScore').textContent='0';$('onlineOpponentScore').textContent='0';$('onlineScoreboard').hidden=false;
 }finally{onlineStarting=false;}
}
async function createOnlineRoom(){await enterOnlineRoom(true);}
$('createRoom').onclick=createOnlineRoom;
$('joinRoom').onclick=()=>show('join');
$('joinSubmit').onclick=()=>{const code=$('joinCode').value.trim().toUpperCase();if(!code)return toast('Digite o código da sala.');enterOnlineRoom(false,code);};
$('startMatch').onclick=async()=>{
 if(!onlineHost||onlinePlayers.length!==2||!onlineRoomToken)return;
 $('startMatch').disabled=true;
 try{
  await enterTraining();
  if(!cameraStream?.active)throw new Error('Permita o acesso à câmera antes de iniciar a partida.');
  await onlineServerApi('start');
  await startOnlineMatch();
 }catch(error){toast(error.message||'Não foi possível iniciar a partida.');updateOnlineLobby();}
};
$('trainingBack').onclick=async()=>{
 if(onlineRoomToken)await leaveOnlineRoom();
 onlineMatch=false;$('onlineScoreboard').hidden=true;stopTraining();
};
const savedOnlineName=localStorage.getItem('fpsar_player_name')||'';
if($('playerName'))$('playerName').value=savedOnlineName;
if($('joinName'))$('joinName').value=savedOnlineName;
const oldRegisterVirtualHit=window.registerTargetHit;
window.registerTargetHit=function(damage=25,zone='ALVO VIRTUAL'){
 oldRegisterVirtualHit(damage,zone);
 if(onlineMatch&&onlineChannel){
  const payload={playerId:onlinePlayerId,score:targetScore,at:Date.now()};
  onlineChannel.send({type:'broadcast',event:'score_update',payload}).catch(()=>{});
  $('onlineSelfScore').textContent=String(targetScore);
 }
};
document.querySelector('#create .back')?.addEventListener('click',()=>{if(onlineRoomToken)leaveOnlineRoom();});
window.addEventListener('pagehide',()=>{
 if(!onlineRoomToken)return;
 try{
  fetch(FPSAR_SUPA_URL+'/functions/v1/laser-wars-authority',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','apikey':FPSAR_SUPA_KEY},body:JSON.stringify({action:'leave',room:activeRoom,playerId:onlinePlayerId,name:onlinePlayerName,token:onlineRoomToken})});
 }catch(e){}
});


/* BUILD 0.6.118 — slideshow sequencial e desbloqueio de áudio no primeiro gesto permitido. */
(()=>{
 const first=document.querySelector('.menu-background-motion');
 const second=document.querySelector('.menu-background-motion-next');
 if(!first||!second)return;
 const images=[
  'https://upload.wikimedia.org/wikipedia/commons/1/1c/Battle_of_Guben%2C_1945.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/0/0c/Task_Force_Hogan_Sherman_tanks_Ardennes%2C_Belgium.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/a/a1/Ww2_120.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/d/db/The_British_Army_in_the_Normandy_Campaign_1944_B5375.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/0/01/The_British_Army_in_the_Normandy_Campaign_1944_B7521.jpg'
 ];
 let front=first,back=second,index=0,transitioning=false,loading=false;
 first.style.backgroundImage='url("'+images[0]+'")';
 first.style.opacity='1';second.style.opacity='0';
 function advance(){
  if(transitioning||loading)return;
  const nextIndex=(index+1)%images.length;
  loading=true;
  const probe=new Image();probe.decoding='async';
  probe.onload=()=>{
   loading=false;
   if(!probe.naturalWidth||transitioning)return;
   transitioning=true;
   back.style.backgroundImage='url("'+images[nextIndex]+'")';
   back.style.opacity='1';front.style.opacity='0';
   const previous=front;front=back;back=previous;index=nextIndex;
   window.setTimeout(()=>{
    back.style.backgroundImage='url("'+images[index]+'")';
    transitioning=false;
   },2500);
  };
  probe.onerror=()=>{loading=false;};
  probe.src=images[nextIndex];
 }
 window.setInterval(advance,18000);
})();
/* O navegador pode bloquear áudio automático; tenta ao abrir e retoma no primeiro gesto permitido. */
startMenuMusic();
(()=>{
 const unlock=()=>{
  const c=audioReady();
  if(c&&c.state==='running'&&!musicStarted)startMenuMusic();
  if(c&&c.state==='running'){
   window.removeEventListener('pointerdown',unlock,true);
   window.removeEventListener('touchstart',unlock,true);
   window.removeEventListener('keydown',unlock,true);
  }
 };
 window.addEventListener('pointerdown',unlock,true);
 window.addEventListener('touchstart',unlock,true);
 window.addEventListener('keydown',unlock,true);
})();
