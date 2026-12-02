// API REST (SOA bajo REST). Recurso: tarea.
const express = require('express');
const store = require('./store');
const { calcularPuntaje, ordenarPorPrioridad } = require('./motor');
const app = express();
app.use(express.json());
app.use((req,res,next)=>{ res.header('Access-Control-Allow-Origin','*'); res.header('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,DELETE,OPTIONS'); res.header('Access-Control-Allow-Headers','Content-Type'); if(req.method==='OPTIONS') return res.sendStatus(204); next(); });

function validar(b){ const e=[];
  if('materia' in b && typeof b.materia!=='string') e.push('materia debe ser texto');
  if(typeof b.nombre!=='string'||!b.nombre.trim()) e.push('nombre es obligatorio');
  if(!Number.isInteger(b.dias)) e.push('dias debe ser entero');
  if(typeof b.peso!=='number'||b.peso<0||b.peso>100) e.push('peso entre 0 y 100');
  if(!Number.isInteger(b.esfuerzo)||b.esfuerzo<1||b.esfuerzo>5) e.push('esfuerzo entre 1 y 5');
  return e; }
function conPuntaje(t){ return {...t, puntaje: Number(calcularPuntaje(t).toFixed(4))}; }

app.get('/api/tareas',(req,res)=> res.json(store.listar().map(conPuntaje)));
app.get('/api/tareas/priorizadas',(req,res)=> res.json(ordenarPorPrioridad(store.listar()).map(conPuntaje)));
app.get('/api/tareas/:id',(req,res)=>{ const t=store.obtener(+req.params.id); if(!t) return res.status(404).json({error:'no encontrada'}); res.json(conPuntaje(t)); });
app.post('/api/tareas',(req,res)=>{ const e=validar(req.body); if(e.length) return res.status(400).json({errores:e});
  res.status(201).json(conPuntaje(store.crear({nombre:req.body.nombre.trim(),materia:(req.body.materia||'General').trim(),dias:req.body.dias,peso:req.body.peso,esfuerzo:req.body.esfuerzo}))); });
app.put('/api/tareas/:id',(req,res)=>{ const e=validar(req.body); if(e.length) return res.status(400).json({errores:e});
  const a=store.actualizar(+req.params.id,{nombre:req.body.nombre.trim(),materia:(req.body.materia||'General').trim(),dias:req.body.dias,peso:req.body.peso,esfuerzo:req.body.esfuerzo}); if(!a) return res.status(404).json({error:'no encontrada'}); res.json(conPuntaje(a)); });
// PATCH: actualizacion parcial (ej. marcar completada)
app.patch('/api/tareas/:id',(req,res)=>{ const campos={}; if('completada' in req.body) campos.completada=!!req.body.completada;
  const a=store.actualizar(+req.params.id,campos); if(!a) return res.status(404).json({error:'no encontrada'}); res.json(conPuntaje(a)); });
app.delete('/api/tareas/:id',(req,res)=>{ if(!store.eliminar(+req.params.id)) return res.status(404).json({error:'no encontrada'}); res.status(204).end(); });
module.exports = app;
