// Orquestador: consume el servicio REST y conecta la interfaz (3 vistas).
const API='/api/tareas';
const lista=document.querySelector('lista-tareas');
const form=document.querySelector('form-tarea');
let cache=[], materiaSel=null, vista='tareas', calMes=null, diaSel=null;

async function cargar(){
  const r=await fetch(API+'/priorizadas');
  cache=await r.json();
  const mats=[...new Set(cache.map(t=>t.materia||'General'))].sort();
  window.MATERIA_IDX={}; mats.forEach((m,i)=>window.MATERIA_IDX[m]=i%8);
  lista.tareas=cache;
  pintarFoco(); pintarMaterias(); pintarSugerencias(); pintarRecordatorio();
  if(vista==='calendario') pintarCalendario();
  if(vista==='panel') pintarPanel();
}

function nivel(p){ return p>=0.6?['Alta','var(--alta)']:p>=0.35?['Media','var(--media)']:['Baja','var(--baja)']; }
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function fechaDeTarea(t){ return t.fechaLimite || window.Fechas.enDias(t.dias); }

/* ---------- TAREAS ---------- */
function pintarFoco(){
  const el=document.getElementById('foco');
  const pend=cache.filter(t=>!t.completada);
  if(!pend.length){ el.innerHTML='<div class="foco-vacio">Sin pendientes. Vas al corriente 🎉</div>'; return; }
  const t=pend[0]; const [niv,color]=nivel(t.puntaje); const c=window.colorMateria(t.materia);
  const fechaTxt=t.fechaLimite?window.Fechas.etiqueta(t.dias)+' · '+window.Fechas.corta(t.fechaLimite):window.Fechas.etiqueta(t.dias);
  el.innerHTML=`<div class="foco-card" style="--pri:${color}">
    <p class="foco-eyebrow">Lo siguiente que deberías hacer</p>
    <h2 class="foco-nombre">${esc(t.nombre)}</h2>
    <div class="foco-meta">
      <span class="foco-mat" style="--mat-bg:${c.bg};--mat-ink:${c.ink}">${esc(t.materia||'General')}</span>
      <span class="foco-nivel">Prioridad ${niv.toLowerCase()}</span>
      <span>${fechaTxt}</span>
      <span>peso ${t.peso} · esfuerzo ${t.esfuerzo}/5</span>
      <span class="foco-pts"><b>${t.puntaje.toFixed(2)}</b><span>puntaje</span></span>
    </div></div>`;
}
function pintarMaterias(){
  const cont=document.getElementById('materias');
  const mats=[...new Set(cache.map(t=>t.materia||'General'))].sort();
  cont.innerHTML='';
  mats.forEach(m=>{ const c=window.colorMateria(m);
    const b=document.createElement('button');
    b.className='mat-chip'+(materiaSel===m?' on':'');
    b.setAttribute('aria-pressed', materiaSel===m?'true':'false');
    if(materiaSel===m) b.style.color=c.ink;
    b.innerHTML=`<span class="pin" style="background:${c.pin}"></span>${esc(m)}`;
    b.onclick=()=>{ materiaSel=materiaSel===m?null:m; lista.materia=materiaSel; pintarMaterias(); };
    cont.appendChild(b); });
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
  const permiso=('Notification' in window)&&Notification.permission!=='granted';
  el.innerHTML=`<div class="aviso">
    <span class="aviso-ico" aria-hidden="true">⏰</span>
    <span class="aviso-txt"><b>${pronto.length} ${pronto.length===1?'tarea vence':'tareas vencen'} pronto:</b> ${nombres}${pronto.length>3?'…':''}</span>
    ${permiso?'<button class="aviso-btn" id="btn-avisos">Activar avisos</button>':''}</div>`;
  const btn=document.getElementById('btn-avisos');
  if(btn) btn.onclick=async()=>{ try{ const p=await Notification.requestPermission(); if(p==='granted'){ notificar(pronto); pintarRecordatorio(); } }catch{} };
  if(('Notification' in window)&&Notification.permission==='granted') notificar(pronto);
}
let _notificado=false;
function notificar(pronto){ if(_notificado) return; _notificado=true;
  try{ new Notification('Tracker Académico',{body:`${pronto.length} ${pronto.length===1?'tarea vence':'tareas vencen'} pronto. La más urgente: ${pronto[0].nombre}.`}); }catch{} }

/* ---------- CALENDARIO ---------- */
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function pintarCalendario(){
  if(!calMes){ const h=new Date(); calMes=new Date(h.getFullYear(),h.getMonth(),1); }
  const y=calMes.getFullYear(), m=calMes.getMonth();
  document.getElementById('cal-titulo').textContent=MESES[m][0].toUpperCase()+MESES[m].slice(1)+' '+y;
  const porDia={};
  cache.forEach(t=>{ const iso=fechaDeTarea(t); (porDia[iso]=porDia[iso]||[]).push(t); });
  window._calPorDia=porDia;
  const primero=new Date(y,m,1);
  let offset=(primero.getDay()+6)%7;
  const diasMes=new Date(y,m+1,0).getDate();
  const hoyISO=window.Fechas.hoyISO();
  const grid=document.getElementById('cal-grid');
  let html='';
  for(let i=0;i<offset;i++) html+='<div class="cal-cell vacia"></div>';
  for(let d=1;d<=diasMes;d++){
    const iso=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const tareas=(porDia[iso]||[]).sort((a,b)=>b.puntaje-a.puntaje);
    const esHoy=iso===hoyISO, sel=iso===diaSel;
    const chips=tareas.slice(0,3).map(t=>{ const c=window.colorMateria(t.materia);
      return `<span class="cal-chip${t.completada?' hecha':''}" style="--mat-bg:${c.bg};--mat-ink:${c.ink}" title="${esc(t.nombre)} · ${esc(t.materia)}">${esc(t.nombre)}</span>`; }).join('')
      + (tareas.length>3?`<span class="cal-mas">+${tareas.length-3} más</span>`:'');
    const dots=tareas.slice(0,4).map(t=>{ const c=window.colorMateria(t.materia); return `<span class="cal-dot" style="background:${c.pin}"></span>`; }).join('');
    const cls='cal-cell'+(esHoy?' hoy':'')+(sel?' sel':'')+(tareas.length?' tiene':'');
    html+=`<div class="${cls}" data-iso="${iso}" role="button" tabindex="0" aria-label="${d}, ${tareas.length} tareas">
      <span class="cal-num">${d}</span>
      <div class="cal-items">${chips}</div>
      <div class="cal-dots">${dots}</div>
    </div>`;
  }
  grid.innerHTML=html;
  const prefijo=`${y}-${String(m+1).padStart(2,'0')}`;
  let detIso = (diaSel && diaSel.startsWith(prefijo)) ? diaSel : (hoyISO.startsWith(prefijo) ? hoyISO : `${prefijo}-01`);
  pintarDetalleDia(detIso);
}
function pintarDetalleDia(iso){
  const el=document.getElementById('cal-detalle'); if(!el) return;
  const porDia=window._calPorDia||{};
  const tareas=(porDia[iso]||[]).sort((a,b)=>b.puntaje-a.puntaje);
  const f=new Date(iso+'T00:00:00');
  const dsem=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  const titulo=dsem[f.getDay()]+' '+f.getDate();
  if(!tareas.length){ el.innerHTML=`<h3 class="cd-tit">${titulo}</h3><p class="vacio-min">Nada para este día.</p>`; return; }
  el.innerHTML=`<h3 class="cd-tit">${titulo} · ${tareas.length} ${tareas.length===1?'tarea':'tareas'}</h3>`+
    tareas.map(t=>{ const c=window.colorMateria(t.materia);
      return `<div class="cd-fila"${t.completada?' style="opacity:.55"':''}>
        <span class="cd-pin" style="background:${c.pin}"></span>
        <span class="cd-nom">${esc(t.nombre)}</span>
        <span class="cd-mat" style="--mat-bg:${c.bg};--mat-ink:${c.ink}">${esc(t.materia)}</span>
      </div>`; }).join('');
}

/* ---------- PANEL ---------- */
function est(color,n,txt){ return `<span class="est"><span class="pin" style="background:${color}"></span><b>${n}</b> ${txt}</span>`; }
function pintarPanel(){ pintarKpis(); pintarAvance(); pintarPrioridad(); pintarProximos(); pintarCarga(); }
function pintarKpis(){
  const total=cache.length, hechas=cache.filter(t=>t.completada).length, pend=total-hechas;
  const alta=cache.filter(t=>!t.completada&&t.puntaje>=0.6).length;
  const el=document.getElementById('kpis');
  el.innerHTML=[
    ['Tareas totales',total,'var(--brand)'],['Pendientes',pend,'var(--media)'],
    ['Hechas',hechas,'var(--baja)'],['Prioridad alta',alta,'var(--alta)']
  ].map(([t,n,c])=>`<div class="kpi"><div class="kpi-num" style="color:${c}">${n}</div><div class="kpi-lbl">${t}</div></div>`).join('');
}
function pintarAvance(){
  const total=cache.length, hechas=cache.filter(t=>t.completada).length, pend=total-hechas;
  const pct=total?Math.round(hechas/total*100):0;
  document.getElementById('avance-pct').textContent=pct+'%';
  document.getElementById('avance-fill').style.width=pct+'%';
  const nMat=new Set(cache.map(t=>t.materia||'General')).size;
  document.getElementById('avance-stats').innerHTML=
    est('var(--baja)',hechas,'completadas')+est('var(--brand)',pend,'pendientes')+est('var(--muted)',nMat,'materias');
}
function pintarPrioridad(){
  const pend=cache.filter(t=>!t.completada);
  const g={Alta:0,Media:0,Baja:0};
  pend.forEach(t=>{ g[nivel(t.puntaje)[0]]++; });
  const max=Math.max(1,...Object.values(g));
  const col={Alta:'var(--alta)',Media:'var(--media)',Baja:'var(--baja)'};
  document.getElementById('prioridad-barras').innerHTML=Object.entries(g).map(([k,v])=>
    `<div class="pb-fila"><span class="pb-lbl">${k}</span>
      <span class="pb-bar"><span style="width:${Math.round(v/max*100)}%;background:${col[k]}"></span></span>
      <span class="pb-val">${v}</span></div>`).join('');
}
function pintarProximos(){
  const prox=cache.filter(t=>!t.completada).sort((a,b)=>a.dias-b.dias).slice(0,5);
  const el=document.getElementById('proximos');
  if(!prox.length){ el.innerHTML='<p class="vacio-min">Sin pendientes.</p>'; return; }
  el.innerHTML=prox.map(t=>{ const c=window.colorMateria(t.materia);
    return `<div class="px-fila">
      <span class="px-pin" style="background:${c.pin}"></span>
      <span class="px-nom">${esc(t.nombre)}</span>
      <span class="px-dia${t.dias<=1?' urge':''}">${window.Fechas.etiqueta(t.dias)}</span></div>`;
  }).join('');
}
function pintarCarga(){
  const el=document.getElementById('carga');
  const pend=cache.filter(t=>!t.completada);
  const mapa={};
  pend.forEach(t=>{ const m=t.materia||'General'; (mapa[m]=mapa[m]||{n:0,peso:0}); mapa[m].n++; mapa[m].peso+=t.peso; });
  const filas=Object.entries(mapa).map(([m,v])=>({m,...v})).sort((a,b)=>b.peso-a.peso);
  if(!filas.length){ el.innerHTML=''; return; }
  const max=Math.max(...filas.map(f=>f.peso));
  el.innerHTML=`<div class="carga-cab"><span class="carga-tit">Carga por materia</span><span class="carga-sub">pendientes, por peso acumulado</span></div>`+
    `<div class="carga-barras">`+filas.map(f=>{ const c=window.colorMateria(f.m); const w=Math.round(f.peso/max*100);
      return `<div class="cg-fila"><span class="cg-mat"><span class="pin" style="background:${c.pin}"></span>${esc(f.m)}</span>
        <span class="cg-bar"><span style="width:${w}%;background:${c.pin}"></span></span>
        <span class="cg-val">${f.n} ${f.n===1?'tarea':'tareas'} · ${f.peso}</span></div>`; }).join('')+`</div>`;
}

/* ---------- navegación de vistas ---------- */
function mostrarVista(v){
  vista=v;
  document.querySelectorAll('.nav-tab').forEach(b=>{ const on=b.dataset.vista===v; b.classList.toggle('activa',on); b.setAttribute('aria-selected',on?'true':'false'); });
  document.querySelectorAll('.vista').forEach(s=>{ const on=s.id==='vista-'+v; s.classList.toggle('activa',on); s.hidden=!on; });
  try{ localStorage.setItem('tracker_vista',v); }catch{}
  if(v==='calendario') pintarCalendario();
  if(v==='panel') pintarPanel();
}
document.getElementById('nav').addEventListener('click', e=>{ const b=e.target.closest('.nav-tab'); if(b) mostrarVista(b.dataset.vista); });
document.getElementById('cal-prev').addEventListener('click', ()=>{ calMes.setMonth(calMes.getMonth()-1); pintarCalendario(); });
document.getElementById('cal-next').addEventListener('click', ()=>{ calMes.setMonth(calMes.getMonth()+1); pintarCalendario(); });
document.getElementById('cal-hoy').addEventListener('click', ()=>{ const h=new Date(); calMes=new Date(h.getFullYear(),h.getMonth(),1); diaSel=window.Fechas.hoyISO(); pintarCalendario(); });
document.getElementById('cal-grid').addEventListener('click', e=>{ const c=e.target.closest('.cal-cell'); if(c&&c.dataset.iso){ diaSel=c.dataset.iso; pintarCalendario(); } });
document.getElementById('cal-grid').addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ const c=e.target.closest('.cal-cell'); if(c&&c.dataset.iso){ e.preventDefault(); diaSel=c.dataset.iso; pintarCalendario(); } } });

/* ---------- eventos de datos ---------- */
document.addEventListener('guardar-tarea', async e=>{
  const {id,datos}=e.detail;
  await fetch(id?`${API}/${id}`:API,{method:id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)}); cargar();
});
document.addEventListener('completar-tarea', async e=>{
  await fetch(`${API}/${e.detail.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({completada:e.detail.completada})}); cargar();
});
document.addEventListener('subtareas-tarea', async e=>{
  await fetch(`${API}/${e.detail.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({subtareas:e.detail.subtareas})}); cargar();
});
document.addEventListener('editar-tarea', e=>{ if(vista!=='tareas') mostrarVista('tareas'); form.cargar(e.detail); });
document.addEventListener('eliminar-tarea', async e=>{ await fetch(`${API}/${e.detail.id}`,{method:'DELETE'}); cargar(); });

/* ---------- controles ---------- */
document.getElementById('filtros-estado').addEventListener('click', e=>{
  const b=e.target.closest('.chip'); if(!b) return;
  document.querySelectorAll('#filtros-estado .chip').forEach(c=>{ c.classList.toggle('activo',c===b); c.setAttribute('aria-pressed',c===b?'true':'false'); });
  lista.estado=b.dataset.f;
});
document.getElementById('buscar').addEventListener('input', e=> lista.busqueda=e.target.value);
document.getElementById('orden').addEventListener('change', e=> lista.orden=e.target.value);

/* ---------- tema ---------- */
const btnTema=document.getElementById('tema');
function aplicarTema(t){ document.documentElement.setAttribute('data-theme',t);
  btnTema.querySelector('.tema-ico').textContent=t==='dark'?'◖':'◗';
  btnTema.setAttribute('aria-pressed', t==='dark'?'true':'false');
  try{ localStorage.setItem('tracker_tema',t); }catch{} }
btnTema.addEventListener('click', ()=>{
  const a=document.documentElement.getAttribute('data-theme');
  aplicarTema(a==='dark'?'light':'dark');
  pintarFoco(); pintarMaterias(); lista.tareas=cache;
  if(vista==='calendario') pintarCalendario();
  if(vista==='panel') pintarPanel();
});
(function(){ let t='light'; try{ t=localStorage.getItem('tracker_tema')||'light'; }catch{} aplicarTema(t); })();
(function(){ let v='tareas'; try{ v=localStorage.getItem('tracker_vista')||'tareas'; }catch{} if(v!=='tareas') mostrarVista(v); })();

cargar();
