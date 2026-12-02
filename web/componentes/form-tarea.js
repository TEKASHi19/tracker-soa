// <form-tarea> — crea y edita. Emite 'guardar-tarea'.
class FormTarea extends HTMLElement {
  constructor(){ super(); this.attachShadow({mode:'open'});
    this.shadowRoot.appendChild(document.getElementById('tpl-form').content.cloneNode(true));
    this.editId=null;
  }
  connectedCallback(){
    this.form=this.shadowRoot.querySelector('form');
    this.err=this.shadowRoot.querySelector('.error');
    this.btn=this.shadowRoot.querySelector('.guardar');
    this.cancelar=this.shadowRoot.querySelector('.cancelar');
    this.esfVal=this.shadowRoot.getElementById('esf-val');
    this.form.addEventListener('submit', e=>this._enviar(e));
    this.cancelar.addEventListener('click', ()=>this.reset());
    this.form.elements['esfuerzo'].addEventListener('input', e=>this.esfVal.textContent=e.target.value);
  }
  _v(n){ return this.form.elements[n].value; }
  _enviar(e){
    e.preventDefault();
    const d={ nombre:this._v('nombre').trim(), materia:this._v('materia').trim()||'General',
      dias:parseInt(this._v('dias'),10), peso:parseFloat(this._v('peso')), esfuerzo:parseInt(this._v('esfuerzo'),10) };
    if(!d.nombre){ this.err.textContent='Escribe un nombre.'; return; }
    if(Number.isNaN(d.dias)||d.dias<0){ this.err.textContent='Días inválidos.'; return; }
    if(Number.isNaN(d.peso)||d.peso<0||d.peso>100){ this.err.textContent='Peso entre 0 y 100.'; return; }
    this.err.textContent='';
    this.dispatchEvent(new CustomEvent('guardar-tarea',{bubbles:true,detail:{id:this.editId,datos:d}}));
    this.reset();
  }
  cargar(t){
    this.editId=t.id; this.setAttribute('modo','editar');
    this.form.elements['nombre'].value=t.nombre;
    this.form.elements['materia'].value=t.materia||'';
    this.form.elements['dias'].value=t.dias;
    this.form.elements['peso'].value=t.peso;
    this.form.elements['esfuerzo'].value=t.esfuerzo; this.esfVal.textContent=t.esfuerzo;
    this.btn.textContent='Guardar cambios';
    this.cancelar.classList.add('on');
    this.scrollIntoView({behavior:'smooth',block:'center'});
    this.form.elements['nombre'].focus();
  }
  reset(){
    this.editId=null; this.removeAttribute('modo');
    this.form.reset(); this.esfVal.textContent='3';
    this.btn.textContent='Agregar tarea';
    this.cancelar.classList.remove('on'); this.err.textContent='';
  }
}
customElements.define('form-tarea', FormTarea);
