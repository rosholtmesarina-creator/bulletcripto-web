// Semáforo antiestafa de 5 preguntas (diseño aprobado). Verde nunca significa «seguro».
import {h} from './dom.js';

export const PREGUNTAS = [
  {id: 'a', texto: '¿Promete ganancias seguras o un rendimiento fijo?'},
  {id: 'b', texto: '¿Te presionan para entrar ya, «quedan pocos cupos»?'},
  {id: 'c', texto: '¿El equipo es anónimo o no se puede verificar?'},
  {id: 'd', texto: '¿Te piden tu frase semilla o enviar fondos para «verificar»?'},
  {id: 'e', texto: '¿Falta una auditoría pública del contrato?'},
];

// d (frase semilla o fondos para «verificar») es roja por sí sola
export function evaluar(resp) {
  const vals = PREGUNTAS.map((p) => resp[p.id]);
  const si = vals.filter((v) => v === true).length;
  const hechas = vals.filter((v) => v !== undefined).length;
  if (resp.d === true || si >= 3) return {nivel: 'rojo', titulo: 'Rojo: alto riesgo', texto: 'Tiene señales típicas de estafa. Aléjate y no envíes dinero.'};
  if (si > 0) return {nivel: 'ambar', titulo: 'Ámbar: ten cuidado', texto: 'Hay señales de alerta. Investiga mucho más antes de decidir.'};
  if (hechas === PREGUNTAS.length) return {nivel: 'verde', titulo: 'Sin alertas en estas 5 preguntas', texto: 'No significa que el proyecto sea seguro: sigue investigando y usa la checklist completa.'};
  return {nivel: 'vacio', titulo: 'Responde las 5 preguntas', texto: 'Ve marcando Sí o No. El resultado aparece aquí.'};
}

const COLOR = {rojo: 'var(--c-rojo)', ambar: 'var(--c-ambar)', verde: 'var(--c-verde)', vacio: '#5B6672'};

export const semaforo = {
  montar(raiz) {
    const resp = {};
    const luz = h('span', {class: 'luz', 'aria-hidden': 'true'});
    const titulo = h('strong');
    const texto = h('span');
    const resultado = h('div', {class: 'resultado', role: 'status', 'aria-live': 'polite'}, luz, h('div', {}, titulo, texto));
    const botones = {};
    const pintar = () => {
      const r = evaluar(resp);
      luz.style.backgroundColor = COLOR[r.nivel];
      titulo.textContent = r.titulo;
      texto.textContent = r.texto;
      for (const p of PREGUNTAS) {
        botones[p.id].si.setAttribute('aria-pressed', String(resp[p.id] === true));
        botones[p.id].no.setAttribute('aria-pressed', String(resp[p.id] === false));
      }
    };
    const lista = h('ul', {class: 'preguntas'}, PREGUNTAS.map((p) => {
      const si = h('button', {type: 'button', class: 'si', onclick: () => { resp[p.id] = true; pintar(); }}, 'Sí');
      const no = h('button', {type: 'button', class: 'no', onclick: () => { resp[p.id] = false; pintar(); }}, 'No');
      botones[p.id] = {si, no};
      return h('li', {class: 'pregunta'}, h('p', {id: `sem-${p.id}`}, p.texto), h('span', {class: 'si-no', role: 'group', 'aria-labelledby': `sem-${p.id}`}, si, no));
    }));
    const reiniciar = h('button', {type: 'button', class: 'reiniciar', onclick: () => { for (const k of Object.keys(resp)) delete resp[k]; pintar(); }}, 'Empezar de nuevo');
    raiz.replaceChildren(lista, resultado, reiniciar);
    pintar();
  },
};
