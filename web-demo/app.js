// Orquestador: consume el servicio REST y conecta la interfaz.
const API='/api/tareas';
const lista=document.querySelector('lista-tareas');
const form=document.querySelector('form-tarea');
let cache=[], materiaSel=null;

async function cargar(){
  const r=await fetch(API+'/priorizadas');
  cache=await r.json();
  lista.tareas=cache;
  pintarFoco();
  pintarAvance();
  pintarMaterias();
  pintarSugerencias();
}

function nivel(p){ return p>=0.6?['Alta','var(--alta)']:p>=0.35?['Media','var(--media)']:['Baja','var(--baja)']; }
function plazo(d){ return d===0?'vence hoy':d===1?'vence mañana':d<0?'vencida':'en '+d+' días'; }

function pintarFoco(){
  const el=document.getElementById('foco');
  const pend=cache.filter(t=>!t.completada);
  if(!pend.length){
    el.innerHTML='<div class="foco-vacio">Sin pendientes. Vas al corriente 🎉</div>'; return;
  }
  const t=pend[0]; const [niv,color]=nivel(t.puntaje); const c=window.colorMateria(t.materia);
  el.innerHTML=`<div class="foco-card" style="--pri:${color}">
    <p class="foco-eyebrow">Lo siguiente que deberías hacer</p>
    <h2 class="foco-nombre">${esc(t.nombre)}</h2>
    <div class="foco-meta">
      <span class="foco-mat" style="--mat-bg:${c.bg};--mat-ink:${c.ink}">${esc(t.materia||'General')}</span>
      <span class="foco-nivel">Prioridad ${niv.toLowerCase()}</span>
      <span>${plazo(t.dias)}</span>
      <span>peso ${t.peso} · esfuerzo ${t.esfuerzo}/5</span>
      <span class="foco-pts"><b>${t.puntaje.toFixed(2)}</b><span>puntaje</span></span>
    </div>
  </div>`;
}

function pintarAvance(){
  const total=cache.length, hechas=cache.filter(t=>t.completada).length, pend=total-hechas;
  const pct=total?Math.round(hechas/total*100):0;
  document.getElementById('avance-pct').textContent=pct+'%';
  document.getElementById('avance-fill').style.width=pct+'%';
  const alta=cache.filter(t=>!t.completada && t.puntaje>=0.6).length;
  const nMat=new Set(cache.map(t=>t.materia||'General')).size;
  document.getElementById('avance-stats').innerHTML=
    est('var(--alta)',alta,'prioridad alta')+est('var(--brand)',pend,'pendientes')+
    est('var(--baja)',hechas,'hechas')+est('var(--muted)',nMat,'materias');
}
function est(color,n,txt){ return `<span class="est"><span class="pin" style="background:${color}"></span><b>${n}</b> ${txt}</span>`; }

function pintarMaterias(){
  const cont=document.getElementById('materias');
  const mats=[...new Set(cache.map(t=>t.materia||'General'))].sort();
  cont.innerHTML='';
  mats.forEach(m=>{
    const c=window.colorMateria(m);
    const b=document.createElement('button');
    b.className='mat-chip'+(materiaSel===m?' on':'');
    if(materiaSel===m) b.style.color=c.ink;
    b.innerHTML=`<span class="pin" style="background:${c.pin}"></span>${esc(m)}`;
    b.onclick=()=>{ materiaSel = materiaSel===m?null:m; lista.materia=materiaSel; pintarMaterias(); };
    cont.appendChild(b);
  });
}

function pintarSugerencias(){
  const dl=form.shadowRoot.getElementById('materias-sug');
  if(!dl) return;
  const mats=[...new Set(cache.map(t=>t.materia||'General'))].sort();
  dl.innerHTML=mats.map(m=>`<option value="${esc(m)}">`).join('');
}

function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

// eventos de datos
document.addEventListener('guardar-tarea', async e=>{
  const {id,datos}=e.detail;
  const opt={method:id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)};
  await fetch(id?`${API}/${id}`:API, opt); cargar();
});
document.addEventListener('completar-tarea', async e=>{
  await fetch(`${API}/${e.detail.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({completada:e.detail.completada})}); cargar();
});
document.addEventListener('editar-tarea', e=>form.cargar(e.detail));
document.addEventListener('eliminar-tarea', async e=>{ await fetch(`${API}/${e.detail.id}`,{method:'DELETE'}); cargar(); });

// controles UI
document.getElementById('filtros-estado').addEventListener('click', e=>{
  const b=e.target.closest('.chip'); if(!b) return;
  document.querySelectorAll('#filtros-estado .chip').forEach(c=>c.classList.toggle('activo',c===b));
  lista.estado=b.dataset.f;
});
document.getElementById('buscar').addEventListener('input', e=> lista.busqueda=e.target.value);
document.getElementById('orden').addEventListener('change', e=> lista.orden=e.target.value);

// tema claro/oscuro
const btnTema=document.getElementById('tema');
function aplicarTema(t){ document.documentElement.setAttribute('data-theme',t);
  btnTema.querySelector('.tema-ico').textContent = t==='dark'?'◖':'◗';
  try{ localStorage.setItem('tracker_tema',t); }catch{} }
btnTema.addEventListener('click', ()=>{
  const actual=document.documentElement.getAttribute('data-theme');
  aplicarTema(actual==='dark'?'light':'dark');
  // re-pintar para refrescar colores de materia dependientes del tema
  pintarFoco(); pintarAvance(); pintarMaterias(); lista.tareas=cache;
});
(function(){ let t='light'; try{ t=localStorage.getItem('tracker_tema')||'light'; }catch{} aplicarTema(t); })();

cargar();
