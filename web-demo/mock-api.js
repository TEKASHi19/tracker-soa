// mock-api.js — SOLO para la demo estática (Vercel).
// Simula el servicio REST en el navegador para que el front funcione sin backend.
// El servicio REST real (Node + Express) vive en /servicio y se corre con npm start.
(function(){
  const KEY = 'tracker_soa_demo_v2';
  function urgencia(dias, h=14){ const c=(h-dias)/h; return c<0?0:c>1?1:c; }
  function puntaje(t){ return 0.5*urgencia(t.dias) + 0.3*(t.peso/100) + 0.2*(t.esfuerzo/5); }
  const conP = t => ({...t, puntaje: Number(puntaje(t).toFixed(4))});

  function seed(){ return { seq:6, tareas:[
    {id:1,nombre:'Examen final Ing. Software',materia:'Ing. de Software',dias:1,peso:40,esfuerzo:5,completada:false},
    {id:2,nombre:'Proyecto SOA-REST',materia:'Ing. de Software',dias:3,peso:30,esfuerzo:4,completada:false},
    {id:3,nombre:'Práctica de ordenamiento',materia:'Algoritmos',dias:7,peso:15,esfuerzo:3,completada:false},
    {id:4,nombre:'Normalizar base de datos',materia:'Bases de Datos',dias:5,peso:25,esfuerzo:4,completada:false},
    {id:5,nombre:'Lectura de métricas de calidad',materia:'Gestión de Calidad',dias:20,peso:10,esfuerzo:2,completada:false},
    {id:6,nombre:'Entregar Plan de SQA',materia:'Gestión de Calidad',dias:0,peso:20,esfuerzo:2,completada:true}
  ]}; }
  function load(){ try{ const r=localStorage.getItem(KEY); if(r) return JSON.parse(r);}catch{} const s=seed(); save(s); return s; }
  function save(d){ try{ localStorage.setItem(KEY, JSON.stringify(d)); }catch{} }
  function json(obj,status=200){ return new Response(status===204?null:JSON.stringify(obj),{status,headers:{'Content-Type':'application/json'}}); }
  function validar(b){ const e=[];
    if(typeof b.nombre!=='string'||!b.nombre.trim()) e.push('nombre es obligatorio');
    if('materia' in b && typeof b.materia!=='string') e.push('materia debe ser texto');
    if(!Number.isInteger(b.dias)) e.push('dias debe ser entero');
    if(typeof b.peso!=='number'||b.peso<0||b.peso>100) e.push('peso entre 0 y 100');
    if(!Number.isInteger(b.esfuerzo)||b.esfuerzo<1||b.esfuerzo>5) e.push('esfuerzo entre 1 y 5');
    return e; }

  const _fetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = async (url, opts={}) => {
    const u = typeof url==='string' ? url : (url.url||'');
    if(!u.includes('/api/tareas')) return _fetch ? _fetch(url,opts) : Promise.reject('no fetch');
    const method = (opts.method||'GET').toUpperCase();
    const body = opts.body ? JSON.parse(opts.body) : null;
    const d = load();
    const m = u.match(/\/api\/tareas\/(\d+)/);
    const id = m ? parseInt(m[1],10) : null;

    if(method==='GET' && u.includes('/priorizadas'))
      return json([...d.tareas].sort((a,b)=>puntaje(b)-puntaje(a)).map(conP));
    if(method==='GET' && id!=null){ const t=d.tareas.find(x=>x.id===id); return t?json(conP(t)):json({error:'no encontrada'},404); }
    if(method==='GET') return json(d.tareas.map(conP));

    if(method==='POST'){ const e=validar(body); if(e.length) return json({errores:e},400);
      const t={id:++d.seq,nombre:body.nombre.trim(),materia:(body.materia||'General').trim(),dias:body.dias,peso:body.peso,esfuerzo:body.esfuerzo,completada:false};
      d.tareas.push(t); save(d); return json(conP(t),201); }
    if(method==='PUT' && id!=null){ const e=validar(body); if(e.length) return json({errores:e},400);
      const i=d.tareas.findIndex(x=>x.id===id); if(i<0) return json({error:'no encontrada'},404);
      d.tareas[i]={...d.tareas[i],nombre:body.nombre.trim(),materia:(body.materia||'General').trim(),dias:body.dias,peso:body.peso,esfuerzo:body.esfuerzo}; save(d); return json(conP(d.tareas[i])); }
    if(method==='PATCH' && id!=null){ const i=d.tareas.findIndex(x=>x.id===id); if(i<0) return json({error:'no encontrada'},404);
      if('completada' in body) d.tareas[i].completada=!!body.completada; save(d); return json(conP(d.tareas[i])); }
    if(method==='DELETE' && id!=null){ const n=d.tareas.length; d.tareas=d.tareas.filter(x=>x.id!==id);
      if(d.tareas.length===n) return json({error:'no encontrada'},404); save(d); return json(null,204); }
    return json({error:'ruta no soportada'},404);
  };
})();
