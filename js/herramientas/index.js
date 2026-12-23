// Registro de herramientas. Cada una es un módulo independiente con montar(elemento).
// Para sumar una nueva (en cola: compras periódicas y conversor a sats): crea su archivo, regístrala aquí
// y pon <div class="herramienta" data-herramienta="id"></div> en la página.
import {semaforo} from './semaforo.js';
import {calculadora} from './calculadora.js';
import {recuperacion} from './recuperacion.js';

export const HERRAMIENTAS = {semaforo, calculadora, recuperacion};
