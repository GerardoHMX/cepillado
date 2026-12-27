// Tema claro u oscuro de los textos legales. Se carga en la cabecera para que la página no parpadee.
(() => {
  const CLAVE = 'cepillado-tema-legal', raiz = document.documentElement, sistema = matchMedia('(prefers-color-scheme:dark)');
  try { const t = localStorage.getItem(CLAVE); if (t === 'claro' || t === 'oscuro') raiz.dataset.tema = t; } catch {}
  const oscuro = () => raiz.dataset.tema ? raiz.dataset.tema === 'oscuro' : sistema.matches;
  const SOL = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const LUNA = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>';
  document.addEventListener('DOMContentLoaded', () => {
    const boton = document.getElementById('tema');
    const pintar = () => {
      boton.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${oscuro() ? SOL : LUNA}</svg>`;
      boton.title = oscuro() ? boton.dataset.claro : boton.dataset.oscuro;
      boton.setAttribute('aria-label', boton.title);
    };
    boton.hidden = false;
    boton.addEventListener('click', () => {
      raiz.dataset.tema = oscuro() ? 'claro' : 'oscuro';
      try { localStorage.setItem(CLAVE, raiz.dataset.tema); } catch {}
      pintar();
    });
    sistema.addEventListener('change', pintar);
    pintar();
    // Al cambiar de idioma se sigue en el mismo apartado.
    document.querySelector('[data-idiomas]').addEventListener('click', (e) => { const a = e.target.closest('a'); if (a) a.hash = location.hash; });
  });
})();
