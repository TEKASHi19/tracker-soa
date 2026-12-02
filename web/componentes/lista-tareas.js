// <lista-tareas> — aplica filtro de estado, de materia, búsqueda y orden.
class ListaTareas extends HTMLElement {
  constructor(){ super(); this._t=[]; this._estado='todas'; this._materia=null; this._q=''; this._orden='prioridad'; }
  set tareas(v){ this._t=v; this._render(); }
  set estado(v){ this._estado=v; this._render(); }
  set materia(v){ this._materia=v; this._render(); }
  set busqueda(v){ this._q=(v||'').toLowerCase().trim(); this._render(); }
  set orden(v){ this._orden=v; this._render(); }
  _ordenar(arr){
    const o=this._orden;
    const c=[...arr];
    if(o==='prioridad') return c; // ya viene priorizado del servicio
    if(o==='dias') return c.sort((a,b)=>a.dias-b.dias);
    if(o==='peso') return c.sort((a,b)=>b.peso-a.peso);
    if(o==='materia') return c.sort((a,b)=>(a.materia||'').localeCompare(b.materia||''));
    if(o==='nombre') return c.sort((a,b)=>a.nombre.localeCompare(b.nombre));
    return c;
  }
  _render(){
    let vis=this._t.filter(t=>{
      const e = this._estado==='todas' || (this._estado==='pendientes'&&!t.completada) || (this._estado==='completadas'&&t.completada);
      const m = !this._materia || t.materia===this._materia;
      const q = !this._q || t.nombre.toLowerCase().includes(this._q) || (t.materia||'').toLowerCase().includes(this._q);
      return e && m && q;
    });
    vis=this._ordenar(vis);
    if(!vis.length){ this.innerHTML=`<div class="lista"><p class="vacio">No hay tareas que coincidan.</p></div>`; return; }
    this.innerHTML='<div class="lista"></div>';
    const cont=this.querySelector('.lista');
    vis.forEach(t=>{ const el=document.createElement('tarea-item'); el.tarea=t; cont.appendChild(el); });
  }
}
customElements.define('lista-tareas', ListaTareas);
