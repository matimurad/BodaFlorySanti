{
// ===== DATOS PARA COMPLETAR =====
const BODA = {
  planilla: 'https://script.google.com/macros/s/AKfycby4r-mG7f4HwsBH5LPfXIuwPYv7lbX55d0QW__c9530kAHIT5kvwR0nu1glPeBZ3tNplA/exec',        // dirección de la planilla donde llegan las respuestas
  vistaPrevia: false    // pasar a false al publicar para los invitados
};
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);

// Cuenta regresiva: se actualiza sola, segundo a segundo, hasta la ceremonia
const inicio = new Date('2027-03-12T20:00:00-03:00');
const reloj = () => {
  const s = Math.max(0, Math.floor((inicio - Date.now()) / 1000)), dos = n => String(n).padStart(2, '0');
  $('#dias').textContent = Math.floor(s / 86400); $('#horas').textContent = dos(Math.floor(s % 86400 / 3600));
  $('#min').textContent = dos(Math.floor(s % 3600 / 60)); $('#seg').textContent = dos(s % 60);
};
reloj(); setInterval(reloj, 1000);

// El video del árbol va siempre en silencio y se reproduce solo mientras está a la vista
const verde = $('#verde'); let visto = false; verde.muted = true;
new IntersectionObserver(([e]) => { visto = e.isIntersecting; if (visto) verde.play().catch(() => {}); else verde.pause(); }, { threshold: .35 }).observe(verde);
document.addEventListener('visibilitychange', () => { if (document.hidden) verde.pause(); else if (visto) verde.play().catch(() => {}); });

// El formulario se abre con el botón
$('#abrir').onclick = () => { $('#abrir').hidden = true; $('#ficha').hidden = false; $('#ficha').scrollIntoView({ behavior: 'smooth', block: 'start' }); };

// Cuántas personas puede anotar cada link, según el código de ?grupo=. Sin código (o con uno que no existe), una sola
const GRUPOS = { k7mp: 2, r4tw: 3, h9xd: 4, b6qn: 5, w3zf: 6, t8vj: 7, m5cy: 8, p2gs: 9, d9rk: 10 };
let grupo = '', cupo = GRUPOS[(new URLSearchParams(location.search).get('grupo') || '').trim().toLowerCase()] || 1;
if (cupo > 1) { $('#lugares').textContent = `Reservamos ${cupo} lugares para ustedes`; $('#lugares').hidden = false; }
const cont = $('#personas'), form = $('#form'), agregar = $('#agregar'); let n = 0;
const numerar = () => { [...cont.children].forEach((f, i) => { f.querySelector('legend').textContent = i ? 'Invitado ' + (i + 1) : 'Tus datos'; f.querySelector('.quitar').hidden = !i || !!grupo; }); agregar.hidden = cont.children.length >= cupo; };
const bloque = () => {
  const f = $('#tpl').content.firstElementChild.cloneNode(true), id = ++n;
  f.querySelector('.dietas').innerHTML = ['Vegetariana','Vegana','Celíaca, sin TACC','Sin lactosa','Diabetes'].map(d => `<label class="op"><input type="checkbox" value="${d}"><span>${d}</span></label>`).join('');
  f.querySelectorAll('[data-c=asiste]').forEach(r => { r.name = 'asiste' + id; r.onchange = () => { f.querySelector('.comida').hidden = r.value !== 'Sí'; }; });
  f.querySelector('.quitar').onclick = () => { f.remove(); numerar(); };
  if (cont.children.length) { // los invitados que se suman se completan en tercera persona
    f.querySelector('[data-c=nombre]').autocomplete = 'off'; f.querySelector('[role=group] p').textContent = '¿Viene?';
    const [si, no] = f.querySelectorAll('.ops:not(.dietas) .op span'); si.textContent = 'Sí, viene'; no.textContent = 'No puede venir';
    f.querySelector('.comida p').textContent = '¿Tiene alguna restricción alimentaria?'; }
  cont.append(f); numerar(); };
bloque();

// Link personal (…/#apellido): trae de la planilla los nombres y los lugares de esa invitación
const personal = (location.hash.match(/^#([a-z0-9-]+)$/i) || [])[1];
if (personal && BODA.planilla) (async () => {
  const lug = $('#lugares'); form.hidden = true;
  const carga = document.createElement('p'); carga.className = 'lugares'; carga.textContent = 'Buscando tu invitación…'; form.before(carga);
  let d; for (let i = 0; i < 3 && !d; i++) { try { d = await (await fetch(BODA.planilla + '?i=' + personal.toLowerCase())).json(); } catch { await new Promise(r => setTimeout(r, 1200)); } }
  if (!d) { carga.textContent = 'No pudimos cargar tu invitación. Revisá tu conexión y volvé a abrir el link.'; return; }
  carga.remove(); form.hidden = false;
  if (!d.ok) return;
  grupo = personal.toLowerCase(); cupo = d.lugares; cont.replaceChildren();
  d.personas.forEach(nombre => { bloque(); const c = cont.lastElementChild.querySelector('[data-c=nombre]'); c.value = nombre; if (!nombre) c.placeholder = 'Nombre de tu acompañante'; });
  lug.textContent = cupo > 1 ? `Reservamos ${cupo} lugares para ustedes` : `${d.personas[0].split(' ')[0]}, reservamos tu lugar`; lug.hidden = false;
  $('#telefono').closest('label').hidden = true;
})();
agregar.onclick = () => { bloque(); const f = cont.lastElementChild; f.scrollIntoView({ behavior: 'smooth', block: 'start' }); f.querySelector('[data-c=nombre]').focus({ preventScroll: true }); };

// Si la página se actualiza mientras alguien escribe, se conserva lo escrito
const campos = () => [...form.querySelectorAll('input')], hot = window.claude?.hot;
const volver = d => { if (!d?.v) return; while (cont.children.length < d.p) bloque(); $('#abrir').hidden = d.a; $('#ficha').hidden = !d.a;
  campos().forEach((c, i) => { if (/radio|checkbox/.test(c.type)) { if (d.v[i]) c.click(); } else c.value = d.v[i] || ''; }); };
hot?.snapshot?.(() => ({ a: !$('#ficha').hidden, p: cont.children.length, v: campos().map(c => /radio|checkbox/.test(c.type) ? c.checked : c.value) }));
if (hot?.ready) hot.ready(volver); else volver(hot?.data);

form.onsubmit = async e => {
  e.preventDefault();
  const aviso = $('#aviso'), btn = form.querySelector('[type=submit]'), personas = []; aviso.textContent = '';
  for (const f of cont.children) {
    const a = f.querySelector('[data-c=asiste]:checked'), nombre = f.querySelector('[data-c=nombre]').value.trim() || (grupo && f !== cont.firstElementChild && a?.value === 'No' ? 'Acompañante' : '');
    if (!nombre || !a) { aviso.textContent = f === cont.firstElementChild ? 'Completá tu nombre y elegí si venís.' : 'Completá el nombre de cada invitado y elegí si viene.'; return; }
    const va = a.value === 'Sí', r = va ? [...f.querySelectorAll('[type=checkbox]:checked')].map(c => c.value) : [], otra = va ? f.querySelector('[data-c=otra]').value.trim() : '';
    if (otra) r.push(otra);
    personas.push({ nombre, asiste: a.value, restricciones: va ? r.join(', ') || 'Ninguna' : '' }); }
  const telefono = $('#telefono').value.trim();
  if (!grupo && telefono.replace(/\D/g, '').length < 8) { aviso.textContent = 'Escribí tu WhatsApp con código de área.'; return; }
  const listo = () => { form.reset(); form.hidden = true; $('#gracias').hidden = false; $('#gracias').focus(); $('#gracias-texto').textContent = personas.some(p => p.asiste === 'Sí') ? 'Nos vemos el 12 de marzo.' : 'Te vamos a extrañar.'; };
  if (BODA.vistaPrevia) { $('#prueba').hidden = false; listo(); return; }
  if (!BODA.planilla) { aviso.textContent = 'La confirmación todavía no está habilitada. Probá más tarde.'; return; }
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    const res = await fetch(BODA.planilla, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ personas, telefono, cancion: $('#cancion').value.trim(), cupo, grupo, web: $('#web').value }) });
    if (!(await res.json()).ok) throw 0; listo();
  } catch { aviso.textContent = 'La respuesta no se envió. Revisá tu conexión y tocá de nuevo.'; btn.disabled = false; btn.textContent = 'Enviar confirmación'; }
};
}
