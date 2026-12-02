(()=>{'use strict';
const grid=document.getElementById('collectionGrid');if(!grid)return;
const PREFIX='lm-xmas-collection-',LEGACY='lm-xmas-collection-v1';
const moscow=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',month:'2-digit',year:'numeric'}).formatToParts(new Date());
const month=Number(moscow.find(x=>x.type==='month').value),year=Number(moscow.find(x=>x.type==='year').value);
const currentSeason=month===1?year-1:year;
const read=key=>{try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){return false}};
/* Migrate the original single collection once, including when the event is closed. */
const legacy=read(LEGACY),currentKey=PREFIX+currentSeason;
if(legacy.length&&!localStorage.getItem(currentKey)){write(currentKey,legacy);try{localStorage.removeItem(LEGACY)}catch(e){}}
const keys=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PREFIX)&&Array.isArray(read(k))&&read(k).length)keys.push(k)}}catch(e){}
keys.sort((a,b)=>Number(b.slice(PREFIX.length))-Number(a.slice(PREFIX.length)));
const groups=keys.map(key=>{const y=Number(key.slice(PREFIX.length));return{key,year:y,label:'Зимний сезон '+y+'–'+(y+1),cards:read(key)}}).filter(g=>g.cards.length);
const modal=document.getElementById('cardStoryModal');
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const lookup=new Map();
grid.innerHTML=groups.length?groups.map(group=>'<section class="collection-season"><h3>🎄 '+esc(group.label)+'</h3><div class="xmas-grid">'+group.cards.map((card,index)=>{const token=group.key+'|'+index;lookup.set(token,card);return '<article class="xmas-mini"><button class="xmas-mini-icon" type="button" data-card-token="'+esc(token)+'" aria-label="Открыть историю карточки">'+esc(card.icon||'❄️')+'</button><span>'+esc(card.title||'Зимняя карточка')+'</span><small>Карточка №'+esc(card.id??index+1)+'</small><em>Нажми на картинку, чтобы прочитать историю</em></article>'}).join('')+'</div></section>').join(''):'<p class="xmas-note">Пока коллекция пуста. Собранные карточки появятся здесь после открытия подарков в новогоднем событии.</p>';
const close=()=>{if(modal)modal.hidden=true};
grid.addEventListener('click',e=>{const btn=e.target.closest('[data-card-token]');if(!btn||!modal)return;const card=lookup.get(btn.dataset.cardToken);if(!card)return;document.getElementById('storyModalIcon').textContent=card.icon||'❄️';document.getElementById('storyModalTitle').textContent=card.title||'Зимняя карточка';document.getElementById('storyModalNumber').textContent='КОЛЛЕКЦИОННАЯ КАРТОЧКА № '+String(card.id??'—').padStart(4,'0');document.getElementById('storyModalText').textContent=card.desc||'История этой находки пока хранит свои тайны.';modal.hidden=false});
if(modal){modal.addEventListener('click',e=>{if(e.target.closest('[data-close-story]'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}
})();