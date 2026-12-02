// mock-api.js — SOLO para la demo estática (Vercel). Simula el servicio REST en el navegador.
// El servicio REST real (Node + Express) vive en /servicio y se corre con npm start.
(function(){
  const KEY='tracker_soa_demo_v3';
  function diasHasta(iso){ if(!iso) return null; const h=new Date(); h.setHours(0,0,0,0);
    const f=new Date(iso+'T00:00:00'); if(isNaN(f)) return null; return Math.round((f-h)/86400000); }
  function urgencia(dias,hz=14){ const c=(hz-dias)/hz; return c<0?0:c>1?1:c; }
  function puntaje(t){ return 0.5*urgencia(t.dias)+0.3*(t.peso/100)+0.2*(t.esfuerzo/5); }
  function diasEf(t){ const d=diasHasta(t.fechaLimite); return d==null?t.dias:d; }
  const conP=t=>{ const d=diasEf(t); return {...t,dias:d,puntaje:Number(puntaje({...t,dias:d}).toFixed(4))}; };

  function seed(){ return { seq:6, tareas:[
    {id:1,nombre:'Examen final Ing. Software',materia:'Ing. de Software',fechaLimite:null,dias:1,peso:40,esfuerzo:5,completada:false,subtareas:[{t:'Repasar parcial 1 y 2',done:true},{t:'Hacer acordeón',done:false},{t:'Resolver examen muestra',done:false}]},
    {id:2,nombre:'Proyecto SOA-REST',materia:'Ing. de Software',fechaLimite:null,dias:3,peso:30,esfuerzo:4,completada:false,subtareas:[{t:'Servicio REST',done:true},{t:'Front Web Components',done:true},{t:'Documento final',done:false}]},
    {id:3,nombre:'Práctica de ordenamiento',materia:'Algoritmos',fechaLimite:null,dias:7,peso:15,esfuerzo:3,completada:false,subtareas:[]},
    {id:4,nombre:'Normalizar base de datos',materia:'Bases de Datos',fechaLimite:null,dias:5,peso:25,esfuerzo:4,completada:false,subtareas:[]},
    {id:5,nombre:'Lectura de métricas de calidad',materia:'Gestión de Calidad',fechaLimite:null,dias:20,peso:10,esfuerzo:2,completada:false,subtareas:[]},
    {id:6,nombre:'Entregar Plan de SQA',materia:'Gestión de Calidad',fechaLimite:null,dias:0,peso:20,esfuerzo:2,completada:true,subtareas:[]}
  ]}; }
  function load(){ try{ const r=localStorage.getItem(KEY); if(r) return JSON.parse(r);}catch{} const s=seed(); save(s); return s; }
  function save(d){ try{ localStorage.setItem(KEY,JSON.stringify(d)); }catch{} }
  function json(o,st=200){ return new Response(st===204?null:JSON.stringify(o),{status:st,headers:{'Content-Type':'application/json'}}); }
  function limpiarSubs(a){ return Array.isArray(a)?a.map(s=>({t:String(s.t||'').trim(),done:!!s.done})).filter(s=>s.t):[]; }
  function validar(b){ const e=[];
    if(typeof b.nombre!=='string'||!b.nombre.trim()) e.push('nombre es obligatorio');
    const tf=typeof b.fechaLimite==='string'&&b.fechaLimite;
    if(!tf && !Number.isInteger(b.dias)) e.push('indica una fecha o los días');
    if(typeof b.peso!=='number'||b.peso<0||b.peso>100) e.push('peso entre 0 y 100');
    if(!Number.isInteger(b.esfuerzo)||b.esfuerzo<1||b.esfuerzo>5) e.push('esfuerzo entre 1 y 5');
    return e; }
  function limpiar(b){ return { nombre:b.nombre.trim(), materia:(b.materia||'General').trim(),
    fechaLimite:(typeof b.fechaLimite==='string'&&b.fechaLimite)?b.fechaLimite:null,
    dias:Number.isInteger(b.dias)?b.dias:7, peso:b.peso, esfuerzo:b.esfuerzo, subtareas:limpiarSubs(b.subtareas) }; }

  const _fetch=window.fetch?window.fetch.bind(window):null;
  window.fetch=async(url,opts={})=>{
    const u=typeof url==='string'?url:(url.url||'');
    if(!u.includes('/api/tareas')) return _fetch?_fetch(url,opts):Promise.reject('no fetch');
    const method=(opts.method||'GET').toUpperCase();
    const body=opts.body?JSON.parse(opts.body):null;
    const d=load();
    const m=u.match(/\/api\/tareas\/(\d+)/); const id=m?parseInt(m[1],10):null;

    if(method==='GET'&&u.includes('/priorizadas'))
      return json([...d.tareas].map(conP).sort((a,b)=>b.puntaje-a.puntaje));
    if(method==='GET'&&id!=null){ const t=d.tareas.find(x=>x.id===id); return t?json(conP(t)):json({error:'no encontrada'},404); }
    if(method==='GET') return json(d.tareas.map(conP));

    if(method==='POST'){ const e=validar(body); if(e.length) return json({errores:e},400);
      const c=limpiar(body); const t={id:++d.seq,...c,completada:false}; d.tareas.push(t); save(d); return json(conP(t),201); }
    if(method==='PUT'&&id!=null){ const e=validar(body); if(e.length) return json({errores:e},400);
      const i=d.tareas.findIndex(x=>x.id===id); if(i<0) return json({error:'no encontrada'},404);
      d.tareas[i]={...d.tareas[i],...limpiar(body),id}; save(d); return json(conP(d.tareas[i])); }
    if(method==='PATCH'&&id!=null){ const i=d.tareas.findIndex(x=>x.id===id); if(i<0) return json({error:'no encontrada'},404);
      if('completada' in body) d.tareas[i].completada=!!body.completada;
      if('subtareas' in body) d.tareas[i].subtareas=limpiarSubs(body.subtareas);
      save(d); return json(conP(d.tareas[i])); }
    if(method==='DELETE'&&id!=null){ const n=d.tareas.length; d.tareas=d.tareas.filter(x=>x.id!==id);
      if(d.tareas.length===n) return json({error:'no encontrada'},404); save(d); return json(null,204); }
    return json({error:'ruta no soportada'},404);
  };
})();
