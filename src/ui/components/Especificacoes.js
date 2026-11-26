import { specifications } from '../../data/specifications.js';

export function Especificacoes() {
  const element = document.createElement('dl');
  element.className = 'specs';
  element.innerHTML = specifications.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
  return element;
}
