const $=id=>document.getElementById(id);
let audioContext=null,audioMaster=null,audioSfxGain=null,audioMusicGain=null,musicNodes=[],musicStarted=false,musicTimer=null;
function audioReady(){if(!$('soundToggle')||!$('soundToggle').checked)return null;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!audioContext){audioContext=new C();audioMaster=audioContext.createGain();audioMaster.gain.value=.82;audioMaster.connect(audioContext.destination);audioSfxGain=audioContext.createGain();audioMusicGain=audioContext.createGain();audioSfxGain.connect(audioMaster);audioMusicGain.connect(audioMaster);}if(audioContext.state==='suspended')audioContext.resume();audioSfxGain.gain.setTargetAtTime((Number($('sfxVolume')?.value??localStorage.getItem('fpsar_sfx_volume')??75)/100),audioContext.currentTime,.04);audioMusicGain.gain.setTargetAtTime((Number($('musicVolume')?.value??localStorage.getItem('fpsar_music_volume')??35)/100),audioContext.currentTime,.04);return audioContext;}catch(e){return null;}}
function tone(freq,duration,type='sine',volume=.12,slide=0){const c=audioReady();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),c.currentTime+duration);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(volume,c.currentTime+.012);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(g);g.connect(audioSfxGain);o.start();o.stop(c.currentTime+duration+.03);}
function noise(duration,volume,filterFreq){const c=audioReady();if(!c)return;const n=Math.floor(c.sampleRate*duration),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=filterFreq;g.gain.setValueAtTime(volume,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);src.connect(f);f.connect(g);g.connect(audioSfxGain);src.start();}
function playSfx(kind){if(!$('soundToggle')?.checked)return;if(kind==='tap'){tone(640,.055,'square',.035,120);}else if(kind==='shot'){noise(.16,.34,1800);tone(105,.13,'sawtooth',.16,-55);}else if(kind==='reload'){tone(480,.08,'triangle',.08,-170);setTimeout(()=>tone(260,.13,'triangle',.09,-70),240);setTimeout(()=>tone(720,.09,'square',.045,-240),1080);}}
function startMenuMusic(){if(musicStarted||!$('soundToggle')?.checked)return;const c=audioReady();if(!c)return;musicStarted=true;const pad=[110,164.81,220,329.63];pad.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type=i===1?'triangle':'sine';o.frequency.value=f;g.gain.value=[.032,.018,.014,.007][i];o.connect(g);g.connect(audioMusicGain);o.start();musicNodes.push(o,g);});const melody=c.createOscillator(),melodyGain=c.createGain();melody.type='sine';melody.frequency.value=220;melodyGain.gain.value=.008;melody.connect(melodyGain);melodyGain.connect(audioMusicGain);melody.start();musicNodes.push(melody,melodyGain);const notes=[220,261.63,329.63,293.66,196,220,261.63,246.94];let step=0;musicTimer=setInterval(()=>{if(!audioContext||!musicStarted)return;melody.frequency.setTargetAtTime(notes[step++%notes.length],audioContext.currentTime,.16);},1150);}
function stopMenuMusic(){if(!musicStarted)return;if(musicTimer){clearInterval(musicTimer);musicTimer=null;}musicNodes.forEach(n=>{try{if(n.stop)n.stop();n.disconnect();}catch(e){}});musicNodes=[];musicStarted=false;}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(!$('training')?.classList.contains('active'))startMenuMusic();if(!['fireBtn','reloadBtn'].includes(b.id))playSfx('tap');},{capture:true});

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
$('soundToggle').onchange=e=>{localStorage.setItem('fpsar_sound',e.target.checked?'1':'0');if(!e.target.checked)stopMenuMusic();else if($('home')?.classList.contains('active'))startMenuMusic();};function setVolume(which,value){const v=Math.max(0,Math.min(100,Number(value)||0));const key=which==='music'?'fpsar_music_volume':'fpsar_sfx_volume';localStorage.setItem(key,String(v));const slider=$(which==='music'?'musicVolume':'sfxVolume'),label=$(which==='music'?'musicVolumeValue':'sfxVolumeValue');if(slider&&slider.value!==String(v))slider.value=String(v);if(label)label.textContent=v+'%';if(audioContext&&audioMaster)audioReady();} $('musicVolume').oninput=e=>setVolume('music',e.target.value);$('sfxVolume').oninput=e=>setVolume('sfx',e.target.value);$('vibrationToggle').onchange=e=>localStorage.setItem('fpsar_vibration',e.target.checked?'1':'0');$('quality').onchange=e=>localStorage.setItem('fpsar_quality',e.target.value);
try{$('soundToggle').checked=localStorage.getItem('fpsar_sound')!=='0';$('vibrationToggle').checked=localStorage.getItem('fpsar_vibration')!=='0';const mv=localStorage.getItem('fpsar_music_volume'),sv=localStorage.getItem('fpsar_sfx_volume');if(mv!==null)$('musicVolume').value=mv;if(sv!==null)$('sfxVolume').value=sv;$('musicVolumeValue').textContent=$('musicVolume').value+'%';$('sfxVolumeValue').textContent=$('sfxVolume').value+'%';const savedQuality=localStorage.getItem('fpsar_quality');if(savedQuality)$('quality').value=savedQuality;}catch(e){}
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

/* Recorta apenas o fundo preto conectado às bordas, preservando as partes escuras do rifle. */
(function removeWeaponBackdrop(){
 const img=$('trainingWeapon');if(!img)return;
 const process=()=>{if(img.dataset.backdropRemoved==='1'||!img.naturalWidth)return;img.dataset.backdropRemoved='1';
  try{
   const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
   const frame=ctx.getImageData(0,0,canvas.width,canvas.height),px=frame.data,w=canvas.width,h=canvas.height,total=w*h;
   const seen=new Uint8Array(total),queue=new Int32Array(total);let head=0,tail=0;
   const isBackdrop=i=>{const p=i*4,r=px[p],g=px[p+1],b=px[p+2];return Math.max(r,g,b)<58 && Math.max(r,g,b)-Math.min(r,g,b)<34;};
   const add=i=>{if(i<0||i>=total||seen[i]||!isBackdrop(i))return;seen[i]=1;queue[tail++]=i;};
   for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=1;y<h-1;y++){add(y*w);add(y*w+w-1);}
   while(head<tail){const i=queue[head++];const p=i*4;px[p+3]=0;const x=i%w;
    if(x>0)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<total-w)add(i+w);
    if(x>0&&i>=w)add(i-w-1);if(x<w-1&&i>=w)add(i-w+1);if(x>0&&i<total-w)add(i+w-1);if(x<w-1&&i<total-w)add(i+w+1);
   }
   ctx.putImageData(frame,0,0);img.src=canvas.toDataURL('image/png');
  }catch(err){img.style.opacity='1';img.style.mixBlendMode='normal';}
 };
 if(img.complete)process();else img.addEventListener('load',process,{once:true});
})();
