const $=id=>document.getElementById(id);
const screens=[...document.querySelectorAll('.screen')];
function show(id){screens.forEach(s=>s.classList.toggle('active',s.id===id));}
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
$('soundToggle').onchange=e=>localStorage.setItem('fpsar_sound',e.target.checked?'1':'0');$('vibrationToggle').onchange=e=>localStorage.setItem('fpsar_vibration',e.target.checked?'1':'0');$('quality').onchange=e=>localStorage.setItem('fpsar_quality',e.target.value);
try{$('soundToggle').checked=localStorage.getItem('fpsar_sound')!=='0';$('vibrationToggle').checked=localStorage.getItem('fpsar_vibration')!=='0';const savedQuality=localStorage.getItem('fpsar_quality');if(savedQuality)$('quality').value=savedQuality;}catch(e){}
if(location.search.includes('room=')){const code=new URLSearchParams(location.search).get('room');$('joinCode').value=(code||'').toUpperCase();show('join');}
let cameraStream=null,ammo=30,reserve=120,reloading=false,toastTimer;
function toast(msg){const el=$('trainingToast');el.textContent=msg;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),1500);}
async function enterTraining(){show('training');$('cameraStatus').textContent='SOLICITANDO ACESSO À CÂMERA';try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Câmera indisponível. Abra o jogo em HTTPS no Chrome.');cameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});$('trainingCamera').srcObject=cameraStream;await $('trainingCamera').play();$('cameraStatus').textContent='CÂMERA ATIVA · AMBIENTE REAL';}catch(err){$('cameraStatus').textContent='CÂMERA NÃO DISPONÍVEL';toast(err.name==='NotAllowedError'?'Permita o acesso à câmera para jogar.':(err.message||'Não foi possível abrir a câmera.'));}}
$('trainingBtn').onclick=enterTraining;
function stopTraining(){if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;}$('trainingCamera').srcObject=null;show('home');}
$('trainingBack').onclick=stopTraining;
function updateAmmo(){$('ammoCount').innerHTML=ammo+' <i>/ '+reserve+'</i>';}
$('fireBtn').addEventListener('pointerdown',e=>{e.preventDefault();if(reloading)return;if(ammo<=0){toast('SEM MUNIÇÃO · RECARREGUE');return;}ammo--;updateAmmo();$('ammoState').textContent='DISPARO';$('fireBtn').classList.add('firing');const weapon=$('trainingWeapon');weapon.classList.remove('weapon-fire');void weapon.offsetWidth;weapon.classList.add('weapon-fire');setTimeout(()=>weapon.classList.remove('weapon-fire'),160);if(navigator.vibrate&&localStorage.getItem('fpsar_vibration')!=='0')navigator.vibrate(25);setTimeout(()=>$('fireBtn').classList.remove('firing'),110);setTimeout(()=>{$('ammoState').textContent=ammo===0?'SEM MUNIÇÃO':'PRONTO';},140);});
$('reloadBtn').onclick=()=>{if(reloading||ammo===30||reserve===0){if(reserve===0)toast('SEM RESERVA');return;}reloading=true;$('ammoState').textContent='RECARREGANDO';$('reloadBtn').classList.add('reloading');$('trainingWeapon').classList.add('weapon-reload');toast('RECARREGANDO...');setTimeout(()=>{const needed=30-ammo,loaded=Math.min(needed,reserve);ammo+=loaded;reserve-=loaded;reloading=false;$('reloadBtn').classList.remove('reloading');$('trainingWeapon').classList.remove('weapon-reload');updateAmmo();$('ammoState').textContent='PRONTO';toast('ARMA RECARREGADA');},1500);};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
