// ============================================================
//  cliente.js — lo que ve el cliente al escanear el QR
//  cliente.html?e=rosa   (opcional: &lang=en)
// ============================================================
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = TK.ic;
const NOMBRE_IDIOMA_ES = { es: 'castellano', en: 'inglés', qu: 'quechua', pt: 'portugués', fr: 'francés', de: 'alemán' };

const id = new URLSearchParams(location.search).get('e') || 'rosa';
let lang = 'es';
let p = null;

const t = k => (TK.T[lang] && TK.T[lang][k]) || TK.T.es[k];
const trServ = (s, campo) => (lang !== 'es' && s.tr && s.tr[lang] && s.tr[lang][campo]) || s[campo];
const trPerfil = campo => (lang !== 'es' && p[campo + 'Tr'] && p[campo + 'Tr'][lang]) || p[campo];
const waBase = () => `https://wa.me/${p.whatsapp}?text=`;

function pintarIdiomas() {
  $('#ic-idioma').innerHTML = IC('globe');
  $('#idioma').innerHTML = TK.IDIOMAS.map(i => `<option value="${i.code}" ${i.code === lang ? 'selected' : ''}>${i.nombre}</option>`).join('');
  $('#idioma').onchange = e => {
    lang = e.target.value; localStorage.setItem('tikay_lang', lang);
    window.speechSynthesis && speechSynthesis.cancel(); pintar();
  };
}

function precioHTML(s) {
  if (p.mostrarPrecios === false) return `<div class="precio" style="font-size:1rem">${t('consultar')}</div>`;
  return `<div class="precio">S/ ${esc(s.precio)} <small>${t('u')[s.unidad] || esc(s.unidad)}</small></div>`;
}

function pintar() {
  document.documentElement.lang = lang;
  if (!p) { $('#pagina').innerHTML = `<p style="text-align:center;padding:60px">${t('noEncontrado')}</p>`; return; }
  TK.aplicarTema(p.tema);
  $('#marca').innerHTML = `${TK.icRubro(p.rubro)} ${esc(p.nombre)}`;
  const contactoMsg = encodeURIComponent(`Hola ${p.nombre.split(' ')[0]}, vi tu página Tikay Clean y tengo una consulta.` + (lang !== 'es' ? ` (Hablo ${NOMBRE_IDIOMA_ES[lang]})` : ''));
  const diasTxt = s => (s.dias || []).map(d => t('d')[d] || d).join(' · ');
  const titulo = trPerfil('titulo') || t(p.rubro);
  const pagoTxt = [p.pago, p.efectivo !== false ? t('efectivo') : ''].filter(Boolean);

  $('#pagina').innerHTML = `
    <section class="portada"><div class="dentro">
      <div class="imagen" ${p.portada ? `style="background-image:url('${p.portada}')"` : ''}>${p.portada ? '' : TK.icRubro(p.rubro)}</div>
      <div class="texto">
        <div class="rubro">${esc(t(p.rubro))}</div>
        <h1>${esc(titulo)}</h1>
        ${p.lema ? `<p>${esc(trPerfil('lema'))}</p>` : ''}
        <div class="datos">
          <span>${IC('user')} ${esc(p.nombre)}</span>
          ${p.zona ? `<span>${IC('pin')} ${esc(p.zona)}</span>` : ''}
          ${p.horario ? `<span>${IC('clock')} ${esc(p.horario)}</span>` : ''}
        </div>
        <div class="botones">
          <a class="btn claro" href="#servicios">${t('verServicios')} ${IC('arrow')}</a>
          <a class="btn fantasma" href="${waBase()}${contactoMsg}" target="_blank" rel="noopener">${IC('chat')} ${t('contacto')}</a>
          <button class="btn fantasma" id="escuchar" aria-label="${t('escuchar')}">${IC('volume')}</button>
        </div>
      </div>
    </div></section>

    <section class="bloque" id="servicios">
      <h2>${t('servicios')}</h2>
      <p class="muted">${t('serviciosSub')}</p>
      <div class="lista tres">
        ${p.servicios.map(s => `
          <article class="servicio">
            ${s.foto ? `<img class="foto-serv" src="${s.foto}" alt="" loading="lazy">` : ''}
            <div class="cuerpo">
              ${s.foto ? '' : `<div class="insignia">${TK.icRubro(p.rubro)}</div>`}
              <h3>${esc(trServ(s, 'nombre'))}</h3>
              ${s.incluye ? `<p class="desc">${esc(trServ(s, 'incluye'))}</p>` : ''}
              ${s.dias && s.dias.length ? `<p class="desc" style="font-size:.85rem">${IC('calendar')} ${diasTxt(s)}</p>` : ''}
              ${precioHTML(s)}
              <div class="pie-serv">
                <span class="muted" style="font-size:.85rem">${esc(s.zona || '')}</span>
                <button class="btn primario" data-reservar="${s.id}">${t('reservarCorto')} ${IC('arrow')}</button>
              </div>
            </div>
          </article>`).join('')}
      </div>
    </section>

    ${p.mostrarPasos !== false ? `
    <section class="bloque">
      <h2>${t('comoReservar')}</h2>
      <div class="pasos">
        <div class="paso"><b>1</b><div>${t('paso1')}</div></div>
        <div class="paso"><b>2</b><div>${t('paso2')}</div></div>
        <div class="paso"><b>3</b><div>${t('paso3')}</div></div>
      </div>
    </section>` : ''}

    ${p.pago || p.efectivo !== false ? `
    <section class="bloque">
      <h2>${t('pagar')}</h2>
      <div class="pago">
        ${p.pagoQr ? `<img src="${p.pagoQr}" alt="QR ${esc(p.pago)}">` : ''}
        <div>
          ${p.pago ? `<p style="margin-top:0"><b>${IC('wallet')} ${esc(p.pago)}</b><br><span class="muted">${p.pagoQr ? t('escanea') + ' ' + esc(p.pago) : '+' + esc(p.whatsapp)}</span></p>` : ''}
          ${p.efectivo !== false ? `<p style="margin-bottom:0">${IC('card')} ${t('efectivo')}</p>` : ''}
        </div>
      </div>
    </section>` : ''}

    ${p.mostrarOpiniones !== false && (p.opiniones || []).length ? `
    <section class="bloque">
      <h2>${t('opiniones')}</h2>
      <div class="lista">${p.opiniones.map(o => {
        const [quien, ...resto] = o.split(':');
        const texto = resto.length ? resto.join(':').trim() : o;
        return `<div class="opinion"><div class="estrellas">${IC('star').repeat(5)}</div>
          <div>“${esc(texto)}”</div>${resto.length ? `<div class="muted" style="margin-top:6px">— ${esc(quien.trim())}</div>` : ''}</div>`;
      }).join('')}</div>
    </section>` : ''}

    <section class="bloque">
      <div class="contacto">
        <div><h2>${t('contacto')}</h2><p>${t('contactoTxt')}</p></div>
        <a class="btn claro" href="${waBase()}${contactoMsg}" target="_blank" rel="noopener">${IC('chat')} ${t('contacto')}</a>
      </div>
    </section>

    <div class="pie">${esc(p.nombre)} · <img class="logo-img" src="img/logo.svg" alt=""> ${t('hecho')}</div>
    <a class="flotante" href="${waBase()}${contactoMsg}" target="_blank" rel="noopener">${IC('chat')} ${t('consultas')}</a>`;

  document.querySelectorAll('[data-reservar]').forEach(b => b.onclick = () => reservar(p.servicios.find(s => s.id === b.dataset.reservar)));
  $('#escuchar').onclick = escuchar;
  pintarIdiomas();
}

// Lee la página en voz alta en el idioma elegido (para quien no lee bien)
function escuchar() {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const voz = TK.IDIOMAS.find(i => i.code === lang).voz;
  const lv = lang === 'qu' ? 'es' : lang; // no hay voz quechua: se lee en castellano
  const tt = k => TK.T[lv][k];
  const partes = [p.nombre + '. ' + tt(p.rubro) + '.', lang === 'qu' ? p.lema : trPerfil('lema')];
  p.servicios.forEach(s => {
    const nom = lang === 'qu' ? s.nombre : trServ(s, 'nombre');
    partes.push(p.mostrarPrecios === false ? nom + '.' : `${nom}: ${s.precio} soles ${tt('u')[s.unidad] || ''}.`);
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
    <h2>${esc(trServ(s, 'nombre'))}</h2>
    ${precioHTML(s)}
    <label class="campo">${t('elegirDia')}<input type="date" id="r-fecha" min="${TK.hoyISO()}" value="${TK.hoyISO(manana)}"></label>
    <label class="campo">${t('hora')}<input type="time" id="r-hora"></label>
    <label class="campo">${t('direccion')}<input id="r-dir"></label>
    <div class="acciones dos"><button class="btn" data-x>${t('cancelar')}</button><button class="btn verde" data-ok>${IC('chat')} ${t('enviar')}</button></div>
  </div>`;
  f.onclick = e => { if (e.target === f) f.remove(); };
  f.querySelector('[data-x]').onclick = () => f.remove();
  f.querySelector('[data-ok]').onclick = () => {
    const fecha = f.querySelector('#r-fecha').value, hora = f.querySelector('#r-hora').value, dir = f.querySelector('#r-dir').value.trim();
    const d = fecha ? new Date(fecha + 'T12:00:00') : null;
    const diaTxt = d ? `${TK.DIAS[(d.getDay() + 6) % 7]} ${fecha.split('-').reverse().join('/')}` : '';
    const msg = [
      `Hola ${p.nombre.split(' ')[0]}, vi tu página Tikay Clean.`,
      `Quiero reservar: *${s.nombre}* (S/ ${s.precio} por ${s.unidad}).`,
      diaTxt ? `Día: ${diaTxt}${hora ? ' a las ' + hora : ''}` : '',
      dir ? `Dirección: ${dir}` : '',
      lang !== 'es' ? `(El cliente habla ${NOMBRE_IDIOMA_ES[lang]})` : ''
    ].filter(Boolean).join('\n');
    location.href = waBase() + encodeURIComponent(msg);
    f.remove();
  };
  document.body.appendChild(f);
}

// ---------- inicio ----------
(async () => {
  lang = TK.idiomaInicial();
  pintarIdiomas();
  try {
    await TK.iniciarFirebase(false);
    p = await TK.leerPublico(id);
  } catch (e) {
    console.warn(e);
    const local = TK.cargar().perfiles[id];
    p = local ? TK.perfilPublico(local) : null;
  }
  if (p) {
    p = TK.normalizarPerfil(p);
    document.title = p.nombre + ' · ' + t(p.rubro);
    if (!new URLSearchParams(location.search).get('lang') && !localStorage.getItem('tikay_lang') && p.idiomaInicial) lang = p.idiomaInicial;
  }
  pintar();
})();
