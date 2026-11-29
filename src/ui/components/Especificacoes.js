export function Especificacoes(specifications) {
  const element = document.createElement('dl');
  element.className = 'specs';
  element.innerHTML = specifications.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
  return element;
}
