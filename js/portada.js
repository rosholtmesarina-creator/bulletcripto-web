// Portada de bulletcripto.com: datos vivos y herramientas (encargo del auditor 23-dic, Bloque A).
// Datos: datos/mercado.json (workflow del repo, cada 3 h) y datos/hoy.json (lo sube la PC tras verificar cada publicación).
// Regla: si un dato falta o es más viejo que su límite, se muestra «—», nunca un número viejo como si fuera actual.
import {HERRAMIENTAS} from './herramientas/index.js';

const HORA = 3600e3;
const MAX_EDAD = {miedo_codicia: 36 * HORA, btc: 6 * HORA, stablecoins: 12 * HORA, etf: 4 * 24 * HORA};
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const NUM = new Intl.NumberFormat('es-ES', {maximumFractionDigits: 0, useGrouping: 'always'});
const NUM1 = new Intl.NumberFormat('es-ES', {minimumFractionDigits: 1, maximumFractionDigits: 1});

const enLima = (d) => new Date(d.getTime() - 5 * HORA);
const fecha = (iso) => { const l = enLima(new Date(iso)); return `${l.getUTCDate()} ${MESES[l.getUTCMonth()]}`; };
const fechaHora = (iso) => { const l = enLima(new Date(iso)); return `${fecha(iso)}, ${String(l.getUTCHours()).padStart(2, '0')}:${String(l.getUTCMinutes()).padStart(2, '0')}`; };
const signo = (n) => (n > 0 ? '+' : n < 0 ? '−' : '');
const fresco = (clave, dato) => {
  if (!dato || !dato.hora_iso) return false;
  const edad = Date.now() - new Date(dato.hora_iso).getTime();
  return edad > -10 * 60e3 && edad <= MAX_EDAD[clave];
};

async function leer(ruta) {
  try {
    const r = await fetch(ruta, {cache: 'no-cache'});
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

function poner(raiz, campo, texto) {
  const el = raiz.querySelector(`[data-campo="${campo}"]`);
  if (el) el.textContent = texto;
  return el;
}

function pintarMercado(m, etf) {
  const caja = (k) => document.querySelector(`[data-dato="${k}"]`);
  const fg = m && m.miedo_codicia;
  if (fresco('miedo_codicia', fg)) {
    const c = caja('miedo_codicia');
    const v = poner(c, 'valor', '');
    v.append(String(fg.valor), Object.assign(document.createElement('small'), {textContent: '/100'}));
    v.classList.add(fg.valor < 45 ? 'baja' : fg.valor > 55 ? 'sube' : 'neutral');
    const ag = c.querySelector('[data-campo="aguja"]');
    ag.style.left = `calc(${Math.min(100, Math.max(0, fg.valor))}% - 2px)`;
    ag.classList.add('activa');
    poner(c, 'fuente', `${fg.clase}. Fuente: ${fg.fuente}, ${fecha(fg.hora_iso)}`);
  }
  if (fresco('etf', etf)) {
    const c = caja('etf');
    const v = poner(c, 'valor', `${signo(etf.dia_musd)}${NUM.format(Math.abs(etf.dia_musd))} M`);
    v.classList.add(etf.dia_musd < 0 ? 'baja' : 'sube');
    const mes = etf.mes_musd != null ? `; en el mes, ${signo(etf.mes_musd)}${NUM.format(Math.abs(etf.mes_musd))} M` : '';
    poner(c, 'detalle', `millones de dólares${mes}`);
    poner(c, 'fuente', `Fuente: ${etf.fuente}, ${fecha(etf.hora_iso)}`);
  }
  const b = m && m.btc;
  if (fresco('btc', b)) {
    const c = caja('btc');
    poner(c, 'valor', `${NUM.format(b.precio_usd)} USD`);
    poner(c, 'detalle', `${signo(b.cambio_24h_pct)}${NUM1.format(Math.abs(b.cambio_24h_pct))} % en 24 h; ${NUM1.format(Math.abs(b.desde_maximo_pct))} % por debajo de su máximo`);
    poner(c, 'fuente', `Fuente: ${b.fuente}, ${fechaHora(b.hora_iso)}`);
  }
  const s = m && m.stablecoins;
  if (fresco('stablecoins', s)) {
    const c = caja('stablecoins');
    poner(c, 'valor', `${NUM.format(Math.round(s.total_usd / 1e9))} mil M`);
    poner(c, 'fuente', `Fuente: ${s.fuente}, ${fechaHora(s.hora_iso)}`);
  }
}

const ETIQUETA = {noticia: 'Noticia', interes: 'Interés'};
const hoyLima = () => enLima(new Date()).toISOString().slice(0, 10);

function pintarPieza(nombre, p) {
  if (!p || !p.titulo || !/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(p.enlace || '')) return;
  document.querySelectorAll(`[data-pieza="${nombre}"]`).forEach((raiz) => {
    // nunca algo viejo como si fuera de hoy: si no es de hoy, se dice su fecha real
    if (ETIQUETA[nombre] && p.fecha) {
      const deHoy = p.fecha === hoyLima();
      poner(raiz, 'cuando', deHoy ? `${ETIQUETA[nombre]} de hoy` : `${ETIQUETA[nombre]} del ${fecha(`${p.fecha}T12:00:00-05:00`)}`);
      if (!deHoy) poner(raiz, 'hora', '');
    }
    poner(raiz, 'titulo', p.titulo);
    if (p.resumen) poner(raiz, 'resumen', p.resumen);
    if (p.hora && (!p.fecha || p.fecha === hoyLima())) poner(raiz, 'hora', p.hora);
    if (p.duracion) poner(raiz, 'duracion', p.duracion);
    if (p.sello) poner(raiz, 'sello', p.sello);
    const enlaces = raiz.matches('[data-campo="enlace"]') ? [raiz] : [...raiz.querySelectorAll('[data-campo="enlace"]')];
    enlaces.forEach((a) => { a.href = p.enlace; });
  });
}

// el menú del celular se cierra al elegir una sección
document.addEventListener('click', (e) => {
  const enlace = e.target.closest('.menu-panel a');
  if (enlace) enlace.closest('details').open = false;
});

async function iniciar() {
  document.querySelectorAll('[data-herramienta]').forEach((el) => {
    const h = HERRAMIENTAS[el.dataset.herramienta];
    if (h) h.montar(el);
  });
  const [mercado, hoy] = await Promise.all([leer('./datos/mercado.json'), leer('./datos/hoy.json')]);
  pintarMercado(mercado, hoy && hoy.etf);
  if (hoy) {
    pintarPieza('noticia', hoy.hoy && hoy.hoy.noticia);
    pintarPieza('interes', hoy.hoy && hoy.hoy.interes);
    pintarPieza('largo', hoy.largo);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
else iniciar();
