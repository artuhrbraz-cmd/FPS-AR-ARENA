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
$('createRoom').onclick=createRoom;
$('joinRoom').onclick=()=>show('join');
$('joinSubmit').onclick=()=>{$('joinNotice').textContent='A conexão online ainda não está ativa. O código digitado não será usado para entrar em uma partida nesta versão.';};
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(activeRoom);$('copyCode').textContent='CÓDIGO COPIADO';}catch(e){$('roomNote').textContent='Seu código é '+activeRoom+'. Selecione e copie o código acima.';}};
$('shareInvite').onclick=async()=>{const url=location.origin+'/?room='+encodeURIComponent(activeRoom);try{if(navigator.share)await navigator.share({title:'Convite FPS AR ARENA',text:'Entre na minha sala: '+activeRoom,url});else{await navigator.clipboard.writeText(url);$('roomNote').textContent='Link de convite copiado. A conexão multiplayer será ativada em breve.';}}catch(e){}};
$('exitMenu').onclick=$('exitTop').onclick=()=>{$('exitDialog').hidden=false;};
$('continueBtn').onclick=()=>$('exitDialog').hidden=true;
$('soundToggle').onchange=e=>localStorage.setItem('fpsar_sound',e.target.checked?'1':'0');
$('vibrationToggle').onchange=e=>localStorage.setItem('fpsar_vibration',e.target.checked?'1':'0');
$('quality').onchange=e=>localStorage.setItem('fpsar_quality',e.target.value);
if(location.search.includes('room=')){const code=new URLSearchParams(location.search).get('room');$('joinCode').value=(code||'').toUpperCase();show('join');}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
