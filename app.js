(function(){
const B = window.BODA, $ = s => document.querySelector(s);
document.querySelectorAll('[data-k]').forEach(e => { const v = B[e.dataset.k]; if (v) e.textContent = e.dataset.k === 'hora' ? v + ' hs' : v; });
if (/^https:\/\//.test(B.mapa)) { $('#mapa').href = B.mapa; $('#mapa').hidden = false; $('#mapa-toque').href = B.mapa; }
if (B.confirmarAntes) $('#plazo').textContent += ' Confirmanos antes del ' + B.confirmarAntes + '.';

const meta = new Date(B.fecha + 'T' + (B.hora || '00:00') + ':00-03:00');
function reloj(){ const s = Math.max(0, Math.floor((meta - Date.now()) / 1000)), dos = n => String(n).padStart(2, '0');
  $('#d').textContent = Math.floor(s / 86400); $('#h').textContent = dos(Math.floor(s % 86400 / 3600));
  $('#m').textContent = dos(Math.floor(s % 3600 / 60)); $('#s').textContent = dos(s % 60); }
reloj(); setInterval(reloj, 1000);

const v = $('#v');
$('#sonido').onclick = e => { v.muted = !v.muted; v.play(); e.target.textContent = v.muted ? 'Activar sonido' : 'Silenciar'; };

// Cada invitación es individual. Los grupos familiares reciben el link con ?grupo=4 (cantidad de personas).
const cupo = Math.min(10, Math.max(1, parseInt(new URLSearchParams(location.search).get('grupo'), 10) || 1));
const cont = $('#personas'), form = $('#form'), agregar = $('#agregar'); let n = 0;
function numerar(){
  [...cont.children].forEach((f, i) => { f.querySelector('legend').textContent = cupo > 1 ? 'Integrante ' + (i + 1) : 'Tus datos'; f.querySelector('.quitar').hidden = !i; });
  agregar.hidden = cont.children.length >= cupo;
}
function bloque(){
  const f = $('#tpl').content.firstElementChild.cloneNode(true), id = ++n, comida = f.querySelector('.comida');
  f.querySelectorAll('[data-c=asiste]').forEach(r => { r.name = 'asiste' + id; r.onchange = () => { comida.hidden = r.value !== 'Sí'; }; });
  f.querySelector('.quitar').onclick = () => { f.remove(); numerar(); };
  cont.appendChild(f); numerar();
}
if (cupo > 1) { $('#cupo').hidden = false; $('#cupo').textContent = 'Invitación familiar para hasta ' + cupo + ' personas.'; }
bloque(); agregar.onclick = () => { if (cont.children.length < cupo) bloque(); };

form.onsubmit = async e => {
  e.preventDefault();
  const aviso = $('#aviso'), btn = form.querySelector('[type=submit]'); aviso.textContent = '';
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
  const telefono = form.telefono.value.trim();
  if (telefono.replace(/\D/g, '').length < 8) { aviso.textContent = 'Dejanos un teléfono o WhatsApp válido.'; return; }
  if (!B.planilla) { aviso.textContent = 'La confirmación todavía no está habilitada. Probá de nuevo más tarde.'; return; }
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    const res = await fetch(B.planilla, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ personas, telefono, cancion: form.cancion.value.trim(), cupo, web: form.web.value }) });
    if (!(await res.json()).ok) throw 0;
    form.hidden = true; $('#gracias').hidden = false;
    $('#gracias-texto').textContent = personas.some(p => p.asiste === 'Sí') ? 'Recibimos tu confirmación. ¡Nos vemos el 12 de marzo!' : 'Recibimos tu respuesta. Te vamos a extrañar.';
  } catch (err) {
    aviso.textContent = 'No pudimos enviar tu respuesta. Revisá tu conexión e intentá otra vez.';
    btn.disabled = false; btn.textContent = 'Enviar confirmación';
  }
};
})();
