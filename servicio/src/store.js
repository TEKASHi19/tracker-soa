// Persistencia en archivo JSON.
// Tarea: id, nombre, materia, fechaLimite (ISO o null), dias (fallback), peso, esfuerzo, completada, subtareas[].
const fs = require('fs');
const path = require('path');
const DB = process.env.TAREAS_DB || path.join(__dirname, '..', 'datos', 'tareas.json');
function _cargar(){ try { return JSON.parse(fs.readFileSync(DB,'utf8')); } catch { return {seq:0,tareas:[]}; } }
function _guardar(d){ fs.mkdirSync(path.dirname(DB),{recursive:true}); fs.writeFileSync(DB, JSON.stringify(d,null,2)); }
function listar(){ return _cargar().tareas; }
function obtener(id){ return _cargar().tareas.find(t=>t.id===id) || null; }
function crear(c){ const d=_cargar();
  const t={ id:++d.seq, nombre:c.nombre, materia:c.materia||'General',
    fechaLimite:c.fechaLimite||null, dias:(c.dias==null?7:c.dias),
    peso:c.peso, esfuerzo:c.esfuerzo, completada:false,
    subtareas:Array.isArray(c.subtareas)?c.subtareas:[] };
  d.tareas.push(t); _guardar(d); return t; }
function actualizar(id,campos){ const d=_cargar(); const i=d.tareas.findIndex(t=>t.id===id); if(i===-1) return null;
  d.tareas[i]={...d.tareas[i],...campos,id}; _guardar(d); return d.tareas[i]; }
function eliminar(id){ const d=_cargar(); const n=d.tareas.length; d.tareas=d.tareas.filter(t=>t.id!==id); const ok=d.tareas.length<n; if(ok)_guardar(d); return ok; }
module.exports = { listar, obtener, crear, actualizar, eliminar };
