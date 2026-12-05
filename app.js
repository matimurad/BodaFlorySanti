(function(){
const B = window.BODA, $ = s => document.querySelector(s);
document.querySelectorAll('[data-k]').forEach(e => { const v = B[e.dataset.k]; if (v) e.textContent = e.dataset.k === 'hora' ? v + ' hs' : v; });
if (B.vestimenta) $('#fila-vestimenta').hidden = false;
if (/^https:\/\//.test(B.mapa)) { $('#mapa').href = B.mapa; $('#mapa').hidden = false; }
if (B.confirmarAntes) $('#plazo').textContent += ' Confirmá antes del ' + B.confirmarAntes + '.';

const meta = new Date(B.fecha + 'T' + (B.hora || '00:00') + ':00-03:00');
function reloj(){ let s = Math.max(0, (meta - Date.now()) / 1000);
  $('#d').textContent = Math.floor(s / 86400); $('#h').textContent = Math.floor(s % 86400 / 3600); $('#m').textContent = Math.floor(s % 3600 / 60); }
reloj(); setInterval(reloj, 30000);

const v = $('#v');
$('#sonido').onclick = e => { v.muted = !v.muted; v.play(); e.target.textContent = v.muted ? 'Activar sonido' : 'Silenciar'; };

const cont = $('#personas'); let n = 0;
function numerar(){ [...cont.children].forEach((f, i) => { f.querySelector('legend').textContent = i ? 'Acompañante ' + i : 'Tus datos'; f.querySelector('.quitar').hidden = !i; }); }
function agregar(){
  const f = $('#tpl').content.firstElementChild.cloneNode(true), id = ++n;
  f.querySelectorAll('[data-c=asiste]').forEach(r => { r.name = 'asiste' + id; r.onchange = () => f.querySelector('.comida').hidden = r.value !== 'Sí'; });
  f.querySelector('.quitar').onclick = () => { f.remove(); numerar(); };
  cont.appendChild(f); numerar();
}
agregar(); $('#agregar').onclick = () => { if (cont.children.length < 10) agregar(); };

$('#form').onsubmit = async e => {
  e.preventDefault();
  const aviso = $('#aviso'), btn = e.target.querySelector('[type=submit]'); aviso.textContent = '';
  const personas = [];
  for (const f of cont.children) {
    const nombre = f.querySelector('[data-c=nombre]').value.trim(), a = f.querySelector('[data-c=asiste]:checked');
    if (!nombre || !a) { aviso.textContent = 'Completá el nombre y si asiste, para cada persona.'; return; }
    const va = a.value === 'Sí';
    const r = va ? [...f.querySelectorAll('input[type=checkbox]:checked')].map(c => c.value) : [];
    const otra = va ? f.querySelector('[data-c=otra]').value.trim() : '';
    if (otra) r.push(otra);
    personas.push({ nombre, asiste: a.value, restricciones: va ? (r.join(', ') || 'Ninguna') : '' });
  }
  if (!B.planilla) { aviso.textContent = 'La confirmación todavía no está habilitada. Probá de nuevo más tarde.'; return; }
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    const res = await fetch(B.planilla, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ personas, mensaje: e.target.mensaje.value.trim(), web: e.target.web.value }) });
    if (!(await res.json()).ok) throw 0;
    e.target.hidden = true; $('#gracias').hidden = false;
    $('#gracias-texto').textContent = personas.some(p => p.asiste === 'Sí') ? 'Recibimos tu confirmación. ¡Nos vemos el 12 de marzo!' : 'Recibimos tu respuesta. Te vamos a extrañar.';
  } catch (err) {
    aviso.textContent = 'No pudimos enviar tu respuesta. Revisá tu conexión e intentá otra vez.';
    btn.disabled = false; btn.textContent = 'Enviar confirmación';
  }
};
})();
