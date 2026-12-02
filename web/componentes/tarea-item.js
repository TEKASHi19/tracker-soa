// <tarea-item> — una tarjeta de tarea. Emite completar / editar / eliminar.
class TareaItem extends HTMLElement {
  constructor(){ super(); this.attachShadow({mode:'open'});
    this.shadowRoot.appendChild(document.getElementById('tpl-item').content.cloneNode(true));
  }
  set tarea(t){ this._t=t; this._pintar(); }
  get tarea(){ return this._t; }
  _nivel(p){ if(p>=0.6) return ['Alta','#dc2626']; if(p>=0.35) return ['Media','#f59e0b']; return ['Baja','#16a34a']; }
  _pintar(){
    const t=this._t, r=this.shadowRoot;
    const [nivel,color]=this._nivel(t.puntaje);
    this.style.setProperty('--c',color);
    if(t.completada) this.setAttribute('completada',''); else this.removeAttribute('completada');
    r.querySelector('.nombre').textContent=t.nombre;
    r.querySelector('.meta').innerHTML=
      `<span class="tag">⏱ ${t.dias} día${t.dias===1?'':'s'}</span>`+
      `<span class="tag">⚖ peso ${t.peso}</span>`+
      `<span class="tag">💪 esfuerzo ${t.esfuerzo}/5</span>`;
    const barra=r.querySelector('.barra-p span');
    barra.style.setProperty('--w', Math.round(t.puntaje*100)+'%');
    barra.style.setProperty('--c', color);
    const badge=r.querySelector('.badge'); badge.textContent=nivel; badge.style.setProperty('--c',color);
    r.querySelector('.pts').textContent='puntaje '+t.puntaje.toFixed(2);
    r.querySelector('.check').onclick=()=>this.dispatchEvent(new CustomEvent('completar-tarea',{bubbles:true,detail:{id:t.id,completada:!t.completada}}));
    r.querySelector('.edit').onclick=()=>this.dispatchEvent(new CustomEvent('editar-tarea',{bubbles:true,detail:t}));
    r.querySelector('.del').onclick=()=>this.dispatchEvent(new CustomEvent('eliminar-tarea',{bubbles:true,detail:{id:t.id}}));
  }
}
customElements.define('tarea-item', TareaItem);
