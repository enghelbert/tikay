// ============================================================
//  admin.js — panel de la emprendedora
// ============================================================
const db = TK.cargar();
TK.ai.db = db;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const perfil = () => db.perfiles[db.activa] || Object.values(db.perfiles)[0];
const ICONO = { limpieza: '🧹', cocina: '🍲', ambos: '🧹🍲' };
const soles = n => 'S/ ' + Number(n || 0).toLocaleString('es-PE', { maximumFractionDigits: 2 });

// ---------- utilidades de pantalla ----------
function aviso(msg, ms = 2600) {
  const d = document.createElement('div');
  d.className = 'aviso'; d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), ms);
}
function hablar(txt) {
  if (!db.ajustes.hablarRespuestas || !window.speechSynthesis || !txt) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt);
  u.lang = 'es-PE'; u.rate = 0.95;
  speechSynthesis.speak(u);
}
function modal(html) {
  const f = document.createElement('div');
  f.className = 'fondo-modal';
  f.innerHTML = `<div class="modal">${html}</div>`;
  f.addEventListener('click', e => { if (e.target === f) f.remove(); });
  $('#modales').appendChild(f);
  f.cerrar = () => f.remove();
  return f;
}
function confirmar(pregunta, textoSi = 'Sí, borrar') {
  return new Promise(ok => {
    const m = modal(`<h2>${esc(pregunta)}</h2><p class="muted">Esto no se puede deshacer.</p>
      <div class="acciones dos"><button class="btn borde" data-no>No</button><button class="btn rojo" data-si>${esc(textoSi)}</button></div>`);
    m.querySelector('[data-no]').onclick = () => { m.cerrar(); ok(false); };
    m.querySelector('[data-si]').onclick = () => { m.cerrar(); ok(true); };
  });
}
function opciones(titulo, botones) {
  const m = modal(`<h2>${esc(titulo)}</h2><div class="acciones">${botones.map((b, i) =>
    `<button class="btn grande ${b.clase || 'borde'}" data-i="${i}">${b.texto}</button>`).join('')}
    <button class="btn grande borde" data-x>Cancelar</button></div>`);
  m.querySelectorAll('[data-i]').forEach(el => el.onclick = () => { m.cerrar(); botones[el.dataset.i].accion(); });
  m.querySelector('[data-x]').onclick = m.cerrar;
}

// ---------- guardar y publicar ----------
async function guardar(publicar = true) {
  TK.guardarLocal(db);
  if (publicar && TK.fb.listo) {
    try { await TK.publicar(perfil()); }
    catch (e) { console.warn(e); aviso('Guardado en el celular. No se pudo publicar: ' + e.message, 4000); }
  }
}

// ---------- menú ----------
let vista = 'servicios';
function ir(v) {
  vista = v;
  document.querySelectorAll('.menu button').forEach(b => b.classList.toggle('activo', b.dataset.vista === v));
  ['servicios', 'pedidos', 'qr', 'ajustes'].forEach(x => $('#v-' + x).classList.toggle('oculto', x !== v));
  pintar();
  scrollTo(0, 0);
}
document.querySelectorAll('.menu button').forEach(b => b.onclick = () => ir(b.dataset.vista));

function pintar() {
  const p = perfil();
  $('#quien').innerHTML = `${esc(p.nombre)}<br>${ICONO[p.rubro] || ''} ${esc(p.rubro)}`;
  $('#caja-voz').classList.toggle('oculto', !db.ajustes.mostrarVoz);
  document.querySelector('main').style.paddingBottom = db.ajustes.mostrarVoz ? '' : '40px';
  if (vista === 'servicios') pintarServicios();
  if (vista === 'pedidos') pintarPedidos();
  if (vista === 'qr') pintarQR();
  if (vista === 'ajustes') pintarAjustes();
}

// ============================================================
//  MIS SERVICIOS
// ============================================================
function pintarServicios() {
  const p = perfil();
  $('#lista-servicios').innerHTML = p.servicios.length ? p.servicios.map(s => `
    <div class="carta" data-id="${s.id}">
      ${s.foto ? `<img class="foto" src="${s.foto}" alt="">` : `<div class="foto">${ICONO[p.rubro] ? ICONO[p.rubro].slice(0, 2) : '⭐'}</div>`}
      <div class="info">
        <div class="nombre">${esc(s.nombre)}</div>
        <div class="precio">${soles(s.precio)} <small>por ${esc(s.unidad)}</small></div>
        <div class="chips">${(s.dias || []).map(d => `<span class="chip">${d.slice(0, 3)}</span>`).join('')}
          ${s.tr && s.tr.en ? '<span class="chip pagado">🌍 6 idiomas</span>' : ''}</div>
      </div>
    </div>`).join('') : '<p class="muted">Aún no tiene servicios. Toque ➕ Agregar o use el botón de voz.</p>';
  document.querySelectorAll('#lista-servicios .carta').forEach(c => c.onclick = () => {
    const s = p.servicios.find(x => x.id === c.dataset.id);
    opciones(s.nombre, [
      { texto: '✏️ Editar', accion: () => formServicio(s) },
      { texto: '🗑️ Eliminar', clase: 'rojo', accion: () => eliminarServicio(s) }
    ]);
  });
}
$('#nuevo-servicio').onclick = () => formServicio(null);

async function eliminarServicio(s) {
  if (!(await confirmar(`¿Seguro que quiere eliminar «${s.nombre}»?`))) return;
  const p = perfil();
  p.servicios = p.servicios.filter(x => x.id !== s.id);
  await guardar();
  pintar(); aviso('Servicio eliminado'); hablar('Listo, lo eliminé.');
}

function chipsDias(cont, elegidos) {
  cont.innerHTML = TK.DIAS.map(d => `<button type="button" data-d="${d}" class="${elegidos.includes(d) ? 'si' : ''}">${d.slice(0, 3)}</button>`).join('');
  cont.querySelectorAll('button').forEach(b => b.onclick = () => b.classList.toggle('si'));
  return () => [...cont.querySelectorAll('button.si')].map(b => b.dataset.d);
}

// Formulario de servicio (nuevo, editar o lleno por voz)
function formServicio(original, prellenado) {
  const s = Object.assign({ id: '', nombre: '', precio: '', unidad: 'trabajo', incluye: '', dias: [], zona: '', foto: '' }, original || {}, limpiar(prellenado));
  const m = modal(`
    <h2>${original ? '✏️ Editar servicio' : '➕ Nuevo servicio'}</h2>
    ${prellenado ? '<div class="alerta">🎤 Lo llené con lo que dijo. Revise y corrija.</div>' : ''}
    <label class="campo">Nombre del servicio<input name="nombre" value="${esc(s.nombre)}" placeholder="Limpieza de casa"></label>
    <div class="fila">
      <label class="campo">Precio (S/)<input name="precio" type="number" inputmode="decimal" min="0" value="${esc(s.precio)}"></label>
      <label class="campo">Cobra por<select name="unidad">${TK.UNIDADES.map(u => `<option ${u === s.unidad ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
    </div>
    <label class="campo">¿Qué incluye?<textarea name="incluye" placeholder="Pisos, baños, cocina...">${esc(s.incluye)}</textarea></label>
    <label class="campo">Días que trabaja</label><div class="dias" id="f-dias"></div>
    <label class="campo">Zona (opcional)<input name="zona" value="${esc(s.zona)}"></label>
    <label class="campo">Foto de un trabajo (opcional)<input type="file" accept="image/*" capture="environment" name="foto"></label>
    <img class="foto-previa ${s.foto ? '' : 'oculto'}" id="f-previa" src="${s.foto || ''}" alt="">
    <div class="acciones dos">
      <button class="btn borde" data-x>Cancelar</button>
      <button class="btn verde" data-ok>✅ Confirmar</button>
    </div>`);
  const leerDias = chipsDias(m.querySelector('#f-dias'), s.dias || []);
  let foto = s.foto;
  m.querySelector('[name=foto]').onchange = async e => {
    if (!e.target.files[0]) return;
    foto = await TK.achicarFoto(e.target.files[0]);
    const im = m.querySelector('#f-previa'); im.src = foto; im.classList.remove('oculto');
  };
  m.querySelector('[data-x]').onclick = m.cerrar;
  m.querySelector('[data-ok]').onclick = async () => {
    const v = n => m.querySelector(`[name=${n}]`).value.trim();
    if (!v('nombre')) return aviso('Falta el nombre del servicio');
    const p = perfil();
    const nuevo = {
      id: s.id || TK.uid(), nombre: v('nombre'), precio: Number(v('precio')) || 0, unidad: v('unidad'),
      incluye: v('incluye'), dias: leerDias(), zona: v('zona'), foto, tr: s.tr || {}
    };
    const cambioTexto = !original || original.nombre !== nuevo.nombre || original.incluye !== nuevo.incluye;
    if (cambioTexto) nuevo.tr = {};
    const i = p.servicios.findIndex(x => x.id === nuevo.id);
    if (i >= 0) p.servicios[i] = nuevo; else p.servicios.push(nuevo);
    m.cerrar();
    await guardar();
    ir('servicios');
    aviso('✅ Guardado'); hablar('Listo, guardé su servicio.');
    if (cambioTexto) traducirServicio(nuevo);
  };
}

async function traducirServicio(s) {
  if (!TK.ai.hayIA()) return;
  aviso('🌍 Traduciendo a 5 idiomas…');
  try {
    const r = await TK.ai.traducir({ nombre: s.nombre, incluye: s.incluye || '-' });
    s.tr = {};
    TK.LANGS.filter(l => l !== 'es').forEach(l => {
      s.tr[l] = { nombre: r.nombre?.[l] || s.nombre, incluye: s.incluye ? (r.incluye?.[l] || s.incluye) : '' };
    });
    await guardar();
    pintar(); aviso('🌍 Traducido');
  } catch (e) { aviso('No se pudo traducir ahora. Se mostrará en castellano.', 3500); }
}

function limpiar(o) {
  if (!o) return {};
  const r = {};
  Object.entries(o).forEach(([k, v]) => { if (v !== '' && v != null && !(Array.isArray(v) && !v.length) && v !== 0) r[k] = v; });
  return r;
}

// ============================================================
//  PEDIDOS / AGENDA
// ============================================================
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
function ordenarPedidos(lista) {
  const hoy = TK.hoyISO();
  const prox = lista.filter(p => p.fecha >= hoy && p.estado !== 'pagado').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const resto = lista.filter(p => !prox.includes(p)).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
  return prox.concat(resto);
}
function pintarPedidos() {
  const p = perfil();
  const mes = TK.hoyISO().slice(0, 7);
  const delMes = p.pedidos.filter(x => (x.fecha || '').startsWith(mes));
  const cobrado = delMes.filter(x => x.estado === 'pagado').reduce((a, x) => a + Number(x.monto || 0), 0);
  const porCobrar = p.pedidos.filter(x => x.estado !== 'pagado').reduce((a, x) => a + Number(x.monto || 0), 0);
  $('#metricas').innerHTML = `
    <div class="metrica"><b>${delMes.length}</b><span>Pedidos del mes</span></div>
    <div class="metrica"><b>${soles(cobrado)}</b><span>Cobrado del mes</span></div>
    <div class="metrica"><b>${soles(porCobrar)}</b><span>Por cobrar</span></div>`;
  const lista = ordenarPedidos(p.pedidos);
  const estado = x => `<span class="chip ${x.estado}">${{ pendiente: '⏳ Pendiente', hecho: '✔️ Hecho', pagado: '💰 Pagado' }[x.estado] || x.estado}</span>`;
  $('#lista-pedidos').innerHTML = lista.length ? lista.map(x => {
    const [, mm, dd] = (x.fecha || '--').split('-');
    return `<div class="carta" data-id="${x.id}">
      <div class="fecha-grande"><b>${dd || '?'}</b><span>${MESES[Number(mm) - 1] || ''}</span></div>
      <div class="info">
        <div class="nombre">${esc(x.cliente || 'Cliente')} ${x.hora ? '· ' + esc(x.hora) : ''}</div>
        <div class="muted">${esc(x.servicio)}</div>
        <div><b>${soles(x.monto)}</b> ${estado(x)}</div>
      </div></div>`;
  }).join('') : '<p class="muted">Sin pedidos. Diga por ejemplo: «tengo pedido el sábado con la señora Ana, 80 soles».</p>';
  $('#tabla-pedidos').innerHTML = `<tr><th>Fecha</th><th>Hora</th><th>Cliente</th><th>Servicio</th><th>Dirección</th><th>Monto</th><th>Estado</th></tr>` +
    lista.map(x => `<tr data-id="${x.id}"><td>${esc(x.fecha)}</td><td>${esc(x.hora)}</td><td>${esc(x.cliente)}</td><td>${esc(x.servicio)}</td>
      <td>${esc(x.direccion)}</td><td><b>${soles(x.monto)}</b></td><td>${estado(x)}</td></tr>`).join('');
  document.querySelectorAll('#lista-pedidos .carta, #tabla-pedidos tr[data-id]').forEach(c => c.onclick = () => {
    const x = p.pedidos.find(y => y.id === c.dataset.id);
    const botones = [{ texto: '✏️ Editar', accion: () => formPedido(x) }];
    if (x.estado !== 'pagado') botones.push({ texto: '💰 Ya me pagó', clase: 'verde', accion: async () => { x.estado = 'pagado'; await guardar(false); pintar(); aviso('💰 Marcado como pagado'); hablar('Muy bien, ya está pagado.'); } });
    if (x.telefono) botones.push({ texto: '💬 Escribir al cliente', clase: 'wa', accion: () => open(`https://wa.me/${x.telefono.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${x.cliente}, le escribe ${perfil().nombre} por su pedido de ${x.servicio} el ${x.fecha} ${x.hora || ''}.`)}`) });
    botones.push({ texto: '🗑️ Eliminar', clase: 'rojo', accion: async () => {
      if (!(await confirmar(`¿Eliminar el pedido de ${x.cliente}?`))) return;
      p.pedidos = p.pedidos.filter(y => y.id !== x.id); await guardar(false); pintar(); aviso('Pedido eliminado');
    } });
    opciones(`${x.cliente} · ${x.fecha}`, botones);
  });
}
$('#nuevo-pedido').onclick = () => formPedido(null);

function formPedido(original, prellenado) {
  const p = perfil();
  const x = Object.assign({ id: '', cliente: '', telefono: '', servicio: p.servicios[0]?.nombre || '', fecha: TK.hoyISO(), hora: '', monto: '', direccion: '', nota: '', estado: 'pendiente' }, original || {}, limpiar(prellenado));
  const nombres = p.servicios.map(s => s.nombre);
  if (x.servicio && !nombres.includes(x.servicio)) nombres.push(x.servicio);
  const m = modal(`
    <h2>${original ? '✏️ Editar pedido' : '📅 Nuevo pedido'}</h2>
    ${prellenado ? '<div class="alerta">🎤 Lo llené con lo que dijo. Revise y corrija.</div>' : ''}
    <label class="campo">Cliente<input name="cliente" value="${esc(x.cliente)}" placeholder="Señora Ana"></label>
    <label class="campo">Servicio<select name="servicio">${nombres.map(n => `<option ${n === x.servicio ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    <div class="fila">
      <label class="campo">Día<input type="date" name="fecha" value="${esc(x.fecha)}"></label>
      <label class="campo">Hora<input type="time" name="hora" value="${esc(x.hora)}"></label>
    </div>
    <div class="fila">
      <label class="campo">Cobro (S/)<input type="number" inputmode="decimal" name="monto" value="${esc(x.monto)}"></label>
      <label class="campo">Estado<select name="estado">
        <option value="pendiente">⏳ Pendiente</option><option value="hecho">✔️ Hecho</option><option value="pagado">💰 Pagado</option></select></label>
    </div>
    <label class="campo">Celular del cliente (opcional)<input name="telefono" inputmode="tel" value="${esc(x.telefono)}"></label>
    <label class="campo">Dirección (opcional)<input name="direccion" value="${esc(x.direccion)}"></label>
    <label class="campo">Nota (opcional)<input name="nota" value="${esc(x.nota)}"></label>
    <div class="acciones dos"><button class="btn borde" data-x>Cancelar</button><button class="btn verde" data-ok>✅ Confirmar</button></div>`);
  const q = n => m.querySelector(`[name=${n}]`);
  q('estado').value = x.estado;
  if (!x.monto) { const s = p.servicios.find(s => s.nombre === x.servicio); if (s) q('monto').value = s.precio; }
  q('servicio').onchange = () => { const s = p.servicios.find(s => s.nombre === q('servicio').value); if (s) q('monto').value = s.precio; };
  m.querySelector('[data-x]').onclick = m.cerrar;
  m.querySelector('[data-ok]').onclick = async () => {
    const nuevo = { id: x.id || TK.uid() };
    ['cliente', 'telefono', 'servicio', 'fecha', 'hora', 'direccion', 'nota', 'estado'].forEach(k => nuevo[k] = q(k).value.trim());
    nuevo.monto = Number(q('monto').value) || 0;
    if (!nuevo.cliente) nuevo.cliente = 'Cliente';
    const i = p.pedidos.findIndex(y => y.id === nuevo.id);
    if (i >= 0) p.pedidos[i] = nuevo; else p.pedidos.push(nuevo);
    m.cerrar();
    await guardar(false);
    ir('pedidos'); aviso('✅ Pedido guardado');
    hablar(`Listo. Anoté a ${nuevo.cliente}, el ${nuevo.fecha.split('-').reverse().slice(0, 2).join(' del ')}, ${nuevo.monto} soles.`);
  };
}

// ============================================================
//  MI QR
// ============================================================
function urlCliente() {
  return new URL('cliente.html?e=' + encodeURIComponent(perfil().id), location.href).href;
}
let qrDataUrl = '';
function pintarQR() {
  const url = urlCliente();
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  qrDataUrl = qr.createDataURL(10, 2);
  $('#qr').innerHTML = `<img src="${qrDataUrl}" alt="QR">`;
  $('#url-cliente').textContent = url;
  $('#abrir-pagina').href = url;
  const local = location.protocol === 'file:' || /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  const avisos = [];
  if (local) avisos.push('⚠️ Está abriendo la app desde su computadora. Este QR solo funcionará en otros celulares cuando publique la app (vea LEEME.md).');
  if (!window.FIREBASE_CONFIG) avisos.push('⚠️ Falta conectar Firebase: en otros celulares se verán los datos de ejemplo y no sus cambios.');
  $('#aviso-qr').innerHTML = avisos.map(a => `<div class="alerta">${a}</div>`).join('');
}
$('#descargar-qr').onclick = () => {
  const a = document.createElement('a'); a.href = qrDataUrl; a.download = `qr-${perfil().id}.gif`; a.click();
};
$('#imprimir-cartel').onclick = () => {
  const p = perfil();
  $('#cartel').innerHTML = `<h1>${esc(p.nombre)}</h1><h2>${ICONO[p.rubro] || ''} ${esc(TK.T.es[p.rubro])}</h2>
    <img src="${qrDataUrl}" alt=""><p><b>Escanea · Scan me · Qhaway</b></p>
    <p>🇵🇪 🇬🇧 🌄 🇧🇷 🇫🇷 🇩🇪</p><p>WhatsApp: +${esc(p.whatsapp)}</p>`;
  print();
};
$('#compartir-wa').onclick = () => {
  const p = perfil();
  open('https://wa.me/?text=' + encodeURIComponent(`Hola, soy ${p.nombre}. Mira mis servicios y precios aquí: ${urlCliente()}`));
};

// ============================================================
//  AJUSTES
// ============================================================
function pintarAjustes() {
  const p = perfil(), a = db.ajustes;
  $('#a-perfil').innerHTML = Object.values(db.perfiles).map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.nombre)} (${esc(x.rubro)})</option>`).join('');
  $('#a-nombre').value = p.nombre; $('#a-rubro').value = p.rubro; $('#a-whatsapp').value = p.whatsapp;
  $('#a-zona').value = p.zona; $('#a-lema').value = p.lema; $('#a-pago').value = p.pago || '';
  $('#a-opiniones').value = (p.opiniones || []).join('\n');
  previa('#a-foto-previa', p.foto); previa('#a-pagoqr-previa', p.pagoQr);
  $('#a-groq').value = a.groqKeys.join('\n'); $('#a-gemini').value = a.geminiKeys.join('\n');
  $('#a-m-whisper').value = a.groqWhisper; $('#a-m-chat').value = a.groqChat; $('#a-m-gemini').value = a.geminiModel;
  $('#a-voz').checked = a.mostrarVoz; $('#a-hablar').checked = a.hablarRespuestas;
  $('#estado-ia').innerHTML = TK.ai.hayIA()
    ? `✅ ${a.groqKeys.length} clave(s) Groq · ${a.geminiKeys.length} clave(s) Gemini`
    : '🟡 Sin claves: la voz usa el reconocimiento de Chrome y no se traduce automático.';
  $('#estado-fb').textContent = TK.fb.listo ? '✅ Conectado a Firebase: su página se actualiza sola.'
    : window.FIREBASE_CONFIG ? '❌ Firebase no conectó: ' + (TK.fb.error || 'revise la configuración')
    : '🟡 Sin Firebase: los datos se guardan solo en este navegador. Vea LEEME.md para conectarlo gratis.';
}
function previa(sel, src) { const im = $(sel); im.src = src || ''; im.classList.toggle('oculto', !src); }

$('#a-perfil').onchange = e => { db.activa = e.target.value; guardar(false); pintar(); aviso('Ahora es ' + perfil().nombre); };
$('#a-foto').onchange = async e => { if (e.target.files[0]) { perfil().foto = await TK.achicarFoto(e.target.files[0], 300); previa('#a-foto-previa', perfil().foto); } };
$('#a-pagoqr').onchange = async e => { if (e.target.files[0]) { perfil().pagoQr = await TK.achicarFoto(e.target.files[0], 600, 0.8); previa('#a-pagoqr-previa', perfil().pagoQr); } };
$('#a-guardar').onclick = async () => {
  const p = perfil();
  const lemaAntes = p.lema;
  p.nombre = $('#a-nombre').value.trim() || p.nombre; p.rubro = $('#a-rubro').value;
  p.whatsapp = $('#a-whatsapp').value.replace(/\D/g, ''); p.zona = $('#a-zona').value.trim();
  p.lema = $('#a-lema').value.trim(); p.pago = $('#a-pago').value;
  p.opiniones = $('#a-opiniones').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (p.whatsapp && !p.whatsapp.startsWith('51') && p.whatsapp.length === 9) p.whatsapp = '51' + p.whatsapp;
  await guardar(); pintar(); aviso('✅ Guardado');
  if (p.lema !== lemaAntes) {
    p.lemaTr = {};
    if (TK.ai.hayIA()) try {
      const r = await TK.ai.traducir({ lema: p.lema });
      p.lemaTr = r.lema || {}; await guardar(); aviso('🌍 Frase traducida');
    } catch (e) { console.warn(e); }
  }
};
$('#a-nueva').onclick = () => {
  const m = modal(`<h2>➕ Nueva emprendedora</h2><label class="campo">Nombre<input name="n" placeholder="Elena Huamán"></label>
    <div class="acciones dos"><button class="btn borde" data-x>Cancelar</button><button class="btn verde" data-ok>✅ Crear</button></div>`);
  m.querySelector('[data-x]').onclick = m.cerrar;
  m.querySelector('[data-ok]').onclick = () => {
    const nombre = m.querySelector('[name=n]').value.trim(); if (!nombre) return;
    let id = nombre.split(' ')[0].toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '') || 'emp';
    while (db.perfiles[id]) id += Math.floor(Math.random() * 9);
    db.perfiles[id] = { id, nombre, rubro: 'limpieza', whatsapp: '', zona: 'Cusco', lema: '', lemaTr: {}, foto: '', pago: 'Yape', pagoQr: '', opiniones: [], servicios: [], pedidos: [] };
    db.activa = id; m.cerrar(); guardar(); pintar(); aviso('Creada. Complete sus datos.');
  };
};
const lineas = s => s.split(/[\n,]/).map(x => x.trim()).filter(Boolean);
$('#a-guardar-ia').onclick = () => {
  const a = db.ajustes;
  a.groqKeys = lineas($('#a-groq').value); a.geminiKeys = lineas($('#a-gemini').value);
  a.groqWhisper = $('#a-m-whisper').value.trim() || a.groqWhisper;
  a.groqChat = $('#a-m-chat').value.trim() || a.groqChat;
  a.geminiModel = $('#a-m-gemini').value.trim() || a.geminiModel;
  a.mostrarVoz = $('#a-voz').checked; a.hablarRespuestas = $('#a-hablar').checked;
  guardar(false); pintar(); aviso('✅ Guardado');
};
$('#a-probar').onclick = async () => {
  $('#a-guardar-ia').click();
  $('#estado-ia').textContent = 'Probando…';
  const res = [];
  for (const [i, k] of db.ajustes.groqKeys.entries()) res.push(`Groq #${i + 1}: ${(await TK.ai.probar('groq', k)) ? '✅' : '❌'}`);
  for (const [i, k] of db.ajustes.geminiKeys.entries()) res.push(`Gemini #${i + 1}: ${(await TK.ai.probar('gemini', k)) ? '✅' : '❌'}`);
  $('#estado-ia').textContent = res.join(' · ') || 'No hay claves para probar.';
};
$('#a-publicar').onclick = async () => {
  if (!TK.fb.listo) return aviso('Primero conecte Firebase (vea LEEME.md).', 3500);
  try { await TK.publicar(perfil()); aviso('☁️ Publicado'); } catch (e) { aviso('Error: ' + e.message, 4000); }
};
$('#a-exportar').onclick = () => {
  const copia = JSON.parse(JSON.stringify(db));
  copia.ajustes.groqKeys = []; copia.ajustes.geminiKeys = []; // las claves no se guardan en la copia
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json' }));
  a.download = `tikay-copia-${TK.hoyISO()}.json`; a.click();
};
$('#a-importar').onchange = async e => {
  try {
    const nuevo = JSON.parse(await e.target.files[0].text());
    if (!nuevo.perfiles) throw new Error('archivo no válido');
    db.perfiles = nuevo.perfiles; db.activa = nuevo.activa;
    await guardar(); pintar(); aviso('✅ Copia cargada');
  } catch (err) { aviso('No se pudo cargar: ' + err.message); }
};
$('#a-reiniciar').onclick = async () => {
  if (!(await confirmar('¿Volver a los datos de ejemplo? Se borrarán sus cambios.', 'Sí, reiniciar'))) return;
  const claves = { g: db.ajustes.groqKeys, m: db.ajustes.geminiKeys };
  localStorage.removeItem('tikay_servicios_v1');
  const limpio = TK.cargar(); limpio.ajustes.groqKeys = claves.g; limpio.ajustes.geminiKeys = claves.m;
  TK.guardarLocal(limpio); location.reload();
};

// ============================================================
//  BOTÓN DE VOZ (mantener presionado para hablar)
// ============================================================
const btnVoz = $('#btn-voz');
let grabadora = null, trozos = [], reconocedor = null, textoVivo = '', inicioToque = 0, activo = false;

function estadoVoz(modo, texto) {
  btnVoz.classList.remove('grabando', 'pensando');
  if (modo) btnVoz.classList.add(modo);
  $('#txt-voz').textContent = texto || 'Mantén presionado y habla';
  btnVoz.querySelector('.mic').textContent = modo === 'pensando' ? '⏳' : modo === 'grabando' ? '🔴' : '🎤';
}

async function empezar(e) {
  e.preventDefault();
  if (activo || btnVoz.classList.contains('pensando')) return;
  activo = true; inicioToque = Date.now(); textoVivo = '';
  speechSynthesis?.cancel();
  estadoVoz('grabando', 'Escuchando… suelta para terminar');
  $('#escuchado').textContent = '';
  if (TK.ai.hayIA() && window.MediaRecorder && navigator.mediaDevices) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      trozos = [];
      grabadora = new MediaRecorder(stream);
      grabadora.ondataavailable = ev => ev.data.size && trozos.push(ev.data);
      grabadora.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        if (Date.now() - inicioToque < 600) { estadoVoz(); return aviso('Mantén presionado mientras hablas'); }
        estadoVoz('pensando', 'Entendiendo…');
        try {
          const texto = await TK.ai.transcribir(new Blob(trozos, { type: grabadora.mimeType || 'audio/webm' }));
          await procesar(texto);
        } catch (err) { console.warn(err); aviso('No entendí. Intente otra vez.', 3000); hablar('No le entendí, intente otra vez.'); }
        estadoVoz();
      };
      grabadora.start();
      if (!activo) grabadora.stop(); // soltó antes de que abriera el micrófono
      return;
    } catch (err) { console.warn('Micrófono:', err); }
  }
  // Sin claves: reconocimiento de voz de Chrome (gratis)
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { activo = false; estadoVoz(); return aviso('Este navegador no reconoce voz. Use Chrome o ponga una clave de Groq en Ajustes.', 4000); }
  reconocedor = new SR();
  reconocedor.lang = 'es-PE'; reconocedor.interimResults = true; reconocedor.continuous = true;
  reconocedor.onresult = ev => {
    textoVivo = [...ev.results].map(r => r[0].transcript).join(' ');
    $('#escuchado').textContent = '«' + textoVivo + '»';
  };
  reconocedor.onerror = ev => console.warn('Voz:', ev.error);
  reconocedor.onend = async () => {
    reconocedor = null;
    if (!textoVivo.trim()) { estadoVoz(); return aviso('No escuché nada. Mantén presionado mientras hablas.', 3000); }
    estadoVoz('pensando', 'Entendiendo…');
    try { await procesar(textoVivo); } catch (err) { console.warn(err); aviso('No entendí. Intente otra vez.'); }
    estadoVoz();
  };
  reconocedor.start();
  if (!activo) reconocedor.stop();
}
function soltar(e) {
  if (!activo) return;
  e && e.preventDefault();
  activo = false;
  if (grabadora && grabadora.state === 'recording') grabadora.stop();
  if (reconocedor) setTimeout(() => reconocedor && reconocedor.stop(), 300); // deja terminar la última palabra
}
btnVoz.addEventListener('pointerdown', empezar);
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btnVoz.addEventListener(ev, soltar));
btnVoz.addEventListener('contextmenu', e => e.preventDefault());

// Qué hacer con lo que dijo
async function procesar(texto) {
  $('#escuchado').textContent = '«' + texto + '»';
  const p = perfil();
  let r;
  try { r = await TK.ai.interpretar(texto, p); }
  catch (e) { console.warn('IA falló, uso reglas simples:', e); r = reglasSimples(texto, p); }
  const buscarServ = s => s && (p.servicios.find(x => x.id === s.id) || p.servicios.find(x => x.nombre.toLowerCase() === (s.nombre || '').toLowerCase()));
  switch (r.accion) {
    case 'agregar_servicio': formServicio(null, r.servicio); break;
    case 'editar_servicio': { const s = buscarServ(r.servicio); s ? formServicio(s, Object.assign({}, r.servicio, { id: s.id })) : formServicio(null, r.servicio); break; }
    case 'eliminar_servicio': { const s = buscarServ(r.servicio); if (s) eliminarServicio(s); else aviso('No encontré ese servicio'); break; }
    case 'agregar_pedido': ir('pedidos'); formPedido(null, r.pedido); break;
    case 'editar_pedido': { const x = p.pedidos.find(y => y.id === r.pedido?.id); ir('pedidos'); x ? formPedido(x, r.pedido) : formPedido(null, r.pedido); break; }
    default: aviso(r.respuesta || TK.resumenVoz(p), 5000);
  }
  hablar(r.respuesta || (r.accion === 'consulta' ? TK.resumenVoz(p) : 'Revise y toque Confirmar.'));
}

// ============================================================
//  Inicio
// ============================================================
pintar();
TK.iniciarFirebase(true).then(ok => {
  if (ok) { guardar(); if (vista === 'ajustes') pintar(); }
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
