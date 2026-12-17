/* Basketball Prodigy: idioma, el tiro jugable, los 60 uniformes y la repisa. Sin cookies ni rastreo. */
const $ = q => document.querySelector(q), $$ = q => document.querySelectorAll(q);
const D = document.documentElement, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const es = () => D.dataset.idioma === 'es';

// ---------- El tiro ----------
// Grabado del juego (tests/sitio/tiro_web.gd): dos tomas a 30 cuadros por segundo, una que entra y una que falla.
const cv = $('#cancha'), cx = cv.getContext('2d'), FPS = 30, BASE = 4, LENTO = .55, TOPE = 1.3, MARGEN = 2.2;
const SUELTA = TIRO.entra.suelta;
const im = {};
['cancha', 'cancha_fiesta', 'tiro_entra', 'tiro_falla'].forEach(n => {
  im[n] = new Image(); im[n].onload = () => { if (est === 'listo') pinta(); }; im[n].src = 'img/' + n + '.webp';
});
let est = 'listo', t = 0, toma = 'entra', antes = 0, racha = 0, fiesta = 0, dijo = '';

function pinta() {
  cx.imageSmoothingEnabled = true;
  if (im.cancha.naturalWidth) cx.drawImage(im.cancha, 0, 0, 1280, 720);
  if (fiesta > 0 && im.cancha_fiesta.naturalWidth) { cx.globalAlpha = fiesta; cx.drawImage(im.cancha_fiesta, 0, 0, 1280, 720); cx.globalAlpha = 1; }
  const d = TIRO[toma], hoja = im['tiro_' + toma];
  if (!hoja.naturalWidth) return;
  for (const [n, x, y] of d.c[Math.max(0, Math.min(d.c.length - 1, Math.floor(t)))]) {
    const r = d.r[n]; cx.drawImage(hoja, r[0], r[1], r[2], r[3], x, y, r[2], r[3]);
  }
}
const avance = () => Math.max(0, t - BASE) / ((SUELTA - BASE) * TOPE);
function medidor(v) { $('#va').style.width = (Math.min(1, v) * 100) + '%'; }
$('#verde').style.left = ((SUELTA - MARGEN - BASE) / ((SUELTA - BASE) * TOPE) * 100) + '%';
$('#verde').style.width = (MARGEN * 2 / ((SUELTA - BASE) * TOPE) * 100) + '%';

function textos() {
  $('#tirar').textContent = est === 'fin' ? (es() ? 'Otra vez' : 'Go again') : (es() ? 'Mantén y suelta' : 'Hold and release');
  const p = { perfecto: ['PERFECTO', 'PERFECT'], pronto: ['MUY PRONTO', 'TOO EARLY'], tarde: ['MUY TARDE', 'TOO LATE'], gana: ['¡GANASTE!', 'YOU WIN!'], aro: ['AL ARO', 'OFF THE RIM'] }[dijo];
  $('#aviso').textContent = p ? p[es() ? 0 : 1] : '';
  $('#racha').textContent = (es() ? 'RACHA ' : 'STREAK ') + racha; $('#racha').hidden = racha < 2;
}
function avisa(k, c, tinta) {
  dijo = k; textos();
  const a = $('#aviso'); a.style.background = c; a.style.color = tinta || '#0a0c1a';
  a.classList.remove('ver'); void a.offsetWidth; if (k) a.classList.add('ver');
}
function empieza() {
  if (est === 'fin') { limpia(); return; }
  if (est !== 'listo') return;
  est = 'sube'; toma = 'entra'; t = BASE; antes = performance.now(); requestAnimationFrame(vuelta);
}
function limpia() {
  est = 'listo'; toma = 'entra'; t = BASE; fiesta = 0; papeles = []; medidor(0); avisa('', '');
  $('#pts').textContent = 98; $('#reloj').textContent = '0:02'; pinta();
}
let marca = 0;
function suelta() {
  if (est !== 'sube') return;
  const dif = marca - SUELTA, bien = Math.abs(dif) <= MARGEN;
  est = 'vuela'; toma = bien ? 'entra' : 'falla';
  if (bien) avisa('perfecto', '#37d67a'); else avisa(dif < 0 ? 'pronto' : 'tarde', '#f6f0e2');
  if (!bien) { racha = 0; t = Math.min(t, TIRO.falla.suelta); }
}
function vuelta(ahora) {
  const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
  if (est === 'sube') {
    marca = (marca || BASE) + dt * FPS * LENTO;
    t = Math.min(marca, SUELTA - 1);
    medidor((marca - BASE) / ((SUELTA - BASE) * TOPE));
    $('#reloj').textContent = marca < SUELTA * .7 ? '0:02' : '0:01';
    if (marca - BASE >= (SUELTA - BASE) * TOPE) suelta();
  } else if (est === 'vuela') {
    const a = t; t += dt * FPS; marca = 0;
    const llega = toma === 'entra' ? 67 : 61;
    if (a < 40 && t >= 40) { $('#aviso').classList.remove('ver'); $('#reloj').textContent = '0:00'; }
    if (a < llega && t >= llega) {
      if (toma === 'entra') { racha++; $('#pts').textContent = 101; avisa('gana', '#ffcf2e'); lanza(); }
      else avisa('aro', '#e5342e', '#fff');
    }
    if (toma === 'entra' && t > llega) fiesta = Math.min(1, (t - llega) / 6);
    if (t >= TIRO[toma].c.length - 1) { t = TIRO[toma].c.length - 1; est = 'fin'; textos(); }
  }
  pinta(); confeti(dt);
  if (est === 'sube' || est === 'vuela' || papeles.length) requestAnimationFrame(vuelta);
}
function baja(e) { e.preventDefault(); marca = 0; empieza(); }
const boton = $('#tirar');
boton.addEventListener('pointerdown', baja); 
// En la cancha solo con mouse: con el dedo, pasar la página por encima tiraría sin querer.
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') baja(e); });
if (innerWidth < 760) $('.portada .boton').hash = 'juego';
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta); addEventListener('blur', suelta);
boton.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('contextmenu', e => e.preventDefault());
boton.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) { marca = 0; empieza(); } } });
boton.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); suelta(); } });

// Confeti en pixeles grandes
const cf = $('#confeti').getContext('2d'); let papeles = [];
function lanza() {
  if (quieto) return;
  for (let i = 0; i < 130; i++) papeles.push({ x: Math.random() * 320, y: -Math.random() * 120, v: 40 + Math.random() * 60, s: Math.random() * 6, w: 2 + (Math.random() * 3 | 0), c: ['#ffcf2e', '#f6f0e2', '#ec741e', '#37d67a', '#3f86ff'][Math.random() * 5 | 0] });
}
function confeti(dt) {
  cf.clearRect(0, 0, 320, 180);
  papeles = papeles.filter(p => (p.y += p.v * dt) < 182);
  for (const p of papeles) { cf.fillStyle = p.c; cf.fillRect(Math.round(p.x + Math.sin(p.y / 14 + p.s) * 5), Math.round(p.y), p.w, Math.sin(p.y / 6 + p.s) > 0 ? p.w : 1); }
}
t = BASE;

// ---------- Los 60 uniformes ----------
const [JW, JH] = JUG, tu = $('#tu'); let liga = 0, cual = 5;
const claro = h => { const n = parseInt(h, 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
function viste(i) {
  cual = i; const e = EQ[i], s = $('.equipos').style, k = innerWidth < 860 ? 2 : 3;
  s.setProperty('--c1', '#' + e[2]); s.setProperty('--c2', '#' + (claro(e[3]) < 40 ? 'f6f0e2' : e[3]));
  tu.style.cssText = `width:${JW * k}px;height:${JH * k}px;background-size:${JW * 15 * k}px ${JH * 4 * k}px;background-position:${-(i % 15) * JW * k}px ${-(i / 15 | 0) * JH * k}px`;
  tu.setAttribute('aria-label', e[0]);
  $('#eqn').textContent = e[0]; $('#eqs').textContent = i < 30 ? e[1] : (es() ? 'Liga profesional' : 'Pro league');
  $$('#escudos button').forEach((b, n) => b.setAttribute('aria-pressed', n + liga * 30 === i));
}
function parrilla(l) {
  liga = l; $$('.ligas button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === l));
  const g = $('#escudos'); g.textContent = '';
  for (let n = 0; n < 30; n++) {
    const i = n + l * 30, b = document.createElement('button'), f = document.createElement('i');
    b.type = 'button'; b.setAttribute('aria-label', EQ[i][0]); b.title = EQ[i][0]; b.style.setProperty('--f', '#' + EQ[i][l ? 3 : 2] + (l ? '00' : ''));
    if (l) b.style.setProperty('--f', '#141b3d');
    f.style.backgroundPosition = `${-(i % 15) / 14 * -100}% ${(i / 15 | 0) / 3 * 100}%`;
    b.append(f); b.onclick = () => viste(i); g.append(b);
  }
}
$$('.ligas button').forEach(b => b.onclick = () => { parrilla(+b.dataset.l); viste(+b.dataset.l ? 46 : 5); });
let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; viste(cual); } });

// ---------- La repisa ----------
const TR = [['novato', 1], ['campeon_nacional', 0], ['mvp', 1], ['campeon_pro', 0], ['YO'], ['mvp_finales', 0], ['campeon_europa', 1], ['anotador', 1]];
const NOM = { novato: ['Novato del año', 'Rookie of the year'], campeon_nacional: ['Campeón nacional', 'National champion'], mvp: ['MVP', 'MVP'], campeon_pro: ['Campeón del pro', 'Pro champion'], mvp_finales: ['MVP de las finales', 'Finals MVP'], campeon_europa: ['Campeón de Europa', 'European champion'], anotador: ['Máximo anotador', 'Scoring leader'] };
for (const [k, chica] of TR) {
  const g = new Image(); g.loading = 'lazy';
  if (k === 'YO') { g.className = 'yo'; g.alt = ''; } else { g.dataset.k = k; if (chica) g.className = 'chica'; }
  g.onload = () => { const z = k === 'YO' ? (innerWidth < 860 ? 2 : 4) : (innerWidth < 860 ? 1 : 2); g.style.width = g.naturalWidth * z + 'px'; g.style.flex = '0 1 auto'; };
  g.src = k === 'YO' ? 'img/m_grita.webp' : 'img/trofeo_' + k + '.webp'; $('#repisa').append(g);
}

// ---------- Idioma ----------
function idioma(l) {
  D.lang = D.dataset.idioma = l; try { localStorage.setItem('idioma', l); } catch (e) { }
  $$('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === l));
  $$('#repisa [data-k]').forEach(g => g.alt = NOM[g.dataset.k][l === 'es' ? 0 : 1]);
  textos(); viste(cual);
}
$$('[data-a]').forEach(b => b.onclick = () => idioma(b.dataset.a));
parrilla(0); idioma(D.dataset.idioma); pinta();
