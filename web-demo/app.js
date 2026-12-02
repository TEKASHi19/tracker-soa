// Orquestador: habla con el servicio REST y conecta los componentes.
const API='/api/tareas';
const lista=document.querySelector('lista-tareas');
const form=document.querySelector('form-tarea');
const resumen=document.getElementById('resumen');
let cache=[];

async function cargar(){
  const r=await fetch(API+'/priorizadas');
  cache=await r.json();
  lista.tareas=cache;
  pintarResumen();
}
function pintarResumen(){
  const total=cache.length, hechas=cache.filter(t=>t.completada).length, pend=total-hechas;
  resumen.innerHTML=
    `<div class="r-item"><div class="r-num">${pend}</div><div class="r-lbl">Pendientes</div></div>`+
    `<div class="r-item"><div class="r-num">${hechas}</div><div class="r-lbl">Hechas</div></div>`+
    `<div class="r-item"><div class="r-num">${total}</div><div class="r-lbl">Total</div></div>`;
}

// Alta / edición
document.addEventListener('guardar-tarea', async e=>{
  const {id,datos}=e.detail;
  if(id){ await fetch(`${API}/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)}); }
  else  { await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)}); }
  cargar();
});
// Marcar completada (PATCH parcial)
document.addEventListener('completar-tarea', async e=>{
  await fetch(`${API}/${e.detail.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({completada:e.detail.completada})});
  cargar();
});
// Editar → carga el formulario
document.addEventListener('editar-tarea', e=> form.cargar(e.detail));
// Eliminar
document.addEventListener('eliminar-tarea', async e=>{
  await fetch(`${API}/${e.detail.id}`,{method:'DELETE'}); cargar();
});
// Filtro
document.getElementById('filtros').addEventListener('click', e=>{
  const b=e.target.closest('.chip'); if(!b) return;
  document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('activo',c===b));
  lista.filtro=b.dataset.f;
});

cargar();
