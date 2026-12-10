// ============================================================
//  ai.js — voz e IA gratis (Groq y Gemini, nivel gratuito)
//  - Varias claves: si una falla o se acaba la cuota, usa la siguiente.
//  - Sin claves: usa el reconocimiento de voz de Chrome y reglas simples.
//  - Solo se llama desde el panel de la emprendedora, nunca desde la
//    página pública, así las claves no quedan expuestas.
// ============================================================
window.TK = window.TK || {};

TK.ai = {
  db: null, // se asigna desde admin.js
  ultimoError: '',

  get aj() { return this.db.ajustes; },
  hayGroq() { return this.aj.groqKeys.length > 0; },
  hayGemini() { return this.aj.geminiKeys.length > 0; },
  hayIA() { return this.hayGroq() || this.hayGemini(); },

  // Prueba cada clave en orden, empezando por la última que funcionó.
  async conClaves(tipo, fn) {
    const lista = tipo === 'groq' ? this.aj.groqKeys : this.aj.geminiKeys;
    const memo = 'tikay_ok_' + tipo;
    const inicio = Number(localStorage.getItem(memo) || 0) % Math.max(lista.length, 1);
    let ultimo;
    for (let i = 0; i < lista.length; i++) {
      const idx = (inicio + i) % lista.length;
      try {
        const r = await fn(lista[idx]);
        localStorage.setItem(memo, idx);
        return r;
      } catch (e) {
        ultimo = e;
        console.warn(`${tipo} clave #${idx + 1} falló:`, e.message);
      }
    }
    throw ultimo || new Error('Sin claves de ' + tipo);
  },

  async fetchJSON(url, opts) {
    const r = await fetch(url, opts);
    if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
    return r.json();
  },

  // ---------- Voz a texto ----------
  async transcribir(blob) {
    const errores = [];
    if (this.hayGroq()) {
      try {
        return await this.conClaves('groq', async key => {
          const fd = new FormData();
          fd.append('file', blob, 'audio.webm');
          fd.append('model', this.aj.groqWhisper);
          fd.append('language', 'es');
          const j = await this.fetchJSON('https://api.groq.com/openai/v1/audio/transcriptions', {
            method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: fd
          });
          return j.text;
        });
      } catch (e) { errores.push('Groq: ' + e.message); }
    }
    if (this.hayGemini()) {
      try {
        const b64 = await blobABase64(blob);
        return await this.conClaves('gemini', key => this.gemini(key, [
          { text: 'Transcribe exactamente lo que dice este audio (castellano o quechua). Responde solo con el texto.' },
          { inlineData: { mimeType: (blob.type || 'audio/webm').split(';')[0], data: b64 } }
        ], false));
      } catch (e) { errores.push('Gemini: ' + e.message); }
    }
    this.ultimoError = errores.join(' | ');
    throw new Error('No se pudo transcribir. ' + this.ultimoError);
  },

  async gemini(key, parts, json = true) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.aj.geminiModel}:generateContent?key=${encodeURIComponent(key)}`;
    const body = { contents: [{ role: 'user', parts }] };
    if (json) body.generationConfig = { responseMimeType: 'application/json', temperature: 0.2 };
    const j = await this.fetchJSON(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return j.candidates[0].content.parts.map(p => p.text || '').join('').trim();
  },

  // ---------- Chat que devuelve JSON (Groq y, si falla, Gemini) ----------
  async json(sistema, usuario) {
    const errores = [];
    if (this.hayGroq()) {
      try {
        const txt = await this.conClaves('groq', async key => {
          const j = await this.fetchJSON('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: this.aj.groqChat, temperature: 0.2,
              response_format: { type: 'json_object' },
              messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }]
            })
          });
          return j.choices[0].message.content;
        });
        return JSON.parse(txt);
      } catch (e) { errores.push('Groq: ' + e.message); }
    }
    if (this.hayGemini()) {
      try {
        const txt = await this.conClaves('gemini', key => this.gemini(key, [{ text: sistema + '\n\n' + usuario }]));
        return JSON.parse(txt.replace(/^```json|```$/g, ''));
      } catch (e) { errores.push('Gemini: ' + e.message); }
    }
    this.ultimoError = errores.join(' | ');
    throw new Error(this.ultimoError || 'Sin claves de IA');
  },

  // ---------- Entender lo que dijo ----------
  async interpretar(texto, perfil) {
    if (!this.hayIA()) return reglasSimples(texto, perfil);
    const hoy = new Date();
    const sistema = `Eres el asistente de ${perfil.nombre}, emprendedora de Cusco (Perú) que ofrece servicios de ${perfil.rubro}.
Hoy es ${TK.DIAS[(hoy.getDay() + 6) % 7]} ${TK.hoyISO(hoy)}. Ella habla en castellano sencillo o en quechua.
Sus servicios: ${JSON.stringify(perfil.servicios.map(s => ({ id: s.id, nombre: s.nombre, precio: s.precio, unidad: s.unidad })))}
Sus pedidos: ${JSON.stringify(perfil.pedidos.map(p => ({ id: p.id, cliente: p.cliente, fecha: p.fecha, hora: p.hora, servicio: p.servicio, monto: p.monto, estado: p.estado })))}
Convierte lo que dice en JSON con esta forma exacta:
{"accion":"agregar_servicio|editar_servicio|eliminar_servicio|agregar_pedido|editar_pedido|marcar_pagado|eliminar_pedido|navegar|abrir_pagina|compartir_qr|imprimir_cartel|cerrar_sesion|ayuda|consulta",
 "vista":"servicios|pedidos|qr|ajustes (solo si accion es navegar o consulta)",
 "servicio":{"id":"id existente si edita o elimina","nombre":"","precio":0,"unidad":"${TK.UNIDADES.join('|')}","incluye":"","dias":["lunes"],"zona":""},
 "pedido":{"id":"id existente si edita","cliente":"","telefono":"","fecha":"AAAA-MM-DD","hora":"HH:MM","servicio":"nombre del servicio","monto":0,"direccion":"","nota":"","estado":"pendiente|hecho|pagado"},
 "respuesta":"frase corta, cálida y simple en castellano para leérsela en voz alta"}
Reglas: "salir/cerrar sesión/salir de la aplicación" = cerrar_sesion. "ver/abre/muéstrame mis pedidos, mi agenda" = navegar con vista pedidos; "mis servicios" = navegar servicios; "mi QR/código" = navegar qr; "ajustes/configuración" = navegar ajustes. "abre mi página" = abrir_pagina. "comparte mi QR/página" = compartir_qr. "imprime mi cartel" = imprimir_cartel. "ya me pagó X / X ya pagó" = marcar_pagado con el id del pedido. "cancela/borra el pedido de X" = eliminar_pedido con su id. "qué puedo decir/ayuda" = ayuda. Preguntas sobre pedidos o ganancias = consulta con vista pedidos. "tengo pedido/cita/trabajo/reserva" = agregar_pedido. "agrega/nuevo servicio/ofrezco" = agregar_servicio. Si no dice el monto del pedido, usa el precio del servicio. Fechas relativas (sábado, mañana) conviértelas a fecha real futura. Días siempre en minúscula y con tilde. En consulta, responde con datos de sus pedidos (cuántos, cuánto ganó, qué tiene mañana). Deja vacío lo que no dijo.`;
    return this.json(sistema, texto);
  },

  // ---------- Traducir textos a todos los idiomas ----------
  // entrada: {clave: 'texto en castellano'}  salida: {clave: {en:'',qu:'',...}}
  async traducir(textos) {
    if (!this.hayIA()) return null;
    const idiomas = 'en (inglés), qu (quechua cusqueño), pt (portugués), fr (francés), de (alemán)';
    const sistema = `Traduce textos cortos de un catálogo de servicios de limpieza y cocina en Cusco, para turistas. Idiomas: ${idiomas}. Tono simple y amable. Conserva nombres propios y precios. Responde SOLO JSON: {"clave":{"en":"","qu":"","pt":"","fr":"","de":""}}`;
    return this.json(sistema, JSON.stringify(textos));
  },

  // Prueba una clave suelta (para el botón "Probar claves")
  async probar(tipo, key) {
    try {
      if (tipo === 'groq') {
        await this.fetchJSON('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + key } });
      } else {
        await this.gemini(key, [{ text: 'Responde {"ok":true}' }]);
      }
      return true;
    } catch (e) { console.warn(e); return false; }
  }
};

function blobABase64(blob) {
  return new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(blob); });
}

// ---------- Sin IA: reglas simples para que la demo nunca falle ----------
const NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, trescientos: 300 };
function numeros(t) {
  const out = [];
  t.replace(/\d+(?:[.,]\d+)?/g, m => { out.push(parseFloat(m.replace(',', '.'))); return m; });
  if (!out.length) t.split(/\s+/).forEach(w => { if (NUM[w]) out.push(NUM[w]); });
  return out;
}
function sinTilde(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function diasEn(t) {
  const n = sinTilde(t);
  return TK.DIAS.filter(d => n.includes(sinTilde(d)));
}
function fechaDe(t) {
  const n = sinTilde(t), d = new Date();
  if (n.includes('pasado manana')) d.setDate(d.getDate() + 2);
  else if (n.includes('manana')) d.setDate(d.getDate() + 1);
  else if (!n.includes('hoy')) {
    const dia = diasEn(t)[0];
    if (dia) { const obj = (TK.DIAS.indexOf(dia) + 1) % 7; let k = (obj - d.getDay() + 7) % 7; if (k === 0) k = 7; d.setDate(d.getDate() + k); }
  }
  return TK.hoyISO(d);
}
function reglasSimples(texto, perfil) {
  const t = texto.toLowerCase().trim();
  const n = sinTilde(t);
  const nums = numeros(t);
  if (/\b(salir|cerrar sesion|cierra sesion|cerrar la sesion)\b/.test(n)) return { accion: 'cerrar_sesion', respuesta: 'Hasta luego.' };
  if (/ayuda|que puedo decir|que puedo hacer/.test(n)) return { accion: 'ayuda' };
  if (/(ya )?(me )?pago|ya pago|pagado/.test(n) && !/tengo/.test(n)) {
    const x = perfil.pedidos.find(p => p.estado !== 'pagado' && n.includes(sinTilde(p.cliente.toLowerCase().replace(/^se[nñ]ora?\s+|^se[nñ]or\s+/, '')).split(' ')[0]));
    return { accion: 'marcar_pagado', pedido: x ? { id: x.id } : {}, respuesta: x ? `Listo, ${x.cliente} ya pagó.` : 'No encontré ese pedido.' };
  }
  if (/(cancela|borra|elimina).*(pedido|cita)/.test(n)) {
    const x = perfil.pedidos.find(p => n.includes(sinTilde(p.cliente.toLowerCase().replace(/^se[nñ]ora?\s+|^se[nñ]or\s+/, '')).split(' ')[0]));
    return { accion: 'eliminar_pedido', pedido: x ? { id: x.id } : {} };
  }
  if (/(abre|abrir|muestra|ver) mi pagina/.test(n)) return { accion: 'abrir_pagina', respuesta: 'Abriendo su página.' };
  if (/imprim/.test(n)) return { accion: 'imprimir_cartel' };
  if (/compart/.test(n)) return { accion: 'compartir_qr' };
  if (/^(ver|abre|abrir|muestra|muestrame|ir a|ve a|vamos a|mis|mi)\b/.test(n) || /^(pedidos|agenda|servicios|ajustes|configuracion|qr)$/.test(n)) {
    const vista = /pedido|agenda|cita/.test(n) ? 'pedidos' : /servicio/.test(n) ? 'servicios' : /qr|codigo|cartel/.test(n) ? 'qr' : /ajuste|configura|cuenta/.test(n) ? 'ajustes' : '';
    if (vista) return { accion: 'navegar', vista, respuesta: '' };
  }
  if (/pedido|reserva|cita|trabajo el|me (llamo|llamó)|tengo/.test(t)) {
    const mc = t.match(/(?:con\s+)?(?:la\s+|el\s+)?((?:se[nñ]ora|se[nñ]or|don|do[nñ]a)\s+[a-záéíóúñ]+)/) || t.match(/con\s+(?:la\s+|el\s+)?([a-záéíóúñ]+)/);
    const cli = mc ? mc[1] : '';
    const serv = perfil.servicios.find(s => sinTilde(t).includes(sinTilde(s.nombre.toLowerCase().split(' ')[0]))) || perfil.servicios[0];
    const hora = (t.match(/a las (\d{1,2})(?::(\d{2}))?/) || []);
    const ms = t.match(/(\d+(?:[.,]\d+)?)\s*(soles|sol|s\/)/);
    const monto = ms ? parseFloat(ms[1].replace(',', '.')) : numeros(t.replace(/a las \d{1,2}(:\d{2})?/, ''))[0];
    return {
      accion: 'agregar_pedido',
      pedido: {
        cliente: cli.replace(/^./, c => c.toUpperCase()),
        fecha: fechaDe(t), hora: hora[1] ? String(hora[1]).padStart(2, '0') + ':' + (hora[2] || '00') : '',
        servicio: serv ? serv.nombre : '', monto: monto || (serv ? serv.precio : 0), estado: 'pendiente', nota: texto
      },
      respuesta: 'Revise su pedido y toque Confirmar.'
    };
  }
  if (/cu[aá]nto|qu[eé] tengo|cu[aá]ntos/.test(t)) return { accion: 'consulta', vista: 'pedidos', respuesta: TK.resumenVoz(perfil) };
  const unidad = TK.UNIDADES.find(u => sinTilde(t).includes(sinTilde(u))) || 'trabajo';
  const nombre = t.replace(/^(agrega|agregar|añade|añadir|nuevo servicio|ofrezco)\s*/, '').split(/,|\d| a | por | soles/)[0].trim();
  return {
    accion: 'agregar_servicio',
    servicio: { nombre: nombre.replace(/^./, c => c.toUpperCase()), precio: nums[0] || 0, unidad, incluye: '', dias: diasEn(t), zona: '' },
    respuesta: 'Revise su servicio y toque Confirmar.'
  };
}
TK.resumenVoz = function (p) {
  const mes = TK.hoyISO().slice(0, 7);
  const delMes = p.pedidos.filter(x => (x.fecha || '').startsWith(mes));
  const ganado = delMes.filter(x => x.estado !== 'pendiente').reduce((a, x) => a + Number(x.monto || 0), 0);
  const prox = p.pedidos.filter(x => x.fecha >= TK.hoyISO() && x.estado === 'pendiente').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
  return `Este mes tiene ${delMes.length} pedidos y lleva ganado ${ganado} soles.` + (prox ? ` Su próximo trabajo es con ${prox.cliente} el ${prox.fecha.split('-').reverse().slice(0, 2).join(' del ')}.` : '');
};
