// <form-tarea> — crea y edita tareas. Emite 'guardar-tarea' con el detalle.
class FormTarea extends HTMLElement {
  constructor(){ super(); this.attachShadow({mode:'open'});
    this.shadowRoot.appendChild(document.getElementById('tpl-form').content.cloneNode(true));
    this.editId = null;
  }
  connectedCallback(){
    this.form = this.shadowRoot.querySelector('form');
    this.err = this.shadowRoot.querySelector('.error');
    this.btn = this.shadowRoot.querySelector('.guardar');
    this.cancelar = this.shadowRoot.querySelector('.cancelar');
    this.form.addEventListener('submit', e=>this._enviar(e));
    this.cancelar.addEventListener('click', ()=>this.reset());
  }
  _val(n){ return this.form.elements[n].value; }
  _enviar(e){
    e.preventDefault();
    const d = { nombre:this._val('nombre').trim(), dias:parseInt(this._val('dias'),10),
      peso:parseFloat(this._val('peso')), esfuerzo:parseInt(this._val('esfuerzo'),10) };
    if(!d.nombre){ this.err.textContent='Escribe un nombre.'; return; }
    if(Number.isNaN(d.dias)||d.dias<0){ this.err.textContent='Días inválidos.'; return; }
    if(Number.isNaN(d.peso)||d.peso<0||d.peso>100){ this.err.textContent='Peso entre 0 y 100.'; return; }
    if(Number.isNaN(d.esfuerzo)||d.esfuerzo<1||d.esfuerzo>5){ this.err.textContent='Esfuerzo entre 1 y 5.'; return; }
    this.err.textContent='';
    this.dispatchEvent(new CustomEvent('guardar-tarea',{bubbles:true,detail:{id:this.editId,datos:d}}));
    this.reset();
  }
  cargar(t){ // entra en modo edición
    this.editId = t.id;
    this.setAttribute('modo','editar');
    this.form.elements['nombre'].value = t.nombre;
    this.form.elements['dias'].value = t.dias;
    this.form.elements['peso'].value = t.peso;
    this.form.elements['esfuerzo'].value = t.esfuerzo;
    this.btn.textContent = 'Guardar cambios';
    this.cancelar.classList.add('visible');
    this.scrollIntoView({behavior:'smooth',block:'center'});
    this.form.elements['nombre'].focus();
  }
  reset(){
    this.editId = null;
    this.removeAttribute('modo');
    this.form.reset();
    this.btn.textContent = 'Agregar tarea';
    this.cancelar.classList.remove('visible');
    this.err.textContent='';
  }
}
customElements.define('form-tarea', FormTarea);
