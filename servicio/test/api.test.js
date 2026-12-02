const { test, before, after } = require('node:test');
const assert = require('node:assert');
const os = require('os'); const path = require('path'); const fs = require('fs');
process.env.TAREAS_DB = path.join(os.tmpdir(), 'tareas_test_'+Date.now()+'.json');
fs.writeFileSync(process.env.TAREAS_DB, JSON.stringify({seq:0,tareas:[]}));
const app = require('../src/app');
let server, base;
before(async ()=>{ await new Promise(r=>{ server=app.listen(0,()=>{ base='http://localhost:'+server.address().port; r(); }); }); });
after(()=> server.close());

test('POST crea una tarea con materia y completada:false', async ()=>{
  const r = await fetch(base+'/api/tareas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:'T1',materia:'Redes',dias:3,peso:50,esfuerzo:3})});
  assert.strictEqual(r.status,201); const t=await r.json();
  assert.strictEqual(t.completada,false); assert.strictEqual(t.materia,'Redes'); assert.ok('puntaje' in t);
});
test('POST valida datos invalidos', async ()=>{
  const r = await fetch(base+'/api/tareas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:'',dias:3,peso:200,esfuerzo:9})});
  assert.strictEqual(r.status,400);
});
test('GET /priorizadas devuelve ordenado por puntaje', async ()=>{
  await fetch(base+'/api/tareas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:'Urgente',dias:0,peso:100,esfuerzo:5})});
  const r = await fetch(base+'/api/tareas/priorizadas'); const l=await r.json();
  assert.ok(l[0].puntaje >= l[l.length-1].puntaje);
});
test('PATCH marca completada', async ()=>{
  const l = await (await fetch(base+'/api/tareas')).json();
  const id = l[0].id;
  const r = await fetch(base+'/api/tareas/'+id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({completada:true})});
  const t = await r.json(); assert.strictEqual(t.completada,true);
});
test('PUT edita una tarea existente', async ()=>{
  const l = await (await fetch(base+'/api/tareas')).json();
  const id = l[0].id;
  const r = await fetch(base+'/api/tareas/'+id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:'Editada',dias:5,peso:10,esfuerzo:2})});
  const t = await r.json(); assert.strictEqual(t.nombre,'Editada');
});
test('DELETE elimina la tarea', async ()=>{
  const l = await (await fetch(base+'/api/tareas')).json();
  const id = l[0].id;
  const r = await fetch(base+'/api/tareas/'+id,{method:'DELETE'});
  assert.strictEqual(r.status,204);
});

test('POST con fechaLimite calcula los días desde la fecha', async ()=>{
  const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+6);
  const iso=d.toISOString().slice(0,10);
  const r=await fetch(base+'/api/tareas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:'Con fecha',materia:'Redes',fechaLimite:iso,peso:30,esfuerzo:3})});
  assert.strictEqual(r.status,201); const t=await r.json();
  assert.strictEqual(t.dias,6); assert.strictEqual(t.fechaLimite,iso);
});
test('PATCH actualiza subtareas', async ()=>{
  const c=await (await fetch(base+'/api/tareas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:'Con pasos',dias:4,peso:10,esfuerzo:2,subtareas:[{t:'paso 1',done:false}]})})).json();
  const r=await fetch(base+'/api/tareas/'+c.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({subtareas:[{t:'paso 1',done:true}]})});
  const t=await r.json(); assert.strictEqual(t.subtareas[0].done,true);
});
