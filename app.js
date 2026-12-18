const $=id=>document.getElementById(id);
let audioContext=null,audioMaster=null,audioSfxGain=null,audioMusicGain=null,musicNodes=[],musicStarted=false,musicTimer=null;
function audioReady(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  if(!audioContext){audioContext=new C();audioMaster=audioContext.createGain();audioSfxGain=audioContext.createGain();audioMusicGain=audioContext.createGain();audioSfxGain.connect(audioMaster);audioMusicGain.connect(audioMaster);audioMaster.connect(audioContext.destination);}
  if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  applyAudioVolumes();return audioContext;
 }catch(e){return null;}
}
function readVolume(id,key,fallback){const el=$(id),stored=localStorage.getItem(key),raw=el?el.value:(stored??fallback);return Math.max(0,Math.min(100,Number(raw)||0))/100;}
function applyAudioVolumes(){
 if(!audioContext||!audioMaster)return;
 const music=readVolume('musicVolume','fpsar_music_volume',35),sfx=readVolume('sfxVolume','fpsar_sfx_volume',75),effectsEnabled=$('soundToggle')?.checked!==false,now=audioContext.currentTime;
 audioMaster.gain.setTargetAtTime(.82,now,.035);
 audioMusicGain.gain.setTargetAtTime(music,now,.035);
 audioSfxGain.gain.setTargetAtTime(effectsEnabled?sfx:0,now,.035);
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
function playSfx(kind){
 if(!$('soundToggle')?.checked)return;
 if(kind==='tap')tone(640,.055,'square',.045,120);
 else if(kind==='shot'){noise(.16,.38,1800);tone(105,.13,'sawtooth',.18,-55);}
 else if(kind==='reload'){tone(480,.08,'triangle',.1,-170);setTimeout(()=>tone(260,.13,'triangle',.11,-70),240);setTimeout(()=>tone(720,.09,'square',.06,-240),1080);}
}
function startMenuMusic(){
 if(musicStarted)return;const c=audioReady();if(!c)return;musicStarted=true;
 const pad=[110,164.81,220,329.63];pad.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type=i===1?'triangle':'sine';o.frequency.value=f;g.gain.value=[.11,.065,.045,.025][i];o.connect(g);g.connect(audioMusicGain);o.start();musicNodes.push(o,g);});
 const melody=c.createOscillator(),melodyGain=c.createGain();melody.type='sine';melody.frequency.value=220;melodyGain.gain.value=.035;melody.connect(melodyGain);melodyGain.connect(audioMusicGain);melody.start();musicNodes.push(melody,melodyGain);
 const notes=[220,261.63,329.63,293.66,196,220,261.63,246.94];let step=0;
 musicTimer=setInterval(()=>{if(!audioContext||!musicStarted)return;melody.frequency.setTargetAtTime(notes[step++%notes.length],audioContext.currentTime,.16);},1150);
}
function stopMenuMusic(){
 if(!musicStarted)return;if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
 musicNodes.forEach(n=>{try{if(n.stop)n.stop();n.disconnect();}catch(e){}});musicNodes=[];musicStarted=false;
}
document.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;if(!$('training')?.classList.contains('active'))startMenuMusic();if(!['fireBtn','reloadBtn'].includes(btn.id))playSfx('tap');},{capture:true});

const screens=[...document.querySelectorAll('.screen')];
function show(id){screens.forEach(s=>s.classList.toggle('active',s.id===id));if(id==='training')stopMenuMusic();else startMenuMusic();}
function immersive(){const root=document.documentElement;try{if(!document.fullscreenElement&&root.requestFullscreen){const p=root.requestFullscreen({navigationUI:'hide'});if(p?.catch)p.catch(()=>{});}}catch(e){}try{if(screen.orientation?.lock)screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('button'))immersive();});
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.page)));
document.querySelectorAll('.back').forEach(b=>b.addEventListener('click',()=>show(b.dataset.page)));
$('playBtn').onclick=()=>show('modes');
let activeRoom='';
function createRoom(){activeRoom='AR'+Math.random().toString(36).slice(2,7).toUpperCase();$('roomCode').textContent=activeRoom;$('roomNote').textContent='Sala demonstrativa: o código é gerado nesta interface, mas ainda não conecta outro aparelho. O serviço multiplayer será ligado na próxima etapa.';show('create');}
$('createRoom').onclick=createRoom;$('joinRoom').onclick=()=>show('join');
$('joinSubmit').onclick=()=>{$('joinNotice').textContent='A conexão online ainda não está ativa. O código digitado não será usado para entrar em uma partida nesta versão.';};
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(activeRoom);$('copyCode').textContent='CÓDIGO COPIADO';}catch(e){$('roomNote').textContent='Seu código é '+activeRoom+'. Selecione e copie o código acima.';}};
$('shareInvite').onclick=async()=>{const url=location.origin+'/?room='+encodeURIComponent(activeRoom);try{if(navigator.share)await navigator.share({title:'Convite FPS AR ARENA',text:'Entre na minha sala: '+activeRoom,url});else{await navigator.clipboard.writeText(url);$('roomNote').textContent='Link de convite copiado. A conexão multiplayer será ativada em breve.';}}catch(e){}};
$('exitMenu').onclick=$('exitTop').onclick=()=>{$('exitDialog').hidden=false;};$('continueBtn').onclick=()=>$('exitDialog').hidden=true;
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
let cameraStream=null,ammo=30,reserve=120,reloading=false,toastTimer;
function toast(msg){const el=$('trainingToast');el.textContent=msg;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),1500);}
async function enterTraining(){show('training');$('cameraStatus').textContent='SOLICITANDO ACESSO À CÂMERA';try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Câmera indisponível. Abra o jogo em HTTPS no Chrome.');cameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});$('trainingCamera').srcObject=cameraStream;await $('trainingCamera').play();$('cameraStatus').textContent='CÂMERA ATIVA · AMBIENTE REAL';}catch(err){$('cameraStatus').textContent='CÂMERA NÃO DISPONÍVEL';toast(err.name==='NotAllowedError'?'Permita o acesso à câmera para jogar.':(err.message||'Não foi possível abrir a câmera.'));}}
$('trainingBtn').onclick=enterTraining;
function stopTraining(){if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;}$('trainingCamera').srcObject=null;show('home');}
$('trainingBack').onclick=stopTraining;
function updateAmmo(){$('ammoCount').innerHTML=ammo+' <i>/ '+reserve+'</i>';}
let autoFireTimer=null;
function fireOnce(){if(reloading)return;if(ammo<=0){stopAutoFire();toast('SEM MUNIÇÃO · RECARREGUE');$('ammoState').textContent='SEM MUNIÇÃO';return;}ammo--;updateAmmo();playSfx('shot');$('ammoState').textContent='DISPARO AUTOMÁTICO';$('fireBtn').classList.add('firing');const weapon=$('trainingWeapon');weapon.classList.remove('weapon-fire');void weapon.offsetWidth;weapon.classList.add('weapon-fire');setTimeout(()=>weapon.classList.remove('weapon-fire'),160);if(navigator.vibrate&&localStorage.getItem('fpsar_vibration')!=='0')navigator.vibrate(20);setTimeout(()=>$('fireBtn').classList.remove('firing'),100);setTimeout(()=>{if(!autoFireTimer)$('ammoState').textContent=ammo===0?'SEM MUNIÇÃO':'PRONTO';},140);}
function stopAutoFire(){if(autoFireTimer){clearInterval(autoFireTimer);autoFireTimer=null;}}
$('fireBtn').addEventListener('pointerdown',e=>{e.preventDefault();if(autoFireTimer||reloading)return;fireOnce();if(ammo>0)autoFireTimer=setInterval(fireOnce,145);});
['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(type=>$('fireBtn').addEventListener(type,stopAutoFire));
window.addEventListener('pointerup',stopAutoFire);window.addEventListener('blur',stopAutoFire);
$('reloadBtn').onclick=()=>{if(reloading||ammo===30||reserve===0){if(reserve===0)toast('SEM RESERVA');return;}reloading=true;playSfx('reload');$('ammoState').textContent='RECARREGANDO';$('reloadBtn').classList.add('reloading');$('trainingWeapon').classList.add('weapon-reload');toast('RECARREGANDO...');setTimeout(()=>{const needed=30-ammo,loaded=Math.min(needed,reserve);ammo+=loaded;reserve-=loaded;reloading=false;$('reloadBtn').classList.remove('reloading');$('trainingWeapon').classList.remove('weapon-reload');updateAmmo();$('ammoState').textContent='PRONTO';toast('ARMA RECARREGADA');},1500);};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

/* Interface de acerto para ser chamada pelo sistema de alvos quando houver colisão confirmada. */
window.registerTargetHit=function(points=100){const marker=$('hitMarker');if(!marker)return;$('hitScore').textContent='+'+Math.max(0,Number(points)||0);marker.classList.remove('show');void marker.offsetWidth;marker.classList.add('show');tone(880,.09,'sine',.08,260);};

