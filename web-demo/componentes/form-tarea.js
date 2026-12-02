// <form-tarea> — crea y edita. Maneja fecha de entrega y pasos (subtareas).
class FormTarea extends HTMLElement {
  constructor(){ super(); this.attachShadow({mode:'open'});
    this.shadowRoot.appendChild(document.getElementById('tpl-form').content.cloneNode(true));
    this.editId=null; this.pasos=[];
  }
  connectedCallback(){
    const r=this.shadowRoot;
    this.form=r.querySelector('form');
    this.err=r.querySelector('.error');
    this.btn=r.querySelector('.guardar');
    this.cancelar=r.querySelector('.cancelar');
    this.esfVal=r.getElementById('esf-val');
    this.fecha=r.getElementById('f-fecha');
    this.faltan=r.getElementById('f-faltan');
    this.inpPaso=r.getElementById('f-paso');
    this.listaPasos=r.getElementById('subs-edit');
    this.fecha.value=window.Fechas.enDias(7);
    this._faltanTxt();
    this.form.addEventListener('submit', e=>this._enviar(e));
    this.cancelar.addEventListener('click', ()=>this.reset());
    this.form.elements['esfuerzo'].addEventListener('input', e=>this.esfVal.textContent=e.target.value);
    this.fecha.addEventListener('input', ()=>this._faltanTxt());
    this.inpPaso.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); this._addPaso(); } });
  }
  _faltanTxt(){ const d=window.Fechas.diasHasta(this.fecha.value);
    this.faltan.textContent = d==null?'—':(d<0?'fecha pasada':window.Fechas.etiqueta(d).toLowerCase()); }
  _addPaso(){ const v=this.inpPaso.value.trim(); if(!v) return;
    this.pasos.push({t:v,done:false}); this.inpPaso.value=''; this._pintarPasos(); }
  _pintarPasos(){
    this.listaPasos.innerHTML='';
    this.pasos.forEach((p,i)=>{
      const li=document.createElement('li');
      li.innerHTML=`<span>${this._esc(p.t)}</span><button type="button" class="quitar" aria-label="Quitar paso">✕</button>`;
      li.querySelector('.quitar').onclick=()=>{ this.pasos.splice(i,1); this._pintarPasos(); };
      this.listaPasos.appendChild(li);
    });
  }
  _esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  _v(n){ return this.form.elements[n].value; }
  _enviar(e){
    e.preventDefault();
    if(this.inpPaso.value.trim()) this._addPaso();
    const d={ nombre:this._v('nombre').trim(), materia:this._v('materia').trim()||'General',
      fechaLimite:this.fecha.value||null, peso:parseFloat(this._v('peso')),
      esfuerzo:parseInt(this._v('esfuerzo'),10), subtareas:this.pasos.slice() };
    if(!d.nombre){ this.err.textContent='Escribe un nombre.'; return; }
    if(!d.fechaLimite){ this.err.textContent='Elige una fecha de entrega.'; return; }
    if(Number.isNaN(d.peso)||d.peso<0||d.peso>100){ this.err.textContent='Peso entre 0 y 100.'; return; }
    this.err.textContent='';
    this.dispatchEvent(new CustomEvent('guardar-tarea',{bubbles:true,detail:{id:this.editId,datos:d}}));
    this.reset();
  }
  cargar(t){
    this.editId=t.id; this.setAttribute('modo','editar');
    this.form.elements['nombre'].value=t.nombre;
    this.form.elements['materia'].value=t.materia||'';
    this.fecha.value=t.fechaLimite||window.Fechas.enDias(Math.max(0,t.dias||7));
    this._faltanTxt();
    this.form.elements['peso'].value=t.peso;
    this.form.elements['esfuerzo'].value=t.esfuerzo; this.esfVal.textContent=t.esfuerzo;
    this.pasos=(t.subtareas||[]).map(s=>({t:s.t,done:s.done})); this._pintarPasos();
    this.btn.textContent='Guardar cambios';
    this.cancelar.classList.add('on');
    this.scrollIntoView({behavior:'smooth',block:'center'});
    this.form.elements['nombre'].focus();
  }
  reset(){
    this.editId=null; this.removeAttribute('modo'); this.pasos=[];
    this.form.reset(); this.esfVal.textContent='3';
    this.fecha.value=window.Fechas.enDias(7); this._faltanTxt(); this._pintarPasos();
    this.btn.textContent='Agregar tarea';
    this.cancelar.classList.remove('on'); this.err.textContent='';
  }
}
customElements.define('form-tarea', FormTarea);
