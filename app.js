(function(){
const B = window.BODA, $ = s => document.querySelector(s);
document.querySelectorAll('[data-k]').forEach(e => { const v = B[e.dataset.k]; if (v) e.textContent = e.dataset.k === 'hora' ? v + ' hs' : v; });
if (/^https:\/\//.test(B.mapa)) { $('#mapa').href = B.mapa; $('#mapa').hidden = false; $('#mapa-toque').href = B.mapa; }
if (B.confirmarAntes) $('#plazo').textContent += ' Confirmanos antes del ' + B.confirmarAntes + '.';

const meta = new Date(B.fecha + 'T' + (B.hora || '00:00') + ':00-03:00');
function reloj(){ let s = Math.max(0, (meta - Date.now()) / 1000);
  $('#d').textContent = Math.floor(s / 86400); $('#h').textContent = Math.floor(s % 86400 / 3600); $('#m').textContent = Math.floor(s % 3600 / 60); }
reloj(); setInterval(reloj, 30000);

const v = $('#v');
$('#sonido').onclick = e => { v.muted = !v.muted; v.play(); e.target.textContent = v.muted ? 'Activar sonido' : 'Silenciar'; };

const cont = $('#personas'), pareja = $('#pareja'), form = $('#form'); let n = 0;
function bloque(destino, titulo, conAsistencia){
  const f = $('#tpl').content.firstElementChild.cloneNode(true), id = ++n;
  f.querySelector('legend').textContent = titulo;
  const comida = f.querySelector('.comida');
  f.querySelectorAll('[data-c=asiste]').forEach(r => { r.name = 'asiste' + id; r.onchange = () => {
    const va = r.value === 'Sí'; comida.hidden = !va; $('#extra').hidden = pareja.hidden = !va; }; });
  if (!conAsistencia) { f.querySelector('.preg').hidden = f.querySelector('.opciones').hidden = true;
    f.querySelector('[data-c=asiste][value="Sí"]').checked = true; comida.hidden = false; }
  destino.appendChild(f);
}
bloque(cont, 'Tus datos', true);
form.querySelectorAll('[name=pareja]').forEach(r => r.onchange = () => {
  pareja.innerHTML = ''; if (r.value === 'Sí') bloque(pareja, 'Tu pareja', false); });

form.onsubmit = async e => {
  e.preventDefault();
  const aviso = $('#aviso'), btn = form.querySelector('[type=submit]'); aviso.textContent = '';
  const personas = [];
  const principal = cont.querySelector('[data-c=asiste]:checked');
  const bloques = [...cont.children, ...(principal && principal.value === 'Sí' ? pareja.children : [])];
  for (const f of bloques) {
    const nombre = f.querySelector('[data-c=nombre]').value.trim(), a = f.querySelector('[data-c=asiste]:checked');
    if (!nombre || !a) { aviso.textContent = 'Completá el nombre y si asiste, para cada persona.'; return; }
    const va = a.value === 'Sí';
    const r = va ? [...f.querySelectorAll('input[type=checkbox]:checked')].map(c => c.value) : [];
    const otra = va ? f.querySelector('[data-c=otra]').value.trim() : '';
    if (otra) r.push(otra);
    personas.push({ nombre, asiste: a.value, restricciones: va ? (r.join(', ') || 'Ninguna') : '' });
  }
  if (principal.value === 'Sí' && !form.querySelector('[name=pareja]:checked')) { aviso.textContent = 'Contanos si venís con tu pareja.'; return; }
  const telefono = form.telefono.value.trim();
  if (telefono.replace(/\D/g, '').length < 8) { aviso.textContent = 'Dejanos un teléfono o WhatsApp válido.'; return; }
  if (!B.planilla) { aviso.textContent = 'La confirmación todavía no está habilitada. Probá de nuevo más tarde.'; return; }
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    const res = await fetch(B.planilla, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ personas, telefono, cancion: form.cancion.value.trim(), mensaje: form.mensaje.value.trim(), web: form.web.value }) });
    if (!(await res.json()).ok) throw 0;
    form.hidden = true; $('#gracias').hidden = false;
    $('#gracias-texto').textContent = personas.some(p => p.asiste === 'Sí') ? 'Recibimos tu confirmación. ¡Nos vemos el 12 de marzo!' : 'Recibimos tu respuesta. Te vamos a extrañar.';
  } catch (err) {
    aviso.textContent = 'No pudimos enviar tu respuesta. Revisá tu conexión e intentá otra vez.';
    btn.disabled = false; btn.textContent = 'Enviar confirmación';
  }
};
})();
