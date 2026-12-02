// Motor de priorizacion (portado del tracker en Dart: misma formula y limites).
function urgencia(dias, horizonte = 14) {
  const cruda = (horizonte - dias) / horizonte;
  if (cruda < 0) return 0.0;
  if (cruda > 1) return 1.0;
  return cruda;
}
function calcularPuntaje(t) {
  const u = urgencia(t.dias);
  return 0.5 * u + 0.3 * (t.peso / 100) + 0.2 * (t.esfuerzo / 5);
}
function ordenarPorPrioridad(tareas) {
  return [...tareas].sort((a, b) => calcularPuntaje(b) - calcularPuntaje(a));
}
module.exports = { urgencia, calcularPuntaje, ordenarPorPrioridad };
