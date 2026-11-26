import { introducao, referencias, regras } from '../../data/legislacao.js';

export function Legislacao() {
  const section = document.createElement('section');
  section.className = 'law';
  section.id = 'legislacao';
  section.setAttribute('aria-labelledby', 'law-title');
  section.innerHTML = `
    <p class="law-kicker">Legislação brasileira</p>
    <h2 id="law-title">O que posso modificar?</h2>
    <p class="law-intro">${introducao}</p>
    <div class="law-rules"></div>
    <footer class="references">${referencias}</footer>`;
  const list = section.querySelector('.law-rules');
  for (const [title, status, description, source, url, extra, extraUrl] of regras) {
    const item = document.createElement('details');
    item.innerHTML = `
      <summary><strong>${title}</strong><small>${status}</small></summary>
      <div><p>${description}</p><a href="${url}" target="_blank" rel="noopener">${source} ↗</a>${extra ? ` <a href="${extraUrl}" target="_blank" rel="noopener">${extra} ↗</a>` : ''}</div>`;
    list.append(item);
  }
  return section;
}
