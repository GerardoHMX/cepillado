{
const $=s=>document.querySelector(s),quieto=matchMedia('(prefers-reduced-motion:reduce)');

/* ---- la boca de la portada: se limpia al pasar el cepillo ---- */
const boca=$('#boca'),ARCO={u:{cy:155,a:180,b:360},l:{cy:195,a:180,b:0}};
const punto=(cy,rx,ry,g)=>{const r=g*Math.PI/180;return[160+rx*Math.cos(r),cy+ry*Math.sin(r)]};
let svg='';const dientes=[];
for(const k of['u','l']){const A=ARCO[k];let d='';
 for(let j=0;j<=24;j++){const[x,y]=punto(A.cy,96,104,A.a+(A.b-A.a)*j/24);d+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}
 svg+=`<path d="${d}" fill="none" stroke="#ffc9d2" stroke-width="50" stroke-linecap="round"/>`}
svg+='<ellipse cx="160" cy="232" rx="46" ry="42" fill="#f58a9b"/><path d="M160 206v40" stroke="#d96b7e" stroke-width="3" stroke-linecap="round"/>';
for(const k of['u','l']){const A=ARCO[k];
 for(let i=0;i<14;i++){const g=A.a+(A.b-A.a)*(i+.5)/14,[x,y]=punto(A.cy,96,104,g),q=Math.abs(i-6.5),w=13+q*1.4,h=12+q*2;
  svg+=`<rect class="d" x="${(-w/2).toFixed(1)}" y="${(-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(g+90).toFixed(1)})"/>`;dientes.push({x,y})}}
for(const[x,y,r]of[[40,70,16],[284,62,20],[286,292,15],[36,290,19]])svg+=`<path class="b" d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z"/>`;
svg+='<g id="cep"><g transform="rotate(38)"><rect x="-13" y="24" width="26" height="150" rx="13" fill="#d93a52"/><rect x="-6" y="70" width="12" height="88" rx="6" fill="#ff93a3"/><rect x="-17" y="-20" width="34" height="58" rx="13" fill="#d93a52"/><g fill="#fff" stroke="#9cc4cb" stroke-width="1.5"><rect x="-13" y="-16" width="26" height="11" rx="4"/><rect x="-13" y="-3" width="26" height="11" rx="4"/><rect x="-13" y="10" width="26" height="11" rx="4"/></g></g></g>';
boca.innerHTML=svg;
const nodos=[...boca.querySelectorAll('.d')],cep=$('#cep');let limpios=0,auto=0;
const lleva=(x,y)=>cep.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
lleva(256,236);
function limpia(i){if(nodos[i].classList.contains('ok'))return;nodos[i].classList.add('ok');limpios++;
 const fin=limpios===28;$('#cuenta').textContent=fin?'¡Brillan! Ahora los tuyos, con dos minutos de verdad.':`${limpios} de 28 dientes limpios`;
 if(fin){boca.classList.add('listo');$('#solo').textContent='Otra vez'}}
function reinicia(){limpios=0;nodos.forEach(n=>n.classList.remove('ok'));boca.classList.remove('listo');$('#solo').textContent='Cepillar por mí'}
function pasa(e){if(auto)return;const m=boca.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
 lleva(p.x,p.y);dientes.forEach((d,i)=>{if(Math.hypot(d.x-p.x,d.y-p.y)<20)limpia(i)})}
boca.addEventListener('pointermove',pasa);boca.addEventListener('pointerdown',pasa);
$('#solo').addEventListener('click',()=>{if(auto)return;if(limpios===28)reinicia();
 if(quieto.matches){dientes.forEach((_,i)=>limpia(i));return}
 let i=0;auto=setInterval(()=>{if(i===28){clearInterval(auto);auto=0;return}const d=dientes[i];lleva(d.x,d.y+(i%2?4:-4));limpia(i++)},110)});

/* ---- progreso de la página en diez zonas, como en la app ---- */
const zonas=$('.zonas');zonas.innerHTML='<i></i>'.repeat(10);
function avance(){const m=document.documentElement.scrollHeight-innerHeight,p=m>0?scrollY/m*10:0;[...zonas.children].forEach((z,i)=>z.style.setProperty('--w',Math.max(0,Math.min(1,p-i))*100+'%'))}
addEventListener('scroll',avance,{passive:true});addEventListener('resize',avance);avance();

/* ---- postales: un año de ejemplo ---- */
const MES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const ANIO=new Date().getFullYear();let mes=new Date().getMonth(),estado=[];
const dibujo=i=>`<svg viewBox="0 0 300 200" aria-hidden="true">${POSTALES[i].s}</svg>`;
function dice(){const n=estado.filter(v=>v===2).length;$('#mes').textContent=`${MES[mes]}: ${POSTALES[mes].n.toLowerCase()}. ${n===estado.length?'¡Postal completa!':`${n} de ${estado.length} días.`}`}
const NOM=['tapado','a medias','descubierto'];
function pinta(){const dm=new Date(ANIO,mes+1,0).getDate(),off=(new Date(ANIO,mes,1).getDay()+6)%7,filas=Math.ceil((dm+off)/7);
 estado=Array.from({length:dm},(_,i)=>i<dm-12?([5,11].includes(i)?1:2):0);
 $('#postal').innerHTML=dibujo(mes);$('#dias').style.gridTemplateRows=`repeat(${filas},1fr)`;
 $('#dias').innerHTML=estado.map((v,i)=>`<button type="button" class="v${v}" data-i="${i}" aria-label="Día ${i+1}, ${NOM[v]}"${i?'':` style="grid-column:${off+1}"`}>${i+1}</button>`).join('');
 [...$('#tira').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mes));dice()}
$('#tira').innerHTML=POSTALES.map((p,i)=>`<button type="button" data-m="${i}">${dibujo(i)}${MES[i]}</button>`).join('');
$('#tira').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){mes=+b.dataset.m;pinta()}});
$('#dias').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;estado[i]=(estado[i]+1)%3;b.className='v'+estado[i];b.setAttribute('aria-label',`Día ${i+1}, ${NOM[estado[i]]}`);dice()});
pinta();{const b=$('#tira').children[mes],t=$('#tira');t.scrollLeft=b.offsetLeft-t.clientWidth/2+b.offsetWidth/2}

/* ---- compartir ---- */
const URLP='https://cepillado-familia.web.app/conoce/';
function avisa(t){const p=document.createElement('p');p.className='aviso-copia';p.setAttribute('role','status');p.textContent=t;document.body.append(p);setTimeout(()=>p.remove(),3500)}
document.querySelectorAll('[data-compartir]').forEach(b=>b.addEventListener('click',async()=>{
 if(navigator.share){try{await navigator.share({title:'Hora de cepillarse',text:'Una guía gratuita para cepillarse zona por zona:',url:URLP});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(URLP);avisa('Enlace copiado')}catch(e){avisa(URLP)}}));
}
