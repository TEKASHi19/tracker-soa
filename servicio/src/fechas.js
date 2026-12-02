// Utilidad de fechas compartida por el servicio (y replicada en el front).
// Días enteros desde hoy hasta la fecha límite (negativo = vencida).
function diasHasta(iso){
  if(!iso) return null;
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  const f = new Date(iso + 'T00:00:00');
  if(isNaN(f)) return null;
  return Math.round((f - hoy) / 86400000);
}
module.exports = { diasHasta };
