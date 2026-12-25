'use strict';
const pages=[...document.querySelectorAll('[data-page]')];
const controls=document.getElementById('page-controls');
const previous=document.getElementById('previous');
const next=document.getElementById('next');
const progressLabel=document.getElementById('progress-label');
const progressFill=document.getElementById('progress-fill');
const envelope=document.getElementById('open-santa');
let currentPage=0;
const lastPage=pages.length-1;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function goTo(index){
  if(!Number.isInteger(index) || index<0 || index>lastPage) return;
  currentPage=index;
  pages.forEach((page,i)=>{const active=i===index;page.hidden=!active;page.classList.toggle('active',active);});
  controls.hidden=index===0 || index===lastPage;
  previous.disabled=index===0;
  next.disabled=index===lastPage;
  // The sealed envelope has its own meaningful open interaction.
  next.hidden=index===5 || (index===9 && giftNote.hidden);
  progressLabel.textContent=`${Math.min(index,10)} / 10`;
  progressFill.style.width=`${Math.min(index/10,1)*100}%`;
  window.scrollTo({top:0,behavior:'instant'});
  if(index!==0){const heading=pages[index].querySelector('h2');if(heading)heading.focus({preventScroll:true});}
}
previous.addEventListener('click',()=>goTo(currentPage-1));
next.addEventListener('click',()=>goTo(currentPage+1));
document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>goTo(Number(b.dataset.goto))));
envelope.addEventListener('click',()=>{
  envelope.classList.add('opened');
  envelope.disabled=true;
  const duration=reducedMotion?0:650;
  setTimeout(()=>{goTo(6);envelope.classList.remove('opened');envelope.disabled=false;},duration);
});

const giftButton=document.getElementById('open-gift');
const giftNote=document.getElementById('gift-note');
const giftHint=document.getElementById('gift-hint');
giftButton.addEventListener('click',()=>{
  const open=giftNote.hidden;
  giftNote.hidden=!open;
  giftButton.classList.toggle('opened',open);
  giftButton.setAttribute('aria-expanded',String(open));
  giftHint.textContent=open?'Un regalito con todo mi cariño':'Toca el regalito';
  if(currentPage===9)next.hidden=!open;
  if(open)giftNote.scrollIntoView({block:'nearest',behavior:reducedMotion?'instant':'smooth'});
});

const photoDialog=document.getElementById('photo-dialog');
const dialogImg=document.getElementById('dialog-img');
const dialogCaption=document.getElementById('dialog-caption');
document.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{
  dialogImg.src=button.dataset.photo;
  dialogImg.alt=button.querySelector('img').alt;
  dialogCaption.textContent=button.dataset.caption;
  if(typeof photoDialog.showModal==='function')photoDialog.showModal();
  else photoDialog.setAttribute('open','');
}));
function closePhoto(){if(photoDialog.open&&typeof photoDialog.close==='function')photoDialog.close();else photoDialog.removeAttribute('open');}
document.getElementById('close-photo').addEventListener('click',closePhoto);
photoDialog.addEventListener('click',(e)=>{if(e.target===photoDialog)closePhoto();});

// Horizontal swiping changes pages only when the user's gesture is truly horizontal.
let swipeStart=null;
const book=document.getElementById('book');
book.addEventListener('touchstart',(event)=>{
 if(event.touches.length===1)swipeStart={x:event.touches[0].clientX,y:event.touches[0].clientY};
},{passive:true});
book.addEventListener('touchend',(event)=>{
 if(!swipeStart || !event.changedTouches.length)return;
 const dx=event.changedTouches[0].clientX-swipeStart.x;
 const dy=event.changedTouches[0].clientY-swipeStart.y;
 swipeStart=null;
 if(Math.abs(dx)<105||Math.abs(dx)<Math.abs(dy)*1.8)return;
 if(event.target.closest('button, dialog, a'))return;
 if(currentPage===0||currentPage===5||currentPage===9)return;
 if(dx<0&&currentPage<lastPage)goTo(currentPage+1);
 if(dx>0&&currentPage>1)goTo(currentPage-1);
},{passive:true});

if(!reducedMotion){
 const snow=document.getElementById('snow');
 for(let i=0;i<19;i++){
  const flake=document.createElement('span');
  flake.className='snowflake';flake.textContent=i%3?'·':'✧';
  flake.style.setProperty('--x',((i*37+13)%100)+'%');
  flake.style.setProperty('--fs',(i%4*3+9)+'px');
  flake.style.setProperty('--dur',(i%5*3+15)+'s');
  flake.style.setProperty('--delay',(-i*2.7)+'s');
  snow.appendChild(flake);
 }
}
goTo(0);
