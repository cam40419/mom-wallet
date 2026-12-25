// Wallet interactions and browser-local redemption history.
const KEY='the-mom-wallet-2026-v1';
let used={}, active=0;
try{used=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch{}
const $=id=>document.getElementById(id), deck=$('deck'), dots=$('dots'), dlg=$('confirmation');
const format=n=>String(n).padStart(2,'0');
function save(){try{localStorage.setItem(KEY,JSON.stringify(used));}catch{}}
function draw(){
 deck.innerHTML=COUPONS.map((c,i)=>`<article aria-label="${c.name}" data-index="${i}" class="coupon${i===active?' active':''}${used[c.id]&&!c.unlimited?' used':''}" style="--card:${c.color};--ink:${c.ink}"><div class="art ${c.art}" aria-hidden="true">${c.symbol||''}</div><div class="card-top"><span class="category"><i class="cat-dot"></i>${c.category}</span><span class="status">${c.unlimited?'∞ Unlimited':used[c.id]?'Redeemed':'Available'}</span></div><div class="card-middle"><div class="card-kicker">${c.kicker}</div><h2>${c.title}</h2></div><div class="ticket-hole left"></div><div class="ticket-hole right"></div><div class="card-bottom"><span>For Mom · From ${c.from}</span><span>${c.unlimited?'Never expires':'One redemption'}</span></div></article>`).join('');
 dots.innerHTML=COUPONS.map((c,i)=>`<button class="dot${i===active?' selected':''}" aria-label="View ${c.name}" aria-current="${i===active?'true':'false'}" data-index="${i}"></button>`).join('');
 refresh();
}
function refresh(){
 const c=COUPONS[active], count=COUPONS.filter(c=>!c.unlimited&&used[c.id]).length;
 $('summary-text').textContent=`${7-count} of 7 single-use gifts left`;
 $('progress-fill').style.width=`${(7-count)/7*100}%`;
 $('position').textContent=`${format(active+1)} / ${format(COUPONS.length)}`;
 $('detail-name').textContent=c.name;
 $('description').textContent=c.desc;
 $('term').textContent=c.unlimited?'Unlimited':used[c.id]?'Redeemed':'One time';
 $('redeem').textContent=c.unlimited?'Claim a hug':used[c.id]?'Undo redemption':'Redeem coupon';
 $('redeem').classList.toggle('secondary',!c.unlimited&&!!used[c.id]);
 $('previous').disabled=active===0; $('next').disabled=active===COUPONS.length-1;
 [...deck.children].forEach((el,i)=>{el.classList.toggle('active',i===active);el.classList.toggle('used',!!used[COUPONS[i].id]&&!COUPONS[i].unlimited);el.querySelector('.status').textContent=COUPONS[i].unlimited?'∞ Unlimited':used[COUPONS[i].id]?'Redeemed':'Available'});
 [...dots.children].forEach((el,i)=>{el.classList.toggle('selected',i===active);el.setAttribute('aria-current',String(i===active));});
}
function go(i,smooth=true){
 active=Math.max(0,Math.min(COUPONS.length-1,i));const el=deck.children[active];
 deck.scrollTo({left:el.offsetLeft-deck.children[0].offsetLeft,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'}); refresh();
}
let scheduled=false;
deck.addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;let best=0,min=Infinity;const origin=deck.children[0].offsetLeft;[...deck.children].forEach((el,i)=>{const d=Math.abs(el.offsetLeft-origin-deck.scrollLeft);if(d<min){min=d;best=i}});if(best!==active){active=best;refresh()}});},{passive:true});
dots.addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(b)go(+b.dataset.index)});
deck.addEventListener('click',e=>{const el=e.target.closest('[data-index]');if(el&&+el.dataset.index!==active)go(+el.dataset.index)});
$('previous').onclick=()=>go(active-1);$('next').onclick=()=>go(active+1);
deck.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(active+(e.key==='ArrowLeft'?-1:1))}});
window.addEventListener('resize',()=>go(active,false));
let timer;
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2800)}
$('redeem').onclick=()=>{
 const c=COUPONS[active];
 if(c.unlimited){$('modal-title').textContent='A hug is always available.';$('modal-copy').textContent='Tell me when you want to collect it. This pass never runs out!';$('confirm').textContent='Love you!';$('confirm').onclick=()=>{dlg.close();toast('Unlimited hugs, always. ♥')};$('cancel').hidden=true;}
 else if(used[c.id]){$('modal-title').textContent='Make this coupon available again?';$('modal-copy').textContent='This will put the gift back in your wallet.';$('confirm').textContent='Undo redemption';$('confirm').onclick=()=>{delete used[c.id];save();refresh();dlg.close();toast('Coupon restored.')};$('cancel').hidden=false;}
 else{$('modal-title').textContent='Redeem '+c.name+'?';$('modal-copy').textContent='Show me this coupon or text me to arrange it. Mark it redeemed when you’re ready to use it.';$('confirm').textContent='Mark as redeemed';$('confirm').onclick=()=>{used[c.id]=true;save();refresh();dlg.close();toast('Redeemed! Looking forward to it.')};$('cancel').hidden=false;}
 dlg.showModal();
};
$('cancel').onclick=()=>dlg.close();
$('share').onclick=async()=>{
 const url=location.href.split('#')[0],text='Merry Christmas, Mom! Here’s your digital coupon wallet.';
 if(navigator.share){try{await navigator.share({title:'The Mom Wallet',text,url});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);toast('Wallet link copied!')}catch{prompt('Copy the link to share:',url)}
};
draw();
