// node --test web/js/herramientas/pruebas.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluar} from './semaforo.js';
import {calcular} from './calculadora.js';
import {necesaria} from './recuperacion.js';

test('semáforo', () => {
  assert.equal(evaluar({}).nivel, 'vacio');
  assert.equal(evaluar({d: true}).nivel, 'rojo');
  assert.equal(evaluar({a: true, b: true, c: true}).nivel, 'rojo');
  assert.equal(evaluar({a: true}).nivel, 'ambar');
  const v = evaluar({a: false, b: false, c: false, d: false, e: false});
  assert.equal(v.nivel, 'verde');
  assert.match(v.texto, /No significa que el proyecto sea seguro/);
});

test('calculadora con comisiones', () => {
  const r = calcular({inversion: 100, comision: 0.1, compra: 100, venta: 120});
  assert.ok(Math.abs(r.resultado - 19.76012) < 0.001);
  assert.ok(Math.abs(r.comisiones - 0.21988) < 0.001);
  assert.equal(calcular({inversion: 100, comision: 0, compra: 0, venta: 10}).resultado, -100);
});

test('trampa de la recuperación', () => {
  assert.equal(necesaria(50), 100);
  assert.equal(necesaria(90), 900);
  assert.equal(necesaria(20), 25);
});
