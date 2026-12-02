// Utilidades de fecha para el front (coinciden con el servicio).
window.Fechas = {
  diasHasta(iso){
    if(!iso) return null;
    const hoy=new Date(); hoy.setHours(0,0,0,0);
    const f=new Date(iso+'T00:00:00'); if(isNaN(f)) return null;
    return Math.round((f-hoy)/86400000);
  },
  etiqueta(dias){
    if(dias==null) return '';
    if(dias<0) return 'Vencida hace '+(-dias)+(dias===-1?' día':' días');
    if(dias===0) return 'Vence hoy';
    if(dias===1) return 'Vence mañana';
    if(dias<=7) return 'En '+dias+' días';
    return 'En '+dias+' días';
  },
  corta(iso){
    if(!iso) return '';
    const m=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    const f=new Date(iso+'T00:00:00'); if(isNaN(f)) return '';
    return f.getDate()+' '+m[f.getMonth()];
  },
  hoyISO(){ const d=new Date(); d.setHours(0,0,0,0); return d.toISOString().slice(0,10); },
  enDias(n){ const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }
};
