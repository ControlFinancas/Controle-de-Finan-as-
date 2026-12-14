// @ts-nocheck
// Animações originais: barra de progresso de rolagem, destaque da seção
// ativa, entrada dos elementos e confetes.
export function initAnimations() {
"use strict";
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* scroll progress bar */
var bar=document.getElementById("scrollProgress");
function onScroll(){
  var h=document.documentElement;
  var max=h.scrollHeight-h.clientHeight;
  bar.style.width=(max>0?(h.scrollTop/max)*100:0)+"%";
}
window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",onScroll);
onScroll();

/* highlight the current section in the tab bar */
var links={};
document.querySelectorAll("nav.tabs a").forEach(function(a){
  links[a.getAttribute("href").slice(1)]=a;
});
if("IntersectionObserver" in window){
  var spy=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting) return;
      Object.keys(links).forEach(function(k){ links[k].classList.toggle("active",k===en.target.id); });
    });
  },{rootMargin:"-35% 0px -55% 0px"});
  Object.keys(links).forEach(function(id){
    var sec=document.getElementById(id);
    if(sec) spy.observe(sec);
  });
}

/* entrance cascade + scroll reveal */
function startEntrance(){
if(!reduced){
  var targets=document.querySelectorAll(
    "h1,.lead,.note,.ticker,nav.tabs,.hero,.stat,.sec-head,.card,.toolbar,footer");
  var inViewCount=0, cardCount=0, pending=[];
  function cleanup(el,delay){
    setTimeout(function(){
      el.classList.remove("enter","pop","reveal","inview","from-left","from-right");
      el.style.removeProperty("--d");
    },delay+900);
  }
  targets.forEach(function(el){
    var delay;
    if(el.getBoundingClientRect().top<window.innerHeight*0.94){
      delay=Math.min(inViewCount*35,210); inViewCount++;
      el.style.setProperty("--d",delay+"ms");
      el.classList.add("enter");
      if(el.classList.contains("hero")) el.classList.add("pop");
      cleanup(el,delay);
    } else {
      delay=(pending.length%3)*80;
      el.style.setProperty("--d",delay+"ms");
      el.classList.add("reveal");
      if(el.classList.contains("card")){
        el.classList.add(cardCount%2?"from-right":"from-left"); cardCount++;
      }
      el._revealDelay=delay;
      pending.push(el);
    }
  });
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.classList.add("inview");
        cleanup(en.target,en.target._revealDelay||0);
      });
    },{threshold:0.1,rootMargin:"0px 0px 120px 0px"});
    pending.forEach(function(el){ io.observe(el); });
  } else {
    pending.forEach(function(el){ el.classList.add("inview"); cleanup(el,0); });
  }
}
}
startEntrance();

/* gentle parallax inside the hero */
var hero=document.querySelector(".hero");
if(hero&&!reduced&&window.matchMedia("(pointer: fine)").matches){
  hero.addEventListener("pointermove",function(e){
    var r=hero.getBoundingClientRect();
    hero.style.setProperty("--mx",(((e.clientX-r.left)/r.width)-0.5)*2);
    hero.style.setProperty("--my",(((e.clientY-r.top)/r.height)-0.5)*2);
  });
  hero.addEventListener("pointerleave",function(){
    hero.style.setProperty("--mx",0);
    hero.style.setProperty("--my",0);
  });
}

/* small celebration when a bill is paid or a goal is created */
function confetti(x,y){
  if(reduced||!document.body.animate) return;
  var colors=["#0b6b4f","#35c48d","#8fe388","#ffd166","#1d5fa8"];
  for(var i=0;i<38;i++){
    var piece=document.createElement("div");
    piece.className="confetti";
    var size=5+Math.random()*6;
    piece.style.width=size+"px";
    piece.style.height=(size*1.6)+"px";
    piece.style.left=x+"px";
    piece.style.top=y+"px";
    piece.style.background=colors[i%colors.length];
    if(i%3===0) piece.style.borderRadius="50%";
    document.body.appendChild(piece);
    var dx=(Math.random()-0.5)*340;
    var up=-(70+Math.random()*150);
    var down=180+Math.random()*180;
    var rot=(Math.random()-0.5)*720;
    var anim=piece.animate([
      {transform:"translate(-50%,-50%) rotate(0deg)",opacity:1},
      {transform:"translate(calc(-50% + "+(dx*0.6)+"px),calc(-50% + "+up+"px)) rotate("+(rot*0.5)+"deg)",opacity:1,offset:0.38},
      {transform:"translate(calc(-50% + "+dx+"px),calc(-50% + "+down+"px)) rotate("+rot+"deg)",opacity:0}
    ],{duration:950+Math.random()*500,easing:"cubic-bezier(.17,.67,.35,1)"});
    anim.onfinish=(function(el){ return function(){ el.remove(); }; })(piece);
  }
}
/* v12: conquistas reutilizam os mesmos confetes */
window.__cfConfetti=confetti;
var payForm=document.getElementById("payForm");
if(payForm) payForm.addEventListener("submit",function(){
  setTimeout(function(){ confetti(window.innerWidth/2,window.innerHeight*0.42); },80);
});
var goalForm=document.getElementById("goalForm");
if(goalForm) goalForm.addEventListener("submit",function(){
  var btn=document.getElementById("goalSubmit");
  var r=btn.getBoundingClientRect();
  confetti(r.left+r.width/2,r.top+r.height/2);
});
}
