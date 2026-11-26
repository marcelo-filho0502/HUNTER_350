import { arrangeColors, finishName, palette, partPresets, studioColorsFor } from '../../data/palette.js';
import { createSwatch } from './AmostrasCor.js';

export function PaletaCompleta(onSelect, trigger) {
  const element = document.createElement('section');
  element.id = 'color-sheet';
  element.className = 'color-sheet';
  element.hidden = true;
  element.setAttribute('aria-labelledby', 'color-sheet-title');
  element.innerHTML = `
    <header class="sheet-header">
      <div><h2 id="color-sheet-title"></h2><output aria-label="Cor atual"></output></div>
      <button type="button" aria-label="Fechar paleta">×</button>
    </header>
    <div class="color-families"></div>`;

  const title = element.querySelector('h2');
  const current = element.querySelector('output');
  const closeButton = element.querySelector('button');
  const families = element.querySelector('.color-families');
  let buttons = [];

  function close(restoreFocus = true) {
    if (element.hidden) return;
    element.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  function select(part, color) {
    current.value = finishName(part, color);
    for (const swatch of buttons) swatch.select(color);
  }

  function appendFamily(name, options) {
    const family = document.createElement('section');
    const heading = document.createElement('h3');
    heading.textContent = name;
    const grid = document.createElement('div');
    grid.className = 'color-grid';
    for (const [label, color] of options) {
      const swatch = createSwatch(label, color, onSelect);
      buttons.push(swatch);
      grid.append(swatch.button);
    }
    family.append(heading, grid);
    families.append(family);
  }

  closeButton.addEventListener('click', () => close());
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || element.hidden) return;
    event.preventDefault();
    close();
  });

  return {
    element,
    close,
    select,
    toggle(part, color) {
      if (!element.hidden) {
        close();
        return;
      }
      const { title: name, options } = palette[part];
      title.textContent = name;
      buttons = [];
      families.replaceChildren();
      for (const { title, indexes } of arrangeColors(options)) {
        if (indexes.length) appendFamily(title, indexes.map(index => options[index]));
      }
      const factory = partPresets(part)[0];
      const studio = studioColorsFor(part);
      if (!options.some(([, value]) => value === factory[1])) studio.unshift(factory);
      if (studio.length) appendFamily('Cores Studio', studio);
      if (![...options, ...studio].some(([, value]) => value === color)) {
        appendFamily('Cor salva', [['Cor salva', color]]);
      }
      select(part, color);
      element.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      families.scrollTop = 0;
      closeButton.focus({ preventScroll: true });
    }
  };
}
