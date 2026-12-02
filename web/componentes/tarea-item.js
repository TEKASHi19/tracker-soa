// <tarea-item> — fila de tarea. Emite completar / editar / eliminar.
class TareaItem extends HTMLElement {
  constructor(){ super(); this.attachShadow({mode:'open'});
    this.shadowRoot.appendChild(document.getElementById('tpl-item').content.cloneNode(true));
  }
  set tarea(t){ this._t=t; this._pintar(); }
  get tarea(){ return this._t; }
  _nivel(p){ if(p>=0.6) return ['Alta','var(--alta)']; if(p>=0.35) return ['Media','var(--media)']; return ['Baja','var(--baja)']; }
  _plazo(d){ if(d===0) return 'Vence hoy'; if(d===1) return 'Mañana'; if(d<0) return 'Vencida'; return 'En '+d+' días'; }
  _pintar(){
    const t=this._t, r=this.shadowRoot;
    const [nivel,color]=this._nivel(t.puntaje);
    const c=window.colorMateria(t.materia);
    this.style.setProperty('--pri',color);
    this.style.setProperty('--mat-bg',c.bg);
    this.style.setProperty('--mat-ink',c.ink);
    if(t.completada) this.setAttribute('completada',''); else this.removeAttribute('completada');
    r.querySelector('.nombre').textContent=t.nombre;
    r.querySelector('.mat').textContent=t.materia||'General';
    r.querySelector('.nivel').textContent='Prioridad '+nivel.toLowerCase();
    r.querySelector('.plazo').textContent=this._plazo(t.dias);
    r.querySelector('.peso').textContent='Peso '+t.peso;
    r.querySelector('.pts-num').textContent=t.puntaje.toFixed(2);
    r.querySelector('.check').onclick=()=>this.dispatchEvent(new CustomEvent('completar-tarea',{bubbles:true,detail:{id:t.id,completada:!t.completada}}));
    r.querySelector('.edit').onclick=()=>this.dispatchEvent(new CustomEvent('editar-tarea',{bubbles:true,detail:t}));
    r.querySelector('.del').onclick=()=>this.dispatchEvent(new CustomEvent('eliminar-tarea',{bubbles:true,detail:{id:t.id}}));
  }
}
customElements.define('tarea-item', TareaItem);
