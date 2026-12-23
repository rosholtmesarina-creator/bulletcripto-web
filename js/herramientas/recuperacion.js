// La trampa de la recuperación: lo que cae no vuelve con el mismo porcentaje.
import {h} from './dom.js';

export const necesaria = (caida) => (caida >= 100 ? Infinity : Math.round((caida / (100 - caida)) * 100));

export const recuperacion = {
  montar(raiz) {
    const caidaTxt = h('p', {class: 'caida-valor', 'aria-hidden': 'true'});
    const necTxt = h('p', {class: 'necesitas-valor'});
    const barra = h('input', {type: 'range', id: 'caida', min: '5', max: '90', step: '5', value: '50'});
    const pintar = () => {
      const c = Number(barra.value);
      caidaTxt.textContent = `−${c} %`;
      necTxt.textContent = `+${necesaria(c)} %`;
      barra.setAttribute('aria-valuetext', `cae ${c} %, necesita subir ${necesaria(c)} %`);
    };
    barra.addEventListener('input', pintar);
    raiz.classList.add('recuperacion');
    raiz.replaceChildren(
      h('h3', {class: 'h-titulo'}, 'La trampa de la recuperación'),
      h('p', {class: 'h-texto'}, 'Lo que cae no vuelve con el mismo porcentaje. Mueve la barra.'),
      h('label', {for: 'caida', class: 'necesitas'}, 'Si tu inversión cae'),
      caidaTxt, barra,
      h('p', {class: 'necesitas'}, 'necesitas que suba'),
      h('div', {role: 'status', 'aria-live': 'polite'}, necTxt),
      h('p', {class: 'necesitas'}, 'solo para volver a donde empezaste.'),
    );
    pintar();
  },
};
