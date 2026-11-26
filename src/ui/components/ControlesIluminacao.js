export function ControlesIluminacao(onToggle) {
  const button = document.createElement('button');
  button.className = 'headlight-toggle';
  button.type = 'button';
  button.setAttribute('aria-label', 'Farol dianteiro');
  button.setAttribute('aria-pressed', 'false');
  button.title = 'Ligar farol dianteiro';
  button.innerHTML = `
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
      stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M11 5H8a7 7 0 0 0 0 14h3z"/>
      <path class="headlight-rays" d="m15 6 7-2m-7 8h7m-7 6 7 2"/>
    </svg>`;
  button.addEventListener('click', () => {
    const enabled = button.getAttribute('aria-pressed') === 'false';
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Desligar farol dianteiro' : 'Ligar farol dianteiro';
    onToggle(enabled);
  });
  return button;
}
