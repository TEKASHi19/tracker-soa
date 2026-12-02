// Orquestador: consume el servicio REST y conecta la interfaz.
const API='/api/tareas';
const lista=document.querySelector('lista-tareas');
const form=document.querySelector('form-tarea');
let cache=[], materiaSel=null;

async function cargar(){
  const r=await fetch(API+'/priorizadas');
  cache=await r.json();
  // asignar un color distinto por materia (orden alfabético, sin colisiones hasta 8)
  const mats=[...new Set(cache.map(t=>t.materia||'General'))].sort();
  window.MATERIA_IDX={}; mats.forEach((m,i)=>window.MATERIA_IDX[m]=i%8);
  lista.tareas=cache;
  pintarFoco(); pintarAvance(); pintarCarga(); pintarMaterias(); pintarSugerencias(); pintarRecordatorio();
}

function nivel(p){ return p>=0.6?['Alta','var(--alta)']:p>=0.35?['Media','var(--media)']:['Baja','var(--baja)']; }
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

function pintarFoco(){
  const el=document.getElementById('foco');
  const pend=cache.filter(t=>!t.completada);
  if(!pend.length){ el.innerHTML='<div class="foco-vacio">Sin pendientes. Vas al corriente 🎉</div>'; return; }
  const t=pend[0]; const [niv,color]=nivel(t.puntaje); const c=window.colorMateria(t.materia);
  const fechaTxt = t.fechaLimite ? window.Fechas.etiqueta(t.dias)+' · '+window.Fechas.corta(t.fechaLimite) : window.Fechas.etiqueta(t.dias);
  el.innerHTML=`<div class="foco-card" style="--pri:${color}">
    <p class="foco-eyebrow">Lo siguiente que deberías hacer</p>
    <h2 class="foco-nombre">${esc(t.nombre)}</h2>
    <div class="foco-meta">
      <span class="foco-mat" style="--mat-bg:${c.bg};--mat-ink:${c.ink}">${esc(t.materia||'General')}</span>
      <span class="foco-nivel">Prioridad ${niv.toLowerCase()}</span>
      <span>${fechaTxt}</span>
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

function pintarCarga(){
  const el=document.getElementById('carga');
  const pend=cache.filter(t=>!t.completada);
  const mapa={};
  pend.forEach(t=>{ const m=t.materia||'General'; (mapa[m]=mapa[m]||{n:0,peso:0}); mapa[m].n++; mapa[m].peso+=t.peso; });
  const filas=Object.entries(mapa).map(([m,v])=>({m,...v})).sort((a,b)=>b.peso-a.peso);
  if(!filas.length){ el.innerHTML=''; return; }
  const max=Math.max(...filas.map(f=>f.peso));
  el.innerHTML=`<div class="carga-cab"><span class="carga-tit">Carga por materia</span><span class="carga-sub">pendientes, por peso acumulado</span></div>`+
    `<div class="carga-barras">`+filas.map(f=>{
      const c=window.colorMateria(f.m); const w=Math.round(f.peso/max*100);
      return `<div class="cg-fila">
        <span class="cg-mat"><span class="pin" style="background:${c.pin}"></span>${esc(f.m)}</span>
        <span class="cg-bar"><span style="width:${w}%;background:${c.pin}"></span></span>
        <span class="cg-val">${f.n} ${f.n===1?'tarea':'tareas'} · ${f.peso}</span>
      </div>`;
    }).join('')+`</div>`;
}

function pintarMaterias(){
  const cont=document.getElementById('materias');
  const mats=[...new Set(cache.map(t=>t.materia||'General'))].sort();
  cont.innerHTML='';
  mats.forEach(m=>{
    const c=window.colorMateria(m);
    const b=document.createElement('button');
    b.className='mat-chip'+(materiaSel===m?' on':'');
    b.setAttribute('aria-pressed', materiaSel===m?'true':'false');
    if(materiaSel===m) b.style.color=c.ink;
    b.innerHTML=`<span class="pin" style="background:${c.pin}"></span>${esc(m)}`;
    b.onclick=()=>{ materiaSel=materiaSel===m?null:m; lista.materia=materiaSel; pintarMaterias(); };
    cont.appendChild(b);
  });
}

function pintarSugerencias(){
  const dl=form.shadowRoot.getElementById('materias-sug'); if(!dl) return;
  const mats=[...new Set(cache.map(t=>t.materia||'General'))].sort();
  dl.innerHTML=mats.map(m=>`<option value="${esc(m)}">`).join('');
}

function pintarRecordatorio(){
  const el=document.getElementById('recordatorio');
  const pronto=cache.filter(t=>!t.completada && t.dias<=2).sort((a,b)=>a.dias-b.dias);
  if(!pronto.length){ el.innerHTML=''; return; }
  const nombres=pronto.slice(0,3).map(t=>esc(t.nombre)).join(', ');
  const permiso = ('Notification' in window) && Notification.permission!=='granted';
  el.innerHTML=`<div class="aviso">
    <span class="aviso-ico" aria-hidden="true">⏰</span>
    <span class="aviso-txt"><b>${pronto.length} ${pronto.length===1?'tarea vence':'tareas vencen'} pronto:</b> ${nombres}${pronto.length>3?'…':''}</span>
    ${permiso?'<button class="aviso-btn" id="btn-avisos">Activar avisos</button>':''}
  </div>`;
  const btn=document.getElementById('btn-avisos');
  if(btn) btn.onclick=async()=>{ try{ const p=await Notification.requestPermission(); if(p==='granted'){ notificar(pronto); pintarRecordatorio(); } }catch{} };
  if(('Notification' in window) && Notification.permission==='granted') notificar(pronto);
}
let _notificado=false;
function notificar(pronto){
  if(_notificado) return; _notificado=true;
  try{ new Notification('Tracker Académico', { body:`${pronto.length} ${pronto.length===1?'tarea vence':'tareas vencen'} pronto. La más urgente: ${pronto[0].nombre}.` }); }catch{}
}

// eventos de datos
document.addEventListener('guardar-tarea', async e=>{
  const {id,datos}=e.detail;
  const opt={method:id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)};
  await fetch(id?`${API}/${id}`:API, opt); cargar();
});
document.addEventListener('completar-tarea', async e=>{
  await fetch(`${API}/${e.detail.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({completada:e.detail.completada})}); cargar();
});
document.addEventListener('subtareas-tarea', async e=>{
  await fetch(`${API}/${e.detail.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({subtareas:e.detail.subtareas})}); cargar();
});
document.addEventListener('editar-tarea', e=>form.cargar(e.detail));
document.addEventListener('eliminar-tarea', async e=>{ await fetch(`${API}/${e.detail.id}`,{method:'DELETE'}); cargar(); });

// controles
document.getElementById('filtros-estado').addEventListener('click', e=>{
  const b=e.target.closest('.chip'); if(!b) return;
  document.querySelectorAll('#filtros-estado .chip').forEach(c=>{ c.classList.toggle('activo',c===b); c.setAttribute('aria-pressed',c===b?'true':'false'); });
  lista.estado=b.dataset.f;
});
document.getElementById('buscar').addEventListener('input', e=> lista.busqueda=e.target.value);
document.getElementById('orden').addEventListener('change', e=> lista.orden=e.target.value);

// tema
const btnTema=document.getElementById('tema');
function aplicarTema(t){ document.documentElement.setAttribute('data-theme',t);
  btnTema.querySelector('.tema-ico').textContent=t==='dark'?'◖':'◗';
  btnTema.setAttribute('aria-pressed', t==='dark'?'true':'false');
  try{ localStorage.setItem('tracker_tema',t); }catch{} }
btnTema.addEventListener('click', ()=>{
  const a=document.documentElement.getAttribute('data-theme');
  aplicarTema(a==='dark'?'light':'dark');
  pintarFoco(); pintarAvance(); pintarCarga(); pintarMaterias(); lista.tareas=cache;
});
(function(){ let t='light'; try{ t=localStorage.getItem('tracker_tema')||'light'; }catch{} aplicarTema(t); })();

cargar();
