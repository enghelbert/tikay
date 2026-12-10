// ============================================================
//  store.js — datos de la app
//  - Siempre guarda en este navegador (localStorage).
//  - Si hay FIREBASE_CONFIG, publica el perfil (sin pedidos) en
//    Firestore para que la página del cliente lo lea desde el QR.
// ============================================================
window.TK = window.TK || {};

TK.LANGS = ['es', 'en', 'qu', 'pt', 'fr', 'de'];
TK.DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
TK.UNIDADES = ['trabajo', 'hora', 'día', 'plato', 'persona', 'docena'];
TK.uid = () => Math.random().toString(36).slice(2, 9);

// ---------- Datos de ejemplo (todo editable en Ajustes) ----------
TK.ejemplo = function () {
  return {
    activa: 'rosa',
    ajustes: {
      groqKeys: [],
      geminiKeys: [],
      groqChat: 'llama-3.3-70b-versatile',
      groqWhisper: 'whisper-large-v3-turbo',
      geminiModel: 'gemini-2.5-flash',
      mostrarVoz: true,
      hablarRespuestas: true,
      soporteWhatsapp: '',
      registrado: false
    },
    perfiles: {
      rosa: {
        id: 'rosa',
        nombre: 'Rosa Quispe',
        titulo: 'Limpieza de casas con confianza',
        horario: 'Lunes a sábado, 7:00 a 17:00',
        tema: 'marino',
        rubro: 'limpieza',
        whatsapp: '51987654321',
        zona: 'Cusco: Wanchaq, San Sebastián, Centro',
        lema: 'Dejo tu casa limpia y ordenada, con mis propios productos.',
        lemaTr: {
          en: 'I leave your home clean and tidy, with my own supplies.',
          qu: 'Wasiykita ch\'uyata, allichasqata saqini, kikiy hampiykunawan.',
          pt: 'Deixo sua casa limpa e arrumada, com meus próprios produtos.',
          fr: 'Je laisse votre maison propre et rangée, avec mes propres produits.',
          de: 'Ich hinterlasse Ihr Zuhause sauber und ordentlich, mit eigenen Mitteln.'
        },
        foto: '',
        pago: 'Yape',
        pagoQr: '',
        opiniones: [
          'Ana (Wanchaq): Muy cumplida y deja todo impecable.',
          'Lucía (Centro): Puntual y de confianza. La volvería a llamar.'
        ],
        servicios: [
          {
            id: 's1', nombre: 'Limpieza completa de casa', precio: 80, unidad: 'trabajo',
            incluye: 'Pisos, baños, cocina, polvo y ventanas. Hasta 3 dormitorios.',
            dias: ['lunes', 'miércoles', 'viernes', 'sábado'], zona: '', foto: '',
            tr: {
              en: { nombre: 'Full house cleaning', incluye: 'Floors, bathrooms, kitchen, dusting and windows. Up to 3 bedrooms.' },
              qu: { nombre: 'Llapan wasi pichay', incluye: 'Pampa, baño, yanuna wasi, ñut\'u allpa, ventana. Kinsa puñunakama.' },
              pt: { nombre: 'Limpeza completa da casa', incluye: 'Pisos, banheiros, cozinha, poeira e janelas. Até 3 quartos.' },
              fr: { nombre: 'Ménage complet de la maison', incluye: 'Sols, salles de bain, cuisine, poussière et vitres. Jusqu\'à 3 chambres.' },
              de: { nombre: 'Komplette Hausreinigung', incluye: 'Böden, Bäder, Küche, Staub und Fenster. Bis zu 3 Schlafzimmer.' }
            }
          },
          {
            id: 's2', nombre: 'Limpieza por horas', precio: 15, unidad: 'hora',
            incluye: 'Usted elige qué limpiar. Mínimo 3 horas.',
            dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'], zona: '', foto: '',
            tr: {
              en: { nombre: 'Hourly cleaning', incluye: 'You choose what to clean. Minimum 3 hours.' },
              qu: { nombre: 'Hora hina pichay', incluye: 'Qammi akllanki ima pichanata. Kinsa horamanta.' },
              pt: { nombre: 'Limpeza por hora', incluye: 'Você escolhe o que limpar. Mínimo 3 horas.' },
              fr: { nombre: 'Ménage à l\'heure', incluye: 'Vous choisissez quoi nettoyer. Minimum 3 heures.' },
              de: { nombre: 'Reinigung pro Stunde', incluye: 'Sie wählen, was gereinigt wird. Mindestens 3 Stunden.' }
            }
          },
          {
            id: 's3', nombre: 'Lavado y planchado de ropa', precio: 25, unidad: 'docena',
            incluye: 'Lavado a mano o lavadora, secado y planchado.',
            dias: ['martes', 'jueves', 'sábado'], zona: '', foto: '',
            tr: {
              en: { nombre: 'Laundry and ironing', incluye: 'Hand or machine wash, drying and ironing.' },
              qu: { nombre: 'P\'acha t\'aqsay, planchay', incluye: 'Makiwan utaq lavadorawan t\'aqsay, ch\'akichiy, planchay.' },
              pt: { nombre: 'Lavar e passar roupa', incluye: 'Lavagem à mão ou máquina, secagem e passadoria.' },
              fr: { nombre: 'Lavage et repassage', incluye: 'Lavage à la main ou en machine, séchage et repassage.' },
              de: { nombre: 'Wäsche waschen und bügeln', incluye: 'Hand- oder Maschinenwäsche, Trocknen und Bügeln.' }
            }
          }
        ],
        pedidos: [
          { id: 'p1', cliente: 'Señora Ana', telefono: '', servicio: 'Limpieza completa de casa', fecha: '', hora: '09:00', monto: 80, direccion: 'Wanchaq', nota: '', estado: 'pendiente' },
          { id: 'p2', cliente: 'Hostal Inti', telefono: '', servicio: 'Lavado y planchado de ropa', fecha: '', hora: '14:00', monto: 50, direccion: 'Centro', nota: '2 docenas', estado: 'pagado' }
        ]
      },
      juana: {
        id: 'juana',
        nombre: 'Juana Mamani',
        titulo: 'Comida casera cusqueña por encargo',
        horario: 'Todos los días, 8:00 a 20:00',
        tema: 'terracota',
        rubro: 'cocina',
        whatsapp: '51912345678',
        zona: 'Cusco: Santiago, San Jerónimo, Centro',
        lema: 'Comida casera cusqueña para tu familia, oficina o evento.',
        lemaTr: {
          en: 'Homemade Cusco food for your family, office or event.',
          qu: 'Qosqo wasi mikhuy ayllu-ykipaq, llamk\'ana wasiykipaq, raymiykipaq.',
          pt: 'Comida caseira cusquenha para sua família, escritório ou evento.',
          fr: 'Cuisine maison de Cusco pour votre famille, bureau ou événement.',
          de: 'Hausgemachtes Essen aus Cusco für Familie, Büro oder Feier.'
        },
        foto: '',
        pago: 'Plin',
        pagoQr: '',
        opiniones: [
          'Carlos (oficina): Los almuerzos llegan calientes y a tiempo.',
          'Marta: Cocinó para el cumpleaños de mi mamá, todos felices.'
        ],
        servicios: [
          {
            id: 'c1', nombre: 'Almuerzo casero por encargo', precio: 12, unidad: 'plato',
            incluye: 'Sopa, segundo y refresco. Pedido mínimo 5 platos.',
            dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'], zona: '', foto: '',
            tr: {
              en: { nombre: 'Homemade lunch to order', incluye: 'Soup, main dish and drink. Minimum order 5 plates.' },
              qu: { nombre: 'Wasi mikhuy, kamachisqa', incluye: 'Lawa, iskay kaq mikhuy, ukyana. Pichqa platomanta.' },
              pt: { nombre: 'Almoço caseiro por encomenda', incluye: 'Sopa, prato principal e refresco. Mínimo 5 pratos.' },
              fr: { nombre: 'Déjeuner maison sur commande', incluye: 'Soupe, plat principal et boisson. Minimum 5 assiettes.' },
              de: { nombre: 'Hausgemachtes Mittagessen auf Bestellung', incluye: 'Suppe, Hauptgericht und Getränk. Mindestens 5 Teller.' }
            }
          },
          {
            id: 'c2', nombre: 'Cocina para eventos', precio: 18, unidad: 'persona',
            incluye: 'Plato típico (cuy, chiriuchu, adobo) para 20 a 100 personas.',
            dias: ['viernes', 'sábado', 'domingo'], zona: '', foto: '',
            tr: {
              en: { nombre: 'Event catering', incluye: 'Typical dish (guinea pig, chiriuchu, adobo) for 20 to 100 people.' },
              qu: { nombre: 'Raymipaq wayk\'uy', incluye: 'Qosqo mikhuy (quwi, chiriuchu, adobo) 20 runamanta 100 runakama.' },
              pt: { nombre: 'Comida para eventos', incluye: 'Prato típico (porquinho-da-índia, chiriuchu, adobo) para 20 a 100 pessoas.' },
              fr: { nombre: 'Traiteur pour événements', incluye: 'Plat typique (cochon d\'Inde, chiriuchu, adobo) pour 20 à 100 personnes.' },
              de: { nombre: 'Essen für Feiern', incluye: 'Typisches Gericht (Meerschweinchen, Chiriuchu, Adobo) für 20 bis 100 Personen.' }
            }
          },
          {
            id: 'c3', nombre: 'Cocinera por día', precio: 70, unidad: 'día',
            incluye: 'Cocino en su casa desayuno y almuerzo. Usted pone los ingredientes.',
            dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], zona: '', foto: '',
            tr: {
              en: { nombre: 'Cook for a day', incluye: 'I cook breakfast and lunch at your home. You provide the ingredients.' },
              qu: { nombre: 'P\'unchaw wayk\'uq', incluye: 'Wasiykipi wayk\'uni tutamanta mikhuyta, chawpi p\'unchaw mikhuyta. Qammi churanki imakunatapas.' },
              pt: { nombre: 'Cozinheira por dia', incluye: 'Cozinho café da manhã e almoço na sua casa. Você fornece os ingredientes.' },
              fr: { nombre: 'Cuisinière à la journée', incluye: 'Je cuisine petit-déjeuner et déjeuner chez vous. Vous fournissez les ingrédients.' },
              de: { nombre: 'Köchin pro Tag', incluye: 'Ich koche Frühstück und Mittagessen bei Ihnen. Sie stellen die Zutaten.' }
            }
          }
        ],
        pedidos: [
          { id: 'q1', cliente: 'Oficina Caja Cusco', telefono: '', servicio: 'Almuerzo casero por encargo', fecha: '', hora: '12:30', monto: 120, direccion: 'Av. La Cultura', nota: '10 platos', estado: 'pendiente' }
        ]
      }
    }
  };
};

// ---------- Usuarios (solo el admin crea cuentas) ----------
// Contraseñas por defecto: admin / tikay2026 · rosa / rosa123 · juana / juana123
TK.usuariosEjemplo = function () {
  return [
    { id: 'admin', usuario: 'admin', nombre: 'Administrador', rol: 'admin', perfil: '', clave: 'b0ff85933dfcca2b9f7f4c266ee1954a07bc8d6cdb83c5062b0137b81aa9796a' },
    { id: 'u-rosa', usuario: 'rosa', nombre: 'Rosa Quispe', rol: 'emprendedora', perfil: 'rosa', clave: '1b7ba2af2df40dc23c9e2620daa561a5202219a165368797fb26798c743048fc' },
    { id: 'u-juana', usuario: 'juana', nombre: 'Juana Mamani', rol: 'emprendedora', perfil: 'juana', clave: '0597f25fa7f347ec5e47af6da34ec63bbd1474f5838f807f540de06317aaff9e' }
  ];
};
TK.hash = async function (texto) {
  const datos = new TextEncoder().encode('tikay:' + texto);
  const h = await crypto.subtle.digest('SHA-256', datos);
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
};

// fechas de ejemplo relativas a hoy
TK.hoyISO = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
function fechasEjemplo(db) {
  const mas = n => { const d = new Date(); d.setDate(d.getDate() + n); return TK.hoyISO(d); };
  Object.values(db.perfiles).forEach(p => p.pedidos.forEach((x, i) => { if (!x.fecha) x.fecha = mas(i === 1 ? -1 : 2); }));
  return db;
}

// ---------- localStorage ----------
const KEY = 'tikay_servicios_v1';
TK.cargar = function () {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw);
      db.ajustes = Object.assign(TK.ejemplo().ajustes, db.ajustes || {});
      Object.keys(db.perfiles).forEach(k => db.perfiles[k] = TK.normalizarPerfil(db.perfiles[k]));
      if (!db.usuarios) db.usuarios = TK.usuariosEjemplo().filter(u => !u.perfil || db.perfiles[u.perfil]);
      return db;
    }
  } catch (e) { console.warn(e); }
  const db = fechasEjemplo(TK.ejemplo());
  db.usuarios = TK.usuariosEjemplo();
  Object.keys(db.perfiles).forEach(k => db.perfiles[k] = TK.normalizarPerfil(db.perfiles[k]));
  return db;
};
// Completa campos nuevos en perfiles antiguos
TK.normalizarPerfil = function (p) {
  return Object.assign({
    titulo: '', horario: '', tema: 'marino', portada: '', efectivo: true,
    mostrarPrecios: true, mostrarOpiniones: true, mostrarPasos: true, idiomaInicial: '',
    lemaTr: {}, opiniones: [], servicios: [], pedidos: []
  }, p);
};
TK.guardarLocal = function (db) { localStorage.setItem(KEY, JSON.stringify(db)); };

// ---------- Firebase (opcional) ----------
TK.fb = { listo: false, db: null, uid: null, error: null };
TK.iniciarFirebase = async function (conAuth) {
  if (!window.FIREBASE_CONFIG || !window.firebase) return false;
  try {
    if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
    TK.fb.db = firebase.firestore();
    if (conAuth && firebase.auth) {
      const cred = firebase.auth().currentUser || (await firebase.auth().signInAnonymously()).user;
      TK.fb.uid = cred.uid;
    }
    TK.fb.listo = true;
    return true;
  } catch (e) { TK.fb.error = e.message; console.warn('Firebase:', e); return false; }
};

// Datos públicos del perfil (nunca se publican los pedidos ni las claves)
TK.perfilPublico = function (p) {
  const { pedidos, ...pub } = p;
  return pub;
};
TK.publicar = async function (p) {
  if (!TK.fb.listo) return false;
  const data = Object.assign(TK.perfilPublico(p), { owner: TK.fb.uid, actualizado: Date.now() });
  await TK.fb.db.collection('emprendedoras').doc(p.id).set(JSON.parse(JSON.stringify(data)));
  return true;
};
TK.leerPublico = async function (id) {
  if (TK.fb.listo) {
    const s = await TK.fb.db.collection('emprendedoras').doc(id).get();
    if (s.exists) return s.data();
  }
  const local = TK.cargar().perfiles[id];
  return local ? TK.perfilPublico(local) : null;
};

// ---------- Fotos: se achican en el celular para ahorrar datos ----------
TK.achicarFoto = function (file, max = 480, calidad = 0.6) {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL('image/jpeg', calidad));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = mal;
    img.src = URL.createObjectURL(file);
  });
};
