export function ModelosPeca(part, options, onSelect) {
  const element = document.createElement('div');
  element.className = 'model-options';
  element.id = `${part}-models`;
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', 'Modelos disponíveis');
  element.title = 'Modelos de acessórios para simulação estética';

  let hasThumbnails = false;
  const cards = Object.entries(options).map(([id, { name }]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.model = id;
    const label = document.createElement('span');
    label.textContent = name;
    button.append(label);
    button.addEventListener('click', () => onSelect(id));
    element.append(button);
    return [id,button];
  });
  return {
    element,
    select(active) {
      for (const [id,button] of cards) button.setAttribute('aria-pressed', String(id === active));
    },
    addThumbnails(create, includeConcepts=false) {
      if (hasThumbnails) return;
      for (const [id,button] of cards) if (includeConcepts || !options[id].concept) button.prepend(create(id));
      hasThumbnails = true;
    }
  };
}
