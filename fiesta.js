// Descorche de champagne y papelitos
(function(){
const lienzo = document.querySelector('#fiesta'), ctx = lienzo.getContext('2d'), botella = document.querySelector('#champagne');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = ['#c9a45c','#e9d18f','#59622f','#8a935a','#fbf7ec','#b8903f'];
let P = [], cuadro = null, antes = 0;
function medir(){ const d = devicePixelRatio || 1; lienzo.width = innerWidth * d; lienzo.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
medir(); addEventListener('resize', medir);
const azar = (a, b) => a + Math.random() * (b - a);
function lanzar(x, y, n, tipo, ang, abre, v){
  for (let i = 0; i < n; i++) { const a = ang + azar(-abre, abre), s = azar(v * .35, v);
    P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, tipo, c: COL[i % COL.length], r: azar(0, 6), g: azar(-.25, .25), t: azar(4, 9), vida: tipo === 'burbuja' ? azar(40, 80) : azar(150, 260) }); }
  if (!cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(pintar); }
}
function pintar(ahora){
  const k = Math.min(3, (ahora - antes) / 16.7); antes = ahora;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  P = P.filter(p => (p.vida -= k) > 0 && p.y < innerHeight + 30);
  for (const p of P) {
    const papel = p.tipo === 'papel';
    p.vy += (papel ? .17 : .12) * k; if (papel) { p.vx *= .975; if (p.vy > 2.4) p.vy = 2.4; p.r += p.g * k; }
    p.x += p.vx * k; p.y += p.vy * k;
    ctx.save(); ctx.globalAlpha = Math.min(1, p.vida / 30); ctx.translate(p.x, p.y);
    if (papel) { ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.t / 2, -p.t / 4, p.t, p.t * .55 * Math.abs(Math.cos(p.r * 2)) + 1.5); }
    else { ctx.beginPath(); ctx.arc(0, 0, p.t / 2.4, 0, 7); ctx.fillStyle = '#fff3cfcc'; ctx.fill(); ctx.strokeStyle = '#c9a45c'; ctx.stroke(); }
    ctx.restore();
  }
  cuadro = P.length ? requestAnimationFrame(pintar) : null;
}
let ocupado = false;
function descorchar(){
  if (ocupado) return; ocupado = true;
  botella.classList.remove('abierta'); void botella.offsetWidth; botella.classList.add('agita');
  setTimeout(() => {
    botella.classList.replace('agita', 'abierta');
    const r = botella.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .1, W = innerWidth, H = innerHeight;
    lanzar(x, y, 70, 'burbuja', -Math.PI / 2, .4, 9);
    lanzar(x, y, 90, 'papel', -Math.PI / 2, 1.2, 17);
    lanzar(-10, H * .65, 70, 'papel', -1.0, .45, 20);
    lanzar(W + 10, H * .65, 70, 'papel', -2.14, .45, 20);
  }, 750);
  setTimeout(() => { botella.classList.remove('abierta'); ocupado = false; }, 4200);
}
botella.onclick = descorchar;
// Explota solo: al abrir, al volver a la página y cada tanto mientras se ve la portada
let aLaVista = true, ultimo = -1e9;
function solo(){ if (document.hidden || !aLaVista || performance.now() - ultimo < 5000) return; ultimo = performance.now(); descorchar(); }
new IntersectionObserver(e => { const antesVista = aLaVista; aLaVista = e[0].intersectionRatio > .5; if (aLaVista && !antesVista) solo(); }, { threshold: [0, .5, .6] }).observe(botella);
setTimeout(() => { solo(); if (!quieto) setInterval(solo, 8000); }, 900);
document.addEventListener('visibilitychange', () => setTimeout(solo, 500));
addEventListener('pageshow', e => { if (e.persisted) setTimeout(solo, 500); });
})();
