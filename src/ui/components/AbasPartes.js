import { editableParts } from '../../data/palette.js';

export function AbasPartes(onSelect, modelParts = []) {
  const element = document.createElement('div');
  element.className = 'tabs';
  element.setAttribute('role', 'tablist');
  element.setAttribute('aria-label', 'Partes da moto');

  const buttons = [...editableParts, ...modelParts].map(([part, name]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = `tab-${part}`;
    button.textContent = name;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', modelParts.some(([id]) => id === part) ? `${part}-models` : 'part-colors');
    button.addEventListener('click', () => onSelect(part));
    element.append(button);
    return button;
  });

  element.addEventListener('keydown', event => {
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const steps = {
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      ArrowRight: (index + 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1
    };
    const next = buttons[steps[event.key]];
    if (!next) return;
    event.preventDefault();
    next.click();
    next.focus();
  });

  return {
    element,
    select(part) {
      for (const button of buttons) {
        const selected = button.id === `tab-${part}`;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      }
    }
  };
}
