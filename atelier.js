(function(){
// Cuatro siluetas de vestido largo, dibujadas sobre un lienzo de 200 x 430
const S = [
 { // breteles finos y falda evasé
  cuerpo:'M70 92 Q85 106 100 94 Q115 106 130 92 L127 130 Q121 158 122 172 C140 230 158 320 172 408 Q136 424 100 416 Q64 424 28 408 C42 320 60 230 78 172 Q79 158 73 130 Z',
  extra:'M72 94 L66 54 M128 94 L134 54', talle:'M78 172 Q100 180 122 172',
  pliegues:['M92 180 C86 250 74 330 60 408','M100 180 C102 260 96 340 94 414','M110 180 C118 250 130 330 146 408'] },
 { // hombros descubiertos
  cuerpo:'M52 72 Q70 62 78 84 Q100 98 122 84 Q130 62 148 72 Q146 96 128 104 L121 168 C132 205 142 235 140 262 C139 310 156 370 178 412 Q138 424 100 418 Q62 424 22 412 C44 370 61 310 60 262 C58 235 68 205 79 168 L72 104 Q54 96 52 72 Z',
  extra:'', talle:'M79 168 Q100 178 121 168',
  pliegues:['M90 178 C80 240 82 320 56 412','M104 184 C110 270 100 350 108 416','M114 176 C130 260 124 330 152 410'] },
 { // un solo hombro, drapeado
  cuerpo:'M60 56 Q76 50 86 58 Q108 94 130 96 L125 134 Q119 160 121 174 C136 240 146 330 154 412 Q118 424 84 416 Q66 420 46 410 C58 320 66 240 79 174 Q80 150 72 128 Q62 94 60 56 Z',
  extra:'', talle:'M79 172 Q101 186 121 170',
  pliegues:['M68 70 C86 110 108 130 124 128','M72 100 C86 134 104 150 122 150','M96 182 C88 260 82 340 70 410','M112 180 C116 270 128 340 134 414'] },
 { // cuello halter y corte sirena
  cuerpo:'M92 50 Q100 56 108 50 L126 112 Q128 132 121 166 C130 200 138 225 134 258 C128 300 122 322 128 340 C140 372 162 396 182 414 Q140 426 100 416 Q60 426 18 414 C38 396 60 372 72 340 C78 322 72 300 66 258 C62 225 70 200 79 166 Q72 132 74 112 Z',
  extra:'', talle:'M79 166 Q100 174 121 166',
  pliegues:['M96 60 C94 100 88 130 82 162','M76 342 C70 370 56 394 44 412','M100 340 C100 372 96 396 94 416','M124 342 C130 370 144 394 158 412'] }
];
const COLORES = [['Negro','#141414',0],['Azul noche','#1b2a52',1],['Verde esmeralda','#0f5a45',2],['Verde oliva','#626b34',3],
  ['Bordó','#6d1829',0],['Ciruela','#56265a',1],['Chocolate','#4a2c1b',2],['Gris grafito','#46494f',3]];

function vestido(c, s, i){
  const f = S[s], g = 'sat' + i, b = 'blur' + i;
  return `<svg viewBox="0 0 200 430" aria-hidden="true">
  <defs>
   <linearGradient id="${g}" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".22" stop-color="#000" stop-opacity=".12"/>
    <stop offset=".37" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#000" stop-opacity=".14"/>
    <stop offset=".66" stop-color="#fff" stop-opacity=".17"/><stop offset=".82" stop-color="#000" stop-opacity=".2"/>
    <stop offset="1" stop-color="#000" stop-opacity=".62"/>
   </linearGradient>
   <clipPath id="c${i}"><path d="${f.cuerpo}"/></clipPath>
   <filter id="${b}" x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>
  </defs>
  <path d="M100 36 V24 C100 18 111 18 110 10 C109 1 93 2 94 11" fill="none" stroke="#b08d4a" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M46 62 Q60 50 100 35 Q140 50 154 62 Q152 68 144 65 Q118 52 100 47 Q82 52 56 65 Q48 68 46 62Z" fill="#8a5a36" stroke="#5f3b21" stroke-width=".8"/>
  <path d="${f.extra}" fill="none" stroke="${c}" stroke-width="2.2"/>
  <path d="${f.cuerpo}" fill="${c}"/>
  <path d="${f.cuerpo}" fill="url(#${g})"/>
  <g clip-path="url(#c${i})" fill="none" stroke-linecap="round">
   ${f.pliegues.map(d => `<path d="${d}" stroke="#000" stroke-opacity=".55" stroke-width="9" filter="url(#${b})"/><path d="${d}" transform="translate(7 0)" stroke="#fff" stroke-opacity=".3" stroke-width="5" filter="url(#${b})"/>`).join('')}
   <path d="${f.talle}" stroke="#000" stroke-opacity=".45" stroke-width="3"/>
   <path d="${f.talle}" transform="translate(0 2.5)" stroke="#fff" stroke-opacity=".28" stroke-width="1"/>
  </g>
  <path d="${f.cuerpo}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width=".8"/>
 </svg>`;
}

const barral = document.querySelector('#percheros'), nombre = document.querySelector('#color-nombre'), num = document.querySelector('#color-num');
let actual = 0;
COLORES.forEach(([n, c, s], i) => {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'prenda'; btn.setAttribute('aria-label', 'Vestido ' + n);
  btn.innerHTML = vestido(c, s, i);
  btn.onclick = e => { if (!e.detail) elegir(i); };   // teclado
  btn.onfocus = () => { if (btn.matches(':focus-visible')) elegir(i); };
  barral.appendChild(btn);
});
function elegir(i){
  actual = (i + COLORES.length) % COLORES.length;
  ubicar();
  nombre.textContent = COLORES[actual][0];
  num.textContent = String(actual + 1).padStart(2, '0') + ' / ' + String(COLORES.length).padStart(2, '0');
}
function ubicar(){
  const N = COLORES.length, W = barral.clientWidth, A = Math.min(200, W * .36), M = 28, g = (W - 2 * M - A) / (N - 1);
  [...barral.children].forEach((b, k) => {
    const x = M + (k < actual ? g * (k + .5) : k > actual ? g * (k - .5) + A : g * actual + A / 2);
    b.style.setProperty('--x', x + 'px');
    b.style.zIndex = k === actual ? N + 1 : k < actual ? k + 1 : N - k;
    b.classList.toggle('activa', k === actual); b.setAttribute('aria-pressed', k === actual);
  });
}
addEventListener('resize', ubicar);
document.querySelector('#antes').onclick = () => { elegir(actual - 1); };
document.querySelector('#despues').onclick = () => { elegir(actual + 1); };
// el vestido se muestra donde pasa el cursor o el dedo
function seguir(x){
  const r = barral.getBoundingClientRect(), i = Math.max(0, Math.min(COLORES.length - 1, Math.floor((x - r.left) / r.width * COLORES.length)));
  if (i !== actual) elegir(i);
}
barral.addEventListener('pointermove', e => seguir(e.clientX));
barral.addEventListener('pointerdown', e => seguir(e.clientX));
barral.addEventListener('touchmove', e => seguir(e.touches[0].clientX), { passive: true });
elegir(0);
})();
