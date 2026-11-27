(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var header=$('.site-header'),bar=$('#progress'),topBtn=$('#top'),nav=$('#nav'),menu=$('.menu-btn');

/* typing animation */
var words=['Future English Teacher','Technical Writing Student','Developing Communicator','Lifelong Learner'],wi=0,ci=0,del=false,el=$('#typed');
function type(){var w=words[wi];ci+=del?-1:1;el.textContent=w.slice(0,ci);var d=del?45:90;
 if(!del&&ci===w.length){del=true;d=1400}else if(del&&ci===0){del=false;wi=(wi+1)%words.length;d=350}setTimeout(type,d)}
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=words[0]}else{type()}

/* toast + copy email */
var toastEl=$('#toast'),tt;window.cc_toast=function(m){toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('show')},2600)};
$$('.copy').forEach(function(b){b.addEventListener('click',function(){var v=b.dataset.copy;
 function ok(){window.cc_toast('Email address copied!');var l=$('span',b);l.textContent='Copied';setTimeout(function(){l.textContent='Copy'},1800)}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(ok,function(){window.cc_toast(v)})}else{window.cc_toast(v)}})});

/* sidebar: mobile drawer + desktop collapse */
var body=document.body,cbtn=$('.collapse-btn'),scrim=$('.scrim');
function setNav(o){body.classList.toggle('nav-open',o);menu.setAttribute('aria-expanded',o)}
menu.addEventListener('click',function(){setNav(!body.classList.contains('nav-open'))});
scrim.addEventListener('click',function(){setNav(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')setNav(false)});
$$('#nav a').forEach(function(a){a.addEventListener('click',function(){setNav(false)})});
function setCollapsed(c){body.classList.toggle('collapsed',c);cbtn.setAttribute('aria-expanded',!c);cbtn.setAttribute('aria-label',c?'Expand menu':'Collapse menu');try{localStorage.setItem('navCollapsed',c?'1':'0')}catch(e){}}
cbtn.addEventListener('click',function(){setCollapsed(!body.classList.contains('collapsed'))});
try{if(localStorage.getItem('navCollapsed')==='1')setCollapsed(true)}catch(e){}

/* animated counters */
$$('[data-count]').forEach(function(el){var to=+el.dataset.count,done=false;
 function run(){if(done)return;done=true;var t0=null;function f(t){t0=t0||t;var p=Math.min((t-t0)/1200,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
 if('IntersectionObserver' in window){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){run();o.disconnect()}},{threshold:.4}).observe(el)}else{el.textContent=to}});

/* scroll: progress, header, top button, scrollspy */
var ids=['cover','about-portfolio','about-author','toc','part2','part3','contact'],spy=ids.map(function(id){return $('#'+id)});
function onScroll(){var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;bar.style.width=(h>0?y/h*100:0)+'%';
 header.classList.toggle('solid',y>40);topBtn.hidden=y<600;
 var cur='cover';spy.forEach(function(s){if(s.getBoundingClientRect().top<innerHeight*.35)cur=s.id});
 $$('#nav a').forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+cur)})}
addEventListener('scroll',onScroll,{passive:true});onScroll();
topBtn.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})});

/* reveal on scroll */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.05});
 $$('.reveal').forEach(function(r){io.observe(r)})}else{$$('.reveal').forEach(function(r){r.classList.add('in')})}

/* tilt effect on photos */
$$('.tilt').forEach(function(t){
 t.addEventListener('mousemove',function(e){var b=t.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
  t.style.transform='perspective(700px) rotateY('+x*18+'deg) rotateX('+(-y*18)+'deg) scale(1.04)'});
 t.addEventListener('mouseleave',function(){t.style.transform=''})});

/* author photo compilation carousel */
(function(){var box=$('.pics');if(!box)return;var sl=$$('.slide',box),th=$$('.thumbs button',box),i=0,timer,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function go(n){i=(n+sl.length)%sl.length;sl.forEach(function(s,k){s.classList.toggle('on',k===i)});th.forEach(function(t,k){t.classList.toggle('on',k===i)})}
 function play(){stop();if(!reduce)timer=setInterval(function(){go(i+1)},4500)}function stop(){clearInterval(timer)}
 $('.g-prev',box).addEventListener('click',function(){go(i-1);play()});$('.g-next',box).addEventListener('click',function(){go(i+1);play()});
 th.forEach(function(t,k){t.addEventListener('click',function(){go(k);play()})});
 box.addEventListener('mouseenter',stop);box.addEventListener('mouseleave',play);box.addEventListener('focusin',stop);box.addEventListener('focusout',play);
 var x0=null;box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;stop()},{passive:true});
 box.addEventListener('touchend',function(e){if(x0!==null){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)go(i+(d<0?1:-1));x0=null}play()});
 document.addEventListener('visibilitychange',function(){document.hidden?stop():play()});play()})();

/* entries: filter, expand/collapse, open from hash */
var entries=$$('details.entry');
function openHash(){var h=location.hash;if(!h||h.length<2)return;var t;try{t=$(h)}catch(e){return}if(!t)return;
 var d=t.closest('details.entry');if(d){d.open=true;d.classList.add('in');setTimeout(function(){d.scrollIntoView({behavior:'smooth',block:'start'})},80)}}
addEventListener('hashchange',openHash);addEventListener('load',openHash);
$$('.chip[data-f]').forEach(function(c){c.addEventListener('click',function(){
 $$('.chip[data-f]').forEach(function(x){x.classList.toggle('on',x===c)});var f=c.dataset.f;
 entries.forEach(function(e){e.hidden=!(f==='all'||e.dataset.part===f)});
 $$('.grp').forEach(function(g){g.hidden=!(f==='all'||g.dataset.part===f)})})});
$('#expand').addEventListener('click',function(){entries.forEach(function(e){if(!e.hidden)e.open=true})});
$('#collapse').addEventListener('click',function(){entries.forEach(function(e){e.open=false})});
entries.forEach(function(e){e.addEventListener('toggle',function(){if(!e.open){$$('video',e).forEach(function(v){v.pause()})}})});

/* lightbox */
var lb=$('#lb'),lbi=$('img',lb),group=[],idx=0;
function show(i){idx=(i+group.length)%group.length;lbi.src=group[idx].currentSrc||group[idx].src;lbi.alt=group[idx].alt}
function openLb(img){var scope=img.closest('.output')||img.closest('.pics')||img.closest('.bsis-pics')||document;group=$$('img.zoom',scope).filter(function(i){return !i.classList.contains('sig')});
 idx=Math.max(0,group.indexOf(img));lb.hidden=false;document.body.style.overflow='hidden';show(idx);$('.lb-x',lb).focus();
 var one=group.length<2;$('.lb-p',lb).hidden=one;$('.lb-n',lb).hidden=one}
function closeLb(){lb.hidden=true;document.body.style.overflow=''}
document.addEventListener('click',function(e){var i=e.target.closest&&e.target.closest('img.zoom');if(i&&!i.classList.contains('sig')){openLb(i)}});
$('.lb-x',lb).addEventListener('click',closeLb);$('.lb-p',lb).addEventListener('click',function(){show(idx-1)});$('.lb-n',lb).addEventListener('click',function(){show(idx+1)});
lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft'&&group.length>1)show(idx-1);if(e.key==='ArrowRight'&&group.length>1)show(idx+1)});

})();
