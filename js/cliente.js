// ============================================================
//  cliente.js — lo que ve el turista o cliente al escanear el QR
//  cliente.html?e=rosa   (opcional: &lang=en)
// ============================================================
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICONO = { limpieza: '🧹', cocina: '🍲', ambos: '🧹🍲' };
const NOMBRE_IDIOMA_ES = { es: 'castellano', en: 'inglés', qu: 'quechua', pt: 'portugués', fr: 'francés', de: 'alemán' };

const id = new URLSearchParams(location.search).get('e') || 'rosa';
let lang = TK.idiomaInicial();
let p = null;

const t = k => (TK.T[lang] && TK.T[lang][k]) || TK.T.es[k];
const trServ = (s, campo) => (lang !== 'es' && s.tr && s.tr[lang] && s.tr[lang][campo]) || s[campo];
const lema = () => (lang !== 'es' && p.lemaTr && p.lemaTr[lang]) || p.lema;

function pintarIdiomas() {
  $('#idiomas').innerHTML = TK.IDIOMAS.map(i => `<button data-l="${i.code}" class="${i.code === lang ? 'activo' : ''}">${i.bandera} ${i.nombre}</button>`).join('');
  $('#idiomas').querySelectorAll('button').forEach(b => b.onclick = () => {
    lang = b.dataset.l; localStorage.setItem('tikay_lang', lang);
    speechSynthesis?.cancel(); pintarIdiomas(); pintar();
  });
}

function pintar() {
  document.documentElement.lang = lang;
  if (!p) { $('#pagina').innerHTML = `<p style="text-align:center;padding:40px">${t('noEncontrado')}</p>`; return; }
  const dias = s => (s.dias || []).map(d => `<span class="chip">${t('d')[d] || d}</span>`).join('');
  $('#pagina').innerHTML = `
    <section class="heroe">
      ${p.foto ? `<img class="avatar" src="${p.foto}" alt="">` : `<div class="avatar">${ICONO[p.rubro] || '⭐'}</div>`}
      <h1>${esc(p.nombre)}</h1>
      <div class="rubro">${ICONO[p.rubro] || ''} ${t(p.rubro)}</div>
      ${p.zona ? `<div class="muted">📍 ${esc(p.zona)}</div>` : ''}
      ${p.lema ? `<p class="lema">${esc(lema())}</p>` : ''}
      <button class="btn borde" id="escuchar">🔊 ${t('escuchar')}</button>
    </section>

    <h2>${t('servicios')}</h2>
    <div class="lista">
      ${p.servicios.map(s => `
        <article class="servicio">
          ${s.foto ? `<img class="foto-serv" src="${s.foto}" alt="" loading="lazy">` : ''}
          <div class="cuerpo">
            <h3>${esc(trServ(s, 'nombre'))}</h3>
            <div class="precio">S/ ${esc(s.precio)} <small>${t('u')[s.unidad] || esc(s.unidad)}</small></div>
            ${s.incluye ? `<p><b>${t('incluye')}:</b> ${esc(trServ(s, 'incluye'))}</p>` : ''}
            <div class="chips">${dias(s)}</div>
            <div class="acciones"><button class="btn wa grande" data-reservar="${s.id}">💬 ${t('reservar')}</button></div>
          </div>
        </article>`).join('')}
    </div>

    <section class="seccion" style="margin-top:20px;text-align:center">
      <h2>💳 ${t('pagar')}</h2>
      ${p.pagoQr ? `<p>${t('escanea')} <b>${esc(p.pago)}</b></p><img class="pago-qr" src="${p.pagoQr}" alt="QR ${esc(p.pago)}">`
        : p.pago ? `<p><b>${esc(p.pago)}</b>: +${esc(p.whatsapp)}</p>` : ''}
      <p>💵 ${t('efectivo')}</p>
    </section>

    ${(p.opiniones || []).length ? `<h2>⭐ ${t('opiniones')}</h2>
      <div class="lista">${p.opiniones.map(o => `<div class="opinion">“${esc(o)}”</div>`).join('')}</div>` : ''}

    <div class="pie">🌸 ${t('hecho')}</div>`;

  document.querySelectorAll('[data-reservar]').forEach(b => b.onclick = () => reservar(p.servicios.find(s => s.id === b.dataset.reservar)));
  $('#escuchar').onclick = escuchar;
}

// Lee la página en voz alta en el idioma elegido (para quien no lee bien)
function escuchar() {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const voz = TK.IDIOMAS.find(i => i.code === lang).voz;
  const textoLang = lang === 'qu' ? 'es' : lang; // no hay voz quechua: se lee en castellano
  const tt = k => TK.T[textoLang][k];
  const partes = [p.nombre + '. ' + tt(p.rubro) + '.', lang === 'qu' ? p.lema : lema()];
  p.servicios.forEach(s => {
    const nom = lang === 'qu' ? s.nombre : trServ(s, 'nombre');
    partes.push(`${nom}: ${s.precio} soles ${tt('u')[s.unidad] || ''}.`);
  });
  const u = new SpeechSynthesisUtterance(partes.filter(Boolean).join(' '));
  u.lang = voz; u.rate = 0.95;
  speechSynthesis.speak(u);
}

// Reservar: elige día y hora, y abre WhatsApp con el mensaje listo EN CASTELLANO para ella
function reservar(s) {
  const f = document.createElement('div');
  f.className = 'fondo-modal';
  const manana = new Date(); manana.setDate(manana.getDate() + 1);
  f.innerHTML = `<div class="modal">
    <h2>💬 ${esc(trServ(s, 'nombre'))}</h2>
    <div class="precio" style="font-size:1.4em;font-weight:800;color:var(--verde)">S/ ${esc(s.precio)} <small class="muted">${t('u')[s.unidad] || ''}</small></div>
    <label class="campo">${t('elegirDia')}<input type="date" id="r-fecha" min="${TK.hoyISO()}" value="${TK.hoyISO(manana)}"></label>
    <label class="campo">${t('hora')}<input type="time" id="r-hora"></label>
    <label class="campo">${t('direccion')}<input id="r-dir"></label>
    <div class="acciones dos"><button class="btn borde" data-x>${t('cancelar')}</button><button class="btn wa" data-ok>💬 ${t('enviar')}</button></div>
  </div>`;
  f.onclick = e => { if (e.target === f) f.remove(); };
  f.querySelector('[data-x]').onclick = () => f.remove();
  f.querySelector('[data-ok]').onclick = () => {
    const fecha = f.querySelector('#r-fecha').value, hora = f.querySelector('#r-hora').value, dir = f.querySelector('#r-dir').value.trim();
    const d = fecha ? new Date(fecha + 'T12:00:00') : null;
    const diaTxt = d ? `${TK.DIAS[(d.getDay() + 6) % 7]} ${fecha.split('-').reverse().join('/')}` : '';
    const msg = [
      `Hola ${p.nombre.split(' ')[0]} 👋, vi tu página Tikay.`,
      `Quiero reservar: *${s.nombre}* (S/ ${s.precio} por ${s.unidad}).`,
      diaTxt ? `📅 Día: ${diaTxt}${hora ? ' a las ' + hora : ''}` : '',
      dir ? `📍 ${dir}` : '',
      lang !== 'es' ? `(El cliente habla ${NOMBRE_IDIOMA_ES[lang]})` : ''
    ].filter(Boolean).join('\n');
    location.href = `https://wa.me/${p.whatsapp}?text=${encodeURIComponent(msg)}`;
    f.remove();
  };
  $('#modales').appendChild(f);
}

// ---------- inicio ----------
(async () => {
  pintarIdiomas();
  try {
    await TK.iniciarFirebase(false);
    p = await TK.leerPublico(id);
  } catch (e) {
    console.warn(e);
    const local = TK.cargar().perfiles[id];
    p = local ? TK.perfilPublico(local) : null;
  }
  if (p) document.title = p.nombre + ' · Tikay';
  pintar();
})();
