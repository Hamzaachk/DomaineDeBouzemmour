'use strict';
const $=sel=>document.querySelector(sel), all=sel=>Array.from(document.querySelectorAll(sel));
const html=document.documentElement, mast=$('#mast'), language=$('#language'), languages=$('#languages'), mob=$('#mobile-menu'), burger=$('.hamb');
const env=$('#environment'), soundtrack=$('#movieAudio'), film=$('#film'), album=$('#album'), order=$('#order');
const motion=matchMedia('(prefers-reduced-motion: reduce)'), stacked=matchMedia('(max-height: 620px)');
const harvest={year:2026, litres:5, dhPerLitre:55, phone:'212788515076'};
const chat=message=>'https://wa.me/'+harvest.phone+'?text='+encodeURIComponent(message);
let lang='fr', qty=1;
const t=key=>lexicon[lang][key]??lexicon.fr[key]??'';
all('[data-t]').forEach(el=>{lexicon.fr[el.dataset.t]=el.textContent});
function localize(code){
  lang=['fr','ar','en'].includes(code)?code:'fr';
  html.lang=lang;html.dir=lang==='ar'?'rtl':'ltr';document.title=t('title');
  all('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  all('[data-alt]').forEach(el=>el.alt=t(el.dataset.alt));
  all('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));
  all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  all('[data-chat]').forEach(a=>a.href=chat(t('askMessage')));
  $('#language span').textContent=lang==='ar'?'عربي':lang.toUpperCase();
  $('#album').setAttribute('aria-label',t('openAlbum'));
  updateOrder();soundDisplay();schedule();
}
function closeLang(){languages.hidden=true;language.setAttribute('aria-expanded','false')}
language.onclick=()=>{languages.hidden=!languages.hidden;language.setAttribute('aria-expanded',!languages.hidden)};
document.addEventListener('click',e=>{if(!e.target.closest('.langs'))closeLang()});
function menu(open){
  mast.classList.toggle('expanded',open);burger.setAttribute('aria-expanded',open);
  mob.hidden=!open;html.classList.toggle('lock',open||!!$('dialog[open]'));
  $('main').inert=open;$('footer').inert=open;
}
burger.onclick=()=>menu(mob.hidden);
all('#mobile-menu a,.brand').forEach(a=>a.addEventListener('click',()=>menu(false)));
all('[data-lang]').forEach(b=>b.onclick=()=>{
  localize(b.dataset.lang);closeLang();menu(false);
  try{localStorage.setItem('bouzemmour:language',lang)}catch{}
  (innerWidth>650?language:burger).focus();
});
function openDialog(dialog){
  closeLang();menu(false);
  const previous=$('dialog[open]');if(previous)previous.close();
  dialog.showModal();dialog.scrollTop=0;html.classList.add('lock');
}
all('dialog').forEach(d=>{
  $('[id="'+d.id+'"] [data-close]').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d&&(e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right))d.close()};
  d.onclose=()=>{if(d===film)stopFilm();if(!$('dialog[open]'))html.classList.remove('lock')};
});
$('[data-info]').onclick=()=>openDialog($('#info'));
function price(n){return n.toLocaleString('fr-FR')+(lang==='ar'?' درهم':' DH')}
function updateOrder(){
  const litres=qty*harvest.litres, amount=price(litres*harvest.dhPerLitre);
  const volumeAr=litres+(litres<=10?' لترات':' لترًا');
  $('#quantity').value=qty;$('#cost').textContent=(lang==='ar'?volumeAr:litres+' L')+' · '+amount;
  $('[data-price]').textContent=price(harvest.litres*harvest.dhPerLitre);
  $('[data-minus]').disabled=qty===1;
  $('[data-plus]').disabled=qty===19;
  const msgs={
    fr:'Bonjour, je souhaite commander '+qty+' bidon'+(qty===1?'':'s')+' de 5 L de votre huile d’olive (récolte 2026), soit '+litres+' L pour '+amount+'. Pouvez-vous me confirmer la disponibilité et le prochain retrait à Essaouira ?',
    en:'Hello, I’d like to order '+qty+' × 5 L of your 2026 olive oil ('+litres+' L for '+amount+'). Could you confirm availability and a pickup time in Essaouira?',
    ar:'السلام عليكم، أود طلب زيت الزيتون لموسم 2026. عدد العبوات من فئة 5 لترات هو '+qty+'، والمجموع '+volumeAr+' بسعر '+amount+'. هل يمكنكم تأكيد توفر الكمية وموعد الاستلام بالصويرة؟'
  };
  $('#draft').href=chat(msgs[lang]);
}
$('[data-minus]').onclick=()=>{qty=Math.max(1,qty-1);updateOrder()};
$('[data-plus]').onclick=()=>{qty=Math.min(19,qty+1);updateOrder()};
all('[data-order]').forEach(btn=>btn.onclick=()=>openDialog(order));
const collection=['4185','4523','4038','7638','5874','7721'];let current=0;
function showPhoto(index){
  current=(index+collection.length)%collection.length;
  const image=$('#view');image.src='images/'+collection[current]+'.webp';image.alt=t('photo'+current);
  $('#caption').textContent=image.alt;
  all('#thumbs button').forEach((a,i)=>a.setAttribute('aria-pressed',i===current));
}
function showAlbum(index){
  $('#thumbs').replaceChildren();
  collection.forEach((id,i)=>{
    const btn=document.createElement('button'),img=new Image();
    img.src='images/'+id+'.webp';img.alt=t('photo'+i);btn.append(img);btn.onclick=()=>showPhoto(i);$('#thumbs').append(btn);
  });
  showPhoto(index);openDialog(album);
}
all('[data-album]').forEach(b=>b.onclick=()=>showAlbum(Number(b.dataset.album)));
let touch=0;
album.addEventListener('touchstart',e=>touch=e.touches[0].clientX,{passive:true});
album.addEventListener('touchend',e=>{const diff=touch-e.changedTouches[0].clientX;if(Math.abs(diff)>55)showPhoto(current+Math.sign(diff))},{passive:true});
function soundDisplay(){
  const active=!env.paused;
  $('#sound').setAttribute('aria-pressed',active);
  $('#sound span:last-child').textContent=t(active?'soundOn':'soundOff');
  $('#mute').setAttribute('aria-pressed',!soundtrack.muted);
  $('#mute span:last-child').textContent=t(soundtrack.muted?'soundOff':'soundOn');
}
env.volume=.8;
env.onplay=env.onpause=soundDisplay;
$('#sound').onclick=()=>{
  if(!env.paused){env.pause();return}
  env.play().catch(()=>{$('#sound span:last-child').textContent=t('failedAudio')});
};
// Film clock remains usable even on devices with blocked audio playback.
const scenes=['4355','4185','olives','recolte','huile','table'];
const focal=[50,45,72,71,68,52], at=[0,4,8,12,16,20], duration=28;
const frames=$('#frames'),scrubber=$('#seek'),toggle=$('#toggle');
let playhead=0,epoch=0,running=false,restoreAmbient=false,raf=0;
function filmFrame(sec){
  const last=sec>=duration;
  let shown=0;
  at.forEach((start,i)=>{if(sec>=start)shown=i});
  const position=(sec-at[shown])/4;
  Array.from(frames.children).forEach((image,i)=>{
    const age=sec-at[i];
    const alpha=i===0?1:clamp((age+.7)/1.4);
    image.style.opacity=age>4.7&&i<5?0:(i===5?alpha*(1-clamp((age-3.3)/1.2)*.82):alpha);
    if(age>=-1&&age<5)image.style.transform=motion.matches?'':'scale('+(1.01+(i%2?1-age/5:age/5)*.105)+')';
  });
  $('#narrative').textContent=t('story')[shown];
  $('#narrative').style.opacity=Math.min(clamp(position*5),clamp((1-position)*5));
  $('#finale').style.opacity=clamp((sec-24)/1.25);
  scrubber.value=sec;$('#time').textContent='00:'+String(Math.floor(sec)).padStart(2,'0');
  if(last)pauseFilm();
}
function clock(timestamp){
  if(!running)return;
  playhead=Math.min(duration,Math.max(0,(timestamp-epoch)/1000));
  filmFrame(playhead);
  if(running)raf=requestAnimationFrame(clock);
}
function playFilm(){
  if(running)return;
  if(playhead>=duration)playhead=0;
  running=true;epoch=performance.now()-playhead*1000;
  toggle.setAttribute('aria-label',t('pause'));toggle.querySelector('use').setAttribute('href','#pause');
  soundtrack.currentTime=playhead;
  soundtrack.play().catch(()=>{soundtrack.muted=true;soundDisplay()});
  raf=requestAnimationFrame(clock);
}
function pauseFilm(){
  running=false;cancelAnimationFrame(raf);soundtrack.pause();
  toggle.setAttribute('aria-label',t(playhead>=duration?'replay':'play'));toggle.querySelector('use').setAttribute('href','#start');
}
function stopFilm(){pauseFilm();if(restoreAmbient)env.play().catch(()=>{});restoreAmbient=false}
$('[data-play]').onclick=()=>{
  restoreAmbient=!env.paused;env.pause();
  if(!frames.children.length)scenes.forEach((id,i)=>{
    const frame=new Image();frame.alt='';frame.src='images/'+id+'.webp';frame.style.setProperty('--focal',focal[i]+'%');frames.append(frame)
  });
  playhead=0;filmFrame(0);openDialog(film);soundDisplay();playFilm();
};
toggle.onclick=()=>running?pauseFilm():playFilm();
$('#mute').onclick=()=>{soundtrack.muted=!soundtrack.muted;if(!soundtrack.muted&&running&&soundtrack.paused)soundtrack.play().catch(()=>{soundtrack.muted=true;soundDisplay()});soundDisplay()};
scrubber.oninput=()=>{playhead=Number(scrubber.value);epoch=performance.now()-playhead*1000;soundtrack.currentTime=playhead;filmFrame(playhead)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pauseFilm()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog[open]')){if(!languages.hidden){closeLang();language.focus()}if(!mob.hidden){menu(false);burger.focus()}}
  if(album.open&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showPhoto(current+(e.key==='ArrowRight'?1:-1))}
  if(film.open&&e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();toggle.click()}
});
// The two pinned scenes share the same progress value. No scroll interception.
const hero=$('.hero'),vista=$('.vista'),journey=$('.journey'),oil=$('.pouring'),picking=$('.picking'),product=$('.product-picture');
const sections=all('.links a').map(a=>[a,$(a.hash)]);
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
let queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}
function draw(){
  queued=false;
  const view=innerHeight,y=window.scrollY,h=hero.offsetHeight;
  const v=vista.getBoundingClientRect(),j=journey.getBoundingClientRect(),p=product.getBoundingClientRect();
  const still=motion.matches,plain=still||stacked.matches;
  let active;sections.forEach(([a,el])=>{if(el.getBoundingClientRect().top<view*.4)active=a});
  sections.forEach(([a])=>{if(a===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  mast.classList.toggle('scrolled',y>60);
  mast.style.setProperty('--read',clamp(y/Math.max(1,html.scrollHeight-view)));
  if(y<h+200){
    const z=still?0:clamp(y/h);
    hero.style.setProperty('--lift',z*h*.21+'px');
    hero.style.setProperty('--enlarge',1.025+z*.16);
    hero.style.setProperty('--intro-opacity',1-smooth(z*2));
    hero.style.setProperty('--intro-top',-z*h*.12+'px');
  }
  const through=still?1:clamp((view-v.top)/view);
  vista.style.setProperty('--inset',(1-smooth(through))*9+'%');
  vista.style.setProperty('--grove-y',still?'0%':(clamp((view-v.top)/(view+v.height))-.5)*10+'%');
  const phase=plain?0:clamp(-j.top/Math.max(1,j.height-$('.chapters').offsetHeight));
  const mix=smooth((phase-.3)/.4);
  journey.style.setProperty('--phase',mix);
  journey.style.setProperty('--out',plain?0:smooth((phase-.28)/.2));journey.style.setProperty('--in',plain?1:smooth((phase-.50)/.20));
  picking.style.setProperty('--zoom',1+phase*.18);
  oil.style.setProperty('--zoom',plain?1:1+(1-phase)*.17);
  oil.inert=!plain&&mix<.5;picking.inert=!plain&&mix>=.5;
  product.style.setProperty('--pack',still?1:1+.07*(1-smooth((view-p.top)/(view*.9))));
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>900&&!mob.hidden)menu(false);schedule()});
motion.addEventListener('change',schedule);
if(matchMedia('(pointer:fine)').matches)hero.addEventListener('pointermove',e=>{
  if(motion.matches)return;
  hero.style.setProperty('--mx',(e.clientX/innerWidth-.5)*-14+'px');hero.style.setProperty('--my',(e.clientY/innerHeight-.5)*-10+'px');
});
if('IntersectionObserver' in window&&!motion.matches){
  html.classList.add('motion');
  const observer=new IntersectionObserver(entries=>{entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('visible');observer.unobserve(target)}})},{threshold:.08});
  all('.reveal').forEach(el=>observer.observe(el));
}
let chosen;
try{chosen=localStorage.getItem('bouzemmour:language')}catch{}
localize(new URLSearchParams(location.search).get('lang')||chosen||'fr');
if(location.hash==='#commander')openDialog(order);
window.addEventListener('hashchange',()=>{if(location.hash==='#commander')openDialog(order)});
window.addEventListener('load',schedule);

