/* Cambia entre español e inglés en soporte y privacidad. */
function idioma(l) {
  const D = document.documentElement; D.lang = D.dataset.idioma = l;
  try { localStorage.setItem('idioma', l); } catch (e) { }
  document.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === l));
}
document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => idioma(b.dataset.a));
idioma(document.documentElement.dataset.idioma);
