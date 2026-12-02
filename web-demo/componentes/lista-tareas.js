// <lista-tareas> — renderiza las tareas (ya priorizadas) aplicando el filtro.
class ListaTareas extends HTMLElement {
  constructor(){ super(); this._tareas=[]; this._filtro='todas'; }
  set tareas(v){ this._tareas=v; this._render(); }
  set filtro(f){ this._filtro=f; this._render(); }
  _render(){
    const f=this._filtro;
    const vis=this._tareas.filter(t=> f==='todas' || (f==='pendientes'&&!t.completada) || (f==='completadas'&&t.completada));
    if(!vis.length){ this.innerHTML=`<p class="vacio">No hay tareas ${f==='todas'?'todavía':'en «'+f+'»'}.</p>`; return; }
    this.innerHTML='<div class="lista"></div>';
    const cont=this.querySelector('.lista');
    vis.forEach(t=>{ const el=document.createElement('tarea-item'); el.tarea=t; cont.appendChild(el); });
  }
}
customElements.define('lista-tareas', ListaTareas);
