// <tarea-item> — fila de tarea con fecha, subtareas expandibles y acciones.
class TareaItem extends HTMLElement {
  constructor(){ super(); this.attachShadow({mode:'open'});
    this.shadowRoot.appendChild(document.getElementById('tpl-item').content.cloneNode(true));
    this.abierto=false;
  }
  set tarea(t){ this._t=t; this._pintar(); }
  get tarea(){ return this._t; }
  _nivel(p){ if(p>=0.6) return ['Alta','var(--alta)']; if(p>=0.35) return ['Media','var(--media)']; return ['Baja','var(--baja)']; }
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
    const plazo=r.querySelector('.plazo');
    plazo.textContent = t.fechaLimite ? window.Fechas.etiqueta(t.dias)+' · '+window.Fechas.corta(t.fechaLimite) : window.Fechas.etiqueta(t.dias);
    plazo.classList.toggle('urge', !t.completada && t.dias<=1);
    r.querySelector('.peso').textContent='Peso '+t.peso;
    r.querySelector('.pts-num').textContent=t.puntaje.toFixed(2);

    // subtareas
    const subs=t.subtareas||[];
    const tog=r.querySelector('.sub-toggle');
    const cont=r.querySelector('.subs');
    if(subs.length){
      const hechas=subs.filter(s=>s.done).length;
      tog.hidden=false;
      tog.textContent=`▸ ${hechas}/${subs.length} pasos`;
      tog.setAttribute('aria-expanded', this.abierto?'true':'false');
      this._pintarSubs();
      tog.onclick=()=>{ this.abierto=!this.abierto; cont.classList.toggle('on',this.abierto);
        tog.textContent=`${this.abierto?'▾':'▸'} ${subs.filter(s=>s.done).length}/${subs.length} pasos`;
        tog.setAttribute('aria-expanded', this.abierto?'true':'false'); };
      cont.classList.toggle('on',this.abierto);
      tog.textContent=`${this.abierto?'▾':'▸'} ${hechas}/${subs.length} pasos`;
    } else { tog.hidden=true; cont.classList.remove('on'); r.querySelector('.subs ul').innerHTML=''; }

    const check=r.querySelector('.check');
    const comp=()=>this.dispatchEvent(new CustomEvent('completar-tarea',{bubbles:true,detail:{id:t.id,completada:!t.completada}}));
    check.onclick=comp;
    check.onkeydown=e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); comp(); } };
    check.setAttribute('aria-checked', t.completada?'true':'false');
    r.querySelector('.edit').onclick=()=>this.dispatchEvent(new CustomEvent('editar-tarea',{bubbles:true,detail:t}));
    r.querySelector('.del').onclick=()=>this.dispatchEvent(new CustomEvent('eliminar-tarea',{bubbles:true,detail:{id:t.id}}));
  }
  _pintarSubs(){
    const t=this._t, ul=this.shadowRoot.querySelector('.subs ul');
    ul.innerHTML='';
    (t.subtareas||[]).forEach((s,i)=>{
      const li=document.createElement('li');
      if(s.done) li.classList.add('hecha');
      li.setAttribute('role','checkbox');
      li.setAttribute('tabindex','0');
      li.setAttribute('aria-checked', s.done?'true':'false');
      li.innerHTML=`<span class="sc"><svg viewBox="0 0 16 16"><path d="M2 8l4 4 8-9"/></svg></span><span>${this._esc(s.t)}</span>`;
      const toggle=()=>{
        const nuevas=t.subtareas.map((x,j)=>j===i?{t:x.t,done:!x.done}:x);
        this.dispatchEvent(new CustomEvent('subtareas-tarea',{bubbles:true,detail:{id:t.id,subtareas:nuevas}}));
      };
      li.onclick=toggle;
      li.onkeydown=e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); toggle(); } };
      ul.appendChild(li);
    });
  }
  _esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
}
customElements.define('tarea-item', TareaItem);
