// API REST (SOA bajo REST). Recurso: tarea.
const express = require('express');
const store = require('./store');
const { calcularPuntaje, ordenarPorPrioridad } = require('./motor');
const { diasHasta } = require('./fechas');
const app = express();
app.use(express.json());
app.use((req,res,next)=>{ res.header('Access-Control-Allow-Origin','*'); res.header('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,DELETE,OPTIONS'); res.header('Access-Control-Allow-Headers','Content-Type'); if(req.method==='OPTIONS') return res.sendStatus(204); next(); });

function validar(b){ const e=[];
  if(typeof b.nombre!=='string'||!b.nombre.trim()) e.push('nombre es obligatorio');
  if('materia' in b && typeof b.materia!=='string') e.push('materia debe ser texto');
  if('fechaLimite' in b && b.fechaLimite!=null && typeof b.fechaLimite!=='string') e.push('fechaLimite debe ser texto ISO');
  const tieneFecha = typeof b.fechaLimite==='string' && b.fechaLimite;
  if(!tieneFecha && !Number.isInteger(b.dias)) e.push('indica una fecha o los días');
  if(typeof b.peso!=='number'||b.peso<0||b.peso>100) e.push('peso entre 0 y 100');
  if(!Number.isInteger(b.esfuerzo)||b.esfuerzo<1||b.esfuerzo>5) e.push('esfuerzo entre 1 y 5');
  if('subtareas' in b && !Array.isArray(b.subtareas)) e.push('subtareas debe ser lista');
  return e; }

// días efectivos: desde fechaLimite si existe, si no el valor guardado
function diasEfectivos(t){ const d = diasHasta(t.fechaLimite); return d==null ? t.dias : d; }
function conPuntaje(t){ const d=diasEfectivos(t);
  return {...t, dias:d, puntaje: Number(calcularPuntaje({...t,dias:d}).toFixed(4))}; }

function limpiarEntrada(b){ return {
  nombre:b.nombre.trim(), materia:(b.materia||'General').trim(),
  fechaLimite:(typeof b.fechaLimite==='string'&&b.fechaLimite)?b.fechaLimite:null,
  dias:Number.isInteger(b.dias)?b.dias:7, peso:b.peso, esfuerzo:b.esfuerzo,
  subtareas:Array.isArray(b.subtareas)?b.subtareas.map(s=>({t:String(s.t||'').trim(),done:!!s.done})).filter(s=>s.t):[]
}; }

app.get('/api/tareas',(req,res)=> res.json(store.listar().map(conPuntaje)));
app.get('/api/tareas/priorizadas',(req,res)=> res.json(ordenarPorPrioridad(store.listar().map(conPuntaje)).map(conPuntaje)));
app.get('/api/tareas/:id',(req,res)=>{ const t=store.obtener(+req.params.id); if(!t) return res.status(404).json({error:'no encontrada'}); res.json(conPuntaje(t)); });
app.post('/api/tareas',(req,res)=>{ const e=validar(req.body); if(e.length) return res.status(400).json({errores:e});
  res.status(201).json(conPuntaje(store.crear(limpiarEntrada(req.body)))); });
app.put('/api/tareas/:id',(req,res)=>{ const e=validar(req.body); if(e.length) return res.status(400).json({errores:e});
  const a=store.actualizar(+req.params.id, limpiarEntrada(req.body)); if(!a) return res.status(404).json({error:'no encontrada'}); res.json(conPuntaje(a)); });
// PATCH: parcial (completada y/o subtareas)
app.patch('/api/tareas/:id',(req,res)=>{ const campos={};
  if('completada' in req.body) campos.completada=!!req.body.completada;
  if('subtareas' in req.body && Array.isArray(req.body.subtareas))
    campos.subtareas=req.body.subtareas.map(s=>({t:String(s.t||'').trim(),done:!!s.done})).filter(s=>s.t);
  const a=store.actualizar(+req.params.id,campos); if(!a) return res.status(404).json({error:'no encontrada'}); res.json(conPuntaje(a)); });
app.delete('/api/tareas/:id',(req,res)=>{ if(!store.eliminar(+req.params.id)) return res.status(404).json({error:'no encontrada'}); res.status(204).end(); });
module.exports = app;
