(()=>{const D=document,R=D.documentElement,$=s=>D.querySelector(s),$$=s=>[...D.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const safe=(n,f)=>{try{f()}catch(e){console.warn('fx:'+n,e&&e.message)}};

/* 1 · Titular cinético: cada letra entra por separado */
safe('split',()=>{$$('h1 .w').forEach(w=>{const t=w.textContent,o=+(w.dataset.o||0);w.textContent='';[...t].forEach((c,i)=>{const s=D.createElement('span');s.className='ch';s.style.setProperty('--i',i+o);s.setAttribute('aria-hidden','true');s.textContent=c;w.append(s)})})});

/* 2 · Revelado al hacer scroll (si algo falla, todo queda visible) */
safe('reveal',()=>{const els=$$('.card,.chip,.eb,main h2,main .sub,.gt,.marq,.hs>div');
 if(reduce||!('IntersectionObserver' in window))return;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 els.forEach(e=>{if(e.closest('.hero'))return;const i=[...e.parentNode.children].indexOf(e);e.style.setProperty('--d',i%5);e.classList.add('rv');io.observe(e)});
 setTimeout(()=>$$('.rv:not(.in)').forEach(e=>{const r=e.getBoundingClientRect();if(r.top<innerHeight)e.classList.add('in')}),1800)});

/* 3 · Barra de progreso (solo si el navegador no tiene scroll-timeline nativo) */
safe('progress',()=>{if(CSS.supports('animation-timeline','scroll()'))return;const sp=$('#sp');let t=0;
 addEventListener('scroll',()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;const h=R.scrollHeight-innerHeight;sp.style.setProperty('--p',h>0?Math.min(scrollY/h,1):0)})},{passive:true})});

/* 4 · Sección activa en el menú */
safe('cur',()=>{const links=$$('.lks a[href^="#"]');if(!('IntersectionObserver' in window))return;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('cur',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
 links.forEach(a=>{const s=$(a.getAttribute('href'));if(s&&s.tagName==='SECTION')io.observe(s)})});

/* 5 · Luz que sigue al puntero + brillo en tarjetas + botones magnéticos */
safe('pointer',()=>{if(!fine||reduce)return;const cur=$('#cur');let x=-999,y=-999,cx=x,cy=y,raf=0;
 const loop=()=>{cx+=(x-cx)*.14;cy+=(y-cy)*.14;cur.style.transform=`translate3d(${cx}px,${cy}px,0)`;raf=(Math.abs(x-cx)+Math.abs(y-cy)>.5)?requestAnimationFrame(loop):0};
 addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;if(!raf)raf=requestAnimationFrame(loop);
  const c=e.target.closest&&e.target.closest('.card');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}},{passive:true});
 $$('.hero .btn,#claimBtn,#cbtn').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.18)+'px '+((e.clientY-r.top-r.height/2)*.28)+'px'});b.addEventListener('pointerleave',()=>b.style.translate='')})});

/* 6 · Cifras que cuentan hacia arriba cuando llegan los datos de la cadena */
safe('count',()=>{if(reduce||!window.MutationObserver)return;
 const ids=['#sup','#pool','#ncl','#rem','#cr','#rem2','#ra','#eth','#hq','#hn','#hc'],els=ids.map($).filter(Boolean),prev=new Map(),run=new Map();
 const re=/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/,isNum=t=>re.test((t||'').trim());
 const mo=new MutationObserver(ms=>{const seen=new Set();ms.forEach(m=>{const el=m.target.nodeType===3?m.target.parentElement:m.target;if(el)seen.add(el)});
  seen.forEach(el=>{const now=el.textContent,was=prev.get(el);prev.set(el,now);if(run.has(el)){run.get(el).stop=true;run.delete(el)}
   const m=now.trim().match(re);if(!m||isNum(was))return;
   const dec=(m[2].split('.')[1]||'').length,val=parseFloat(m[2].replace(/,/g,'')),pre=m[1],suf=m[3];if(!isFinite(val)||val===0)return;
   const tk={stop:false};run.set(el,tk);const t0=performance.now(),D0=1300;
   const step=t=>{if(tk.stop)return;const k=Math.min((t-t0)/D0,1),e=k===1?1:1-Math.pow(2,-10*k);
    el.textContent=k===1?now:pre+(val*e).toLocaleString('en',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;mo.takeRecords();
    if(k<1)requestAnimationFrame(step);else run.delete(el)};requestAnimationFrame(step)})});
 els.forEach(el=>{prev.set(el,el.textContent);mo.observe(el,{childList:true,characterData:true,subtree:true})})});

/* 7 · Botón flotante "Claim" en móvil */
safe('fab',()=>{const fab=$('#fab'),hero=$('#top'),claim=$('#claim');if(!fab||!('IntersectionObserver' in window))return;let h=true,c=false;
 const up=()=>fab.classList.toggle('on',!h&&!c);
 new IntersectionObserver(e=>{h=e[0].isIntersecting;up()},{threshold:.05}).observe(hero);
 new IntersectionObserver(e=>{c=e[0].isIntersecting;up()},{threshold:.15}).observe(claim)});

/* 8 · Partículas (se desactivan con poca batería/CPU o movimiento reducido) */
safe('particles',()=>{const c=$('#fx');if(!c||reduce||navigator.connection&&navigator.connection.saveData||(navigator.hardwareConcurrency||4)<=2)return;
 const x=c.getContext('2d');let W=0,H=0,dpr=1,P=[],mx=-999,my=-999,on=true,last=0;
 const cols=['#c4ff00','#ff2e93','#00e5ff','#8f6bff'];
 const size=()=>{if(Math.abs(innerWidth-W)<2&&Math.abs(innerHeight-H)<140&&W)return;dpr=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
  const n=Math.round(Math.min(64,Math.max(22,W/24)));P=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:-.1-Math.random()*.35,r:.8+Math.random()*1.8,k:cols[Math.random()*4|0],z:.4+Math.random()*.6}))};
 size();addEventListener('resize',size,{passive:true});
 if(fine)addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
 D.addEventListener('visibilitychange',()=>{on=!D.hidden;if(on)requestAnimationFrame(f)});
 const L=120;
 function f(t){if(!on)return;requestAnimationFrame(f);if(t-last<32)return;last=t;x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
  for(let i=0;i<P.length;i++){const p=P[i];
   const dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;if(d2<22500){const d=Math.sqrt(d2)||1,f2=(150-d)/150;p.x+=dx/d*f2*2.2;p.y+=dy/d*f2*2.2}
   p.x+=p.vx;p.y+=p.vy*p.z;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;
   x.beginPath();x.fillStyle=p.k;x.globalAlpha=.75*p.z;x.arc(p.x,p.y,p.r,0,6.283);x.fill();
   for(let j=i+1;j<P.length;j++){const q=P[j],ax=p.x-q.x,ay=p.y-q.y,dd=ax*ax+ay*ay;if(dd<L*L){x.globalAlpha=(1-Math.sqrt(dd)/L)*.22;x.strokeStyle=p.k;x.lineWidth=.6;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}}}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 requestAnimationFrame(f)});
})();
