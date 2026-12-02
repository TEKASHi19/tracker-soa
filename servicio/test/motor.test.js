const { test } = require('node:test');
const assert = require('node:assert');
const { urgencia, calcularPuntaje, ordenarPorPrioridad } = require('../src/motor');

test('urgencia: hoy (0 dias) da 1', ()=> assert.strictEqual(urgencia(0), 1));
test('urgencia: en el horizonte (14) da 0', ()=> assert.strictEqual(urgencia(14), 0));
test('urgencia: a mitad (7) da 0.5', ()=> assert.strictEqual(urgencia(7), 0.5));
test('urgencia: vencida (dias>horizonte) se acota a 0', ()=> assert.strictEqual(urgencia(30), 0));
test('urgencia: negativa imposible, nunca baja de 0', ()=> assert.ok(urgencia(100) >= 0));
test('puntaje combina urgencia, peso y esfuerzo', ()=>{
  const p = calcularPuntaje({dias:0,peso:100,esfuerzo:5});
  assert.strictEqual(Number(p.toFixed(4)), 1);
});
test('puntaje minimo tiende a 0', ()=>{
  const p = calcularPuntaje({dias:14,peso:0,esfuerzo:0});
  assert.strictEqual(p, 0);
});
test('ordenarPorPrioridad deja la mas urgente primero', ()=>{
  const r = ordenarPorPrioridad([
    {dias:14,peso:10,esfuerzo:1},
    {dias:0,peso:100,esfuerzo:5}
  ]);
  assert.strictEqual(r[0].dias, 0);
});
test('ordenarPorPrioridad no muta el arreglo original', ()=>{
  const orig = [{dias:14,peso:10,esfuerzo:1},{dias:0,peso:100,esfuerzo:5}];
  ordenarPorPrioridad(orig);
  assert.strictEqual(orig[0].dias, 14);
});
