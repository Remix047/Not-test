(()=>{const D=document,R=D.documentElement,nav=D.querySelector('nav'),mb=D.getElementById('mb'),bd=D.getElementById('nvb'),mq=matchMedia('(max-width:860px)');if(!nav||!mb||!bd)return;
const isOpen=()=>nav.classList.contains('open');
const set=o=>{nav.classList.toggle('open',o);bd.classList.toggle('on',o);mb.setAttribute('aria-expanded',String(o));mb.setAttribute('aria-label',o?'Close menu':'Open menu');R.classList.toggle('nolock',o&&mq.matches)};
mb.addEventListener('click',()=>set(!isOpen()));
bd.addEventListener('click',()=>set(false));
nav.addEventListener('click',e=>{if(e.target.closest('.lks a,#cbtn'))set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){set(false);mb.focus()}});
const sync=()=>set(false);mq.addEventListener?mq.addEventListener('change',sync):mq.addListener(sync);
/* accesibilidad: marca la sección activa con aria-current */
if('MutationObserver' in window){const links=[...D.querySelectorAll('.lks a[href^="#"]')],mark=()=>links.forEach(a=>a.setAttribute('aria-current',a.classList.contains('cur')?'true':'false'));
 const mo=new MutationObserver(mark);links.forEach(a=>mo.observe(a,{attributes:true,attributeFilter:['class']}));mark()}
})();
