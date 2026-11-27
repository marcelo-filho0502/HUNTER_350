import { finishName, palette, partPresets, studioColorsFor } from '../../data/palette.js';

export function createSwatch(name, color, onSelect) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'swatch-button';
  const sample = document.createElement('span');
  sample.className = 'sample';
  sample.style.setProperty('--swatch', color);
  const label = document.createElement('span');
  label.textContent = name;
  button.title = name;
  button.append(sample, label);
  button.addEventListener('click', () => onSelect(color));
  return {
    button,
    select(value) {
      const selected = value === color;
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-label', selected ? `${name}, selecionada` : name);
    }
  };
}

export function AmostrasCor(onSelect, onOpen) {
  const element = document.createElement('div');
  element.id = 'part-colors';
  element.className = 'finish-controls';
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', 'Cores disponíveis');

  const track = document.createElement('div');
  track.className = 'swatches';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'more-colors';
  trigger.textContent = 'Mais cores';
  trigger.setAttribute('aria-controls', 'color-sheet');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', onOpen);
  const current = document.createElement('p');
  current.className = 'current-color';
  element.append(current, track, trigger);
  let buttons = [];
  let extra;

  function group(label, options) {
    const group = document.createElement('div');
    group.className = 'swatch-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    const heading = document.createElement('p');
    heading.className = 'swatch-heading';
    heading.textContent = label;
    group.append(heading);
    for (const [name, color] of options) {
      const swatch = createSwatch(name, color, onSelect);
      buttons.push(swatch);
      group.append(swatch.button);
    }
    return group;
  }

  function select(part, value) {
    current.textContent = finishName(part,value);
    extra?.remove();
    extra = undefined;
    const visible = [...partPresets(part), ...studioColorsFor(part)];
    for (const swatch of buttons) swatch.select(value);
    if (!visible.some(([, color]) => color === value)) {
      const swatch = createSwatch(finishName(part, value), value, onSelect);
      extra = swatch.button;
      swatch.select(value);
      track.append(extra);
    }
  }

  return {
    element,
    trigger,
    select,
    show(part, value) {
      trigger.setAttribute('aria-label', `Mais cores para ${palette[part].title.toLowerCase()}`);
      buttons = [];
      track.replaceChildren(group('Acabamentos', partPresets(part)));
      const studio = studioColorsFor(part);
      if (studio.length) track.append(group('Cores Studio', studio));
      track.scrollLeft = 0;
      select(part, value);
    }
  };
}
