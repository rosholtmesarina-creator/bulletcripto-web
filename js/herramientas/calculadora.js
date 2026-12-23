// Calculadora de ganancia o pérdida con comisiones (al comprar y al vender). No incluye impuestos ni retiros.
import {h} from './dom.js';

export function calcular({inversion, comision, compra, venta}) {
  const f = comision / 100;
  const cantidad = compra > 0 ? (inversion * (1 - f)) / compra : 0;
  const bruto = cantidad * venta;
  const neto = bruto * (1 - f);
  const resultado = neto - inversion;
  return {resultado, pct: inversion > 0 ? (resultado / inversion) * 100 : 0, comisiones: inversion * f + bruto * f};
}

const USD = new Intl.NumberFormat('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const signo = (n) => (n > 0.004 ? '+' : n < -0.004 ? '−' : '');

export const calculadora = {
  montar(raiz) {
    const valores = {inversion: 100, comision: 0.1, compra: 100, venta: 120};
    const campos = [
      ['inversion', 'Inversión (USD)', '1'], ['comision', 'Comisión por operación (%)', '0.05'],
      ['compra', 'Precio de compra', 'any'], ['venta', 'Precio de venta', 'any'],
    ];
    const valor = h('p', {class: 'salida-valor'});
    const detalle = h('p', {class: 'salida-detalle'});
    const pintar = () => {
      const r = calcular(valores);
      valor.textContent = `${signo(r.resultado)}${USD.format(Math.abs(r.resultado))} USD`;
      valor.style.color = r.resultado < -0.004 ? 'var(--c-rojo)' : 'var(--c-verde)';
      detalle.textContent = `${signo(r.pct)}${USD.format(Math.abs(r.pct))} % sobre lo invertido. Comisiones pagadas: ${USD.format(r.comisiones)} USD`;
    };
    const inputs = campos.map(([k, etiqueta, paso]) => {
      const input = h('input', {type: 'number', inputmode: 'decimal', min: '0', step: paso, value: String(valores[k]), name: k});
      input.addEventListener('input', () => {
        const n = parseFloat(input.value.replace(',', '.'));
        const ok = Number.isFinite(n) && n >= 0 && (k !== 'comision' || n < 100);
        input.setAttribute('aria-invalid', String(!ok));
        if (ok) { valores[k] = n; pintar(); }
      });
      return h('label', {}, etiqueta, input);
    });
    raiz.replaceChildren(
      h('h3', {class: 'h-titulo'}, 'Calculadora de ganancia o pérdida'),
      h('p', {class: 'h-texto'}, 'Cuánto te queda de verdad después de comisiones, al comprar y al vender.'),
      h('div', {class: 'campos'}, inputs),
      h('div', {class: 'salida', role: 'status', 'aria-live': 'polite'}, h('div', {}, h('p', {class: 'cifra-nombre'}, 'Resultado neto'), valor), detalle),
      h('p', {class: 'h-nota'}, 'Ejemplo con números que tú pones. No incluye impuestos ni comisiones de retiro. Contenido educativo, no es consejo financiero.'),
    );
    pintar();
  },
};
