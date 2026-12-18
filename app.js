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
 audioMaster.gain.setTargetAtTime(1.08,now,.035);
 audioMusicGain.gain.setTargetAtTime(music*1.45,now,.035);
 audioSfxGain.gain.setTargetAtTime(effectsEnabled?sfx*1.55:0,now,.035);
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
function playSfx(kind){
 if(!$('soundToggle')?.checked)return;
 if(kind==='tap')mechClick();
 else if(kind==='shot'){noise(.20,.42,2100);tone(92,.17,'sawtooth',.22,-58);setTimeout(()=>{noise(.055,.12,3200);},75);}
 else if(kind==='reload'){
  mechClick();setTimeout(()=>{noise(.10,.16,1100);tone(190,.12,'square',.09,-75);},180);
  setTimeout(()=>{noise(.07,.11,2600);tone(760,.055,'triangle',.075,-300);},520);
  setTimeout(()=>{tone(115,.11,'sawtooth',.10,-65);noise(.05,.08,1900);},860);
 }
}

function playCasingDrop(){
 const c=audioReady();if(!c||!$('soundToggle')?.checked)return;const start=c.currentTime+.24;
 const strike=(at,freq,vol,dur)=>{const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(freq,start+at);o.frequency.exponentialRampToValueAtTime(Math.max(180,freq*.52),start+at+dur);filter.type='highpass';filter.frequency.value=900;g.gain.setValueAtTime(.0001,start+at);g.gain.exponentialRampToValueAtTime(vol,start+at+.003);g.gain.exponentialRampToValueAtTime(.0001,start+at+dur);o.connect(filter);filter.connect(g);g.connect(audioSfxGain);o.start(start+at);o.stop(start+at+dur+.02);};
 strike(0,2100,.13,.045);strike(.055,1450,.085,.065);strike(.13,780,.055,.085);
 const n=Math.floor(c.sampleRate*.11),buf=c.createBuffer(1,n,c.sampleRate),data=buf.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=2600;f.Q.value=1.5;g.gain.value=.035;g.gain.exponentialRampToValueAtTime(.0001,start+.11);src.connect(f);f.connect(g);g.connect(audioSfxGain);src.start(start);
}
function startMenuMusic(){
 if(musicStarted)return;const c=audioReady();if(!c)return;musicStarted=true;
 // Original cinematic tactical ambience: low drone, distant pulse and restrained brass-like motif.
 const drone=[55,82.41,110,164.81];drone.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type=i===1?'sawtooth':'triangle';o.frequency.value=f;filter.type='lowpass';filter.frequency.value=260;g.gain.value=[.16,.075,.045,.018][i];o.connect(filter);filter.connect(g);g.connect(audioMusicGain);o.start();musicNodes.push(o,g,filter);});
 const pulse=c.createOscillator(),pg=c.createGain();pulse.type='sine';pulse.frequency.value=43;pg.gain.value=.045;pulse.connect(pg);pg.connect(audioMusicGain);pulse.start();musicNodes.push(pulse,pg);
 const motif=c.createOscillator(),mg=c.createGain(),mf=c.createBiquadFilter();motif.type='sawtooth';motif.frequency.value=146.83;mf.type='lowpass';mf.frequency.value=520;mg.gain.value=.012;motif.connect(mf);mf.connect(mg);mg.connect(audioMusicGain);motif.start();musicNodes.push(motif,mg,mf);
 const notes=[146.83,174.61,130.81,110,146.83,196,174.61,130.81];let step=0;
 musicTimer=setInterval(()=>{if(!audioContext||!musicStarted)return;const now=audioContext.currentTime;motif.frequency.setTargetAtTime(notes[step++%notes.length],now,.22);},1450);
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

function ejectCasing(){const layer=$('casingLayer');if(!layer)return;const shell=document.createElement('span');shell.className='spent-casing';shell.style.setProperty('--sx',(53+Math.random()*5)+'%');shell.style.setProperty('--sy',(70+Math.random()*5)+'%');shell.style.setProperty('--dx',(55+Math.random()*55)+'px');shell.style.setProperty('--dy',(100+Math.random()*65)+'px');shell.style.setProperty('--spin',(520+Math.random()*520)+'deg');layer.appendChild(shell);shell.addEventListener('animationend',()=>shell.remove(),{once:true});playCasingDrop();}
function fireOnce(){if(reloading)return;if(ammo<=0){stopAutoFire();toast('SEM MUNIÇÃO · RECARREGUE');$('ammoState').textContent='SEM MUNIÇÃO';return;}ammo--;updateAmmo();playSfx('shot');ejectCasing();$('ammoState').textContent='DISPARO AUTOMÁTICO';$('fireBtn').classList.add('firing');const weapon=$('trainingWeapon');weapon.classList.remove('weapon-fire');void weapon.offsetWidth;weapon.classList.add('weapon-fire');setTimeout(()=>weapon.classList.remove('weapon-fire'),220);if(navigator.vibrate&&localStorage.getItem('fpsar_vibration')!=='0')navigator.vibrate(20);setTimeout(()=>$('fireBtn').classList.remove('firing'),100);setTimeout(()=>{if(!autoFireTimer)$('ammoState').textContent=ammo===0?'SEM MUNIÇÃO':'PRONTO';},140);}
function stopAutoFire(){if(autoFireTimer){clearInterval(autoFireTimer);autoFireTimer=null;}}
$('fireBtn').addEventListener('pointerdown',e=>{e.preventDefault();if(autoFireTimer||reloading)return;fireOnce();if(ammo>0)autoFireTimer=setInterval(fireOnce,145);});
['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(type=>$('fireBtn').addEventListener(type,stopAutoFire));
window.addEventListener('pointerup',stopAutoFire);window.addEventListener('blur',stopAutoFire);
$('reloadBtn').onclick=()=>{if(reloading||ammo===30||reserve===0){if(reserve===0)toast('SEM RESERVA');return;}reloading=true;playSfx('reload');$('ammoState').textContent='RECARREGANDO';$('reloadBtn').classList.add('reloading');$('trainingWeapon').classList.add('weapon-reload');toast('RECARREGANDO...');setTimeout(()=>{const needed=30-ammo,loaded=Math.min(needed,reserve);ammo+=loaded;reserve-=loaded;reloading=false;$('reloadBtn').classList.remove('reloading');$('trainingWeapon').classList.remove('weapon-reload');updateAmmo();$('ammoState').textContent='PRONTO';toast('ARMA RECARREGADA');},1500);};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

/* Interface de acerto para ser chamada pelo sistema de alvos quando houver colisão confirmada. */
window.registerTargetHit=function(points=100){const marker=$('hitMarker');if(!marker)return;$('hitScore').textContent='+'+Math.max(0,Number(points)||0);marker.classList.remove('show');void marker.offsetWidth;marker.classList.add('show');tone(880,.09,'sine',.08,260);};

