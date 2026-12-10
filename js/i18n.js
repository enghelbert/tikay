// ============================================================
//  i18n.js — textos de la página del cliente en 6 idiomas
//  (el quechua conviene revisarlo con una hablante nativa)
// ============================================================
window.TK = window.TK || {};

TK.IDIOMAS = [
  { code: 'es', bandera: '🇵🇪', nombre: 'Español', voz: 'es-PE' },
  { code: 'en', bandera: '🇬🇧', nombre: 'English', voz: 'en-US' },
  { code: 'qu', bandera: '🌄', nombre: 'Runasimi', voz: 'es-PE' },
  { code: 'pt', bandera: '🇧🇷', nombre: 'Português', voz: 'pt-BR' },
  { code: 'fr', bandera: '🇫🇷', nombre: 'Français', voz: 'fr-FR' },
  { code: 'de', bandera: '🇩🇪', nombre: 'Deutsch', voz: 'de-DE' }
];

TK.T = {
  es: {
    reservarCorto: 'Reservar', contacto: 'Comunicarse con nosotros', contactoTxt: '¿Tienes preguntas? Escríbenos y te respondemos al momento.', comoReservar: 'Cómo reservar', paso1: 'Elige el servicio que necesitas.', paso2: 'Escoge el día y envía tu reserva por WhatsApp.', paso3: 'Paga con Yape, Plin o en efectivo al terminar.', horario: 'Horario', verServicios: 'Ver servicios', consultas: '¿Consultas? Escríbenos', serviciosSub: 'Precios claros, sin cobros escondidos.', consultar: 'Consultar precio',
    limpieza: 'Servicios de limpieza', cocina: 'Servicios de cocina', ambos: 'Limpieza y cocina',
    servicios: 'Mis servicios', reservar: 'Reservar por WhatsApp', incluye: 'Incluye', dias: 'Días',
    pagar: 'Cómo pagar', efectivo: 'O en efectivo al terminar el trabajo.', escanea: 'Escanea con tu app de',
    opiniones: 'Opiniones de clientes', escuchar: 'Escuchar', zona: 'Zona', elegirDia: '¿Qué día?', hora: 'Hora (opcional)',
    enviar: 'Enviar por WhatsApp', cancelar: 'Cancelar', direccion: 'Dirección o referencia (opcional)',
    noEncontrado: 'No encontramos a esta emprendedora.', hecho: 'Hecho con Tikay Clean · gratis',
    u: { trabajo: 'por trabajo', hora: 'por hora', 'día': 'por día', plato: 'por plato', persona: 'por persona', docena: 'por docena' },
    d: { lunes: 'Lun', martes: 'Mar', 'miércoles': 'Mié', jueves: 'Jue', viernes: 'Vie', 'sábado': 'Sáb', domingo: 'Dom' }
  },
  en: {
    reservarCorto: 'Book', contacto: 'Contact us', contactoTxt: 'Have questions? Message us and we will reply right away.', comoReservar: 'How to book', paso1: 'Choose the service you need.', paso2: 'Pick a day and send your booking on WhatsApp.', paso3: 'Pay with Yape, Plin or cash when the job is done.', horario: 'Hours', verServicios: 'See services', consultas: 'Questions? Message us', serviciosSub: 'Clear prices, no hidden fees.', consultar: 'Ask for price',
    limpieza: 'Cleaning services', cocina: 'Cooking services', ambos: 'Cleaning and cooking',
    servicios: 'My services', reservar: 'Book on WhatsApp', incluye: 'Includes', dias: 'Days',
    pagar: 'How to pay', efectivo: 'Or cash when the job is done.', escanea: 'Scan with your app:',
    opiniones: 'Customer reviews', escuchar: 'Listen', zona: 'Area', elegirDia: 'Which day?', hora: 'Time (optional)',
    enviar: 'Send on WhatsApp', cancelar: 'Cancel', direccion: 'Address or landmark (optional)',
    noEncontrado: 'We could not find this entrepreneur.', hecho: 'Made with Tikay Clean · free',
    u: { trabajo: 'per job', hora: 'per hour', 'día': 'per day', plato: 'per plate', persona: 'per person', docena: 'per dozen' },
    d: { lunes: 'Mon', martes: 'Tue', 'miércoles': 'Wed', jueves: 'Thu', viernes: 'Fri', 'sábado': 'Sat', domingo: 'Sun' }
  },
  qu: {
    reservarCorto: 'Mañakuy', contacto: 'Ñuqaykuwan rimay', contactoTxt: '¿Tapukuyniyki kanchu? Qillqamuwayku, kunallan kutichisqayku.', comoReservar: 'Imaynata mañakuy', paso1: 'Llamk\'ayta akllay.', paso2: 'P\'unchawta akllay, WhatsApp-pi apachiy.', paso3: 'Yape, Plin utaq qullqiwan tukuspa qullqichay.', horario: 'Hora', verServicios: 'Llamk\'aykunata qhaway', consultas: '¿Tapukuy? Qillqamuway', serviciosSub: 'Chaninkuna sut\'illa.', consultar: 'Chaninta tapuy',
    limpieza: 'Pichay llamk\'ay', cocina: 'Wayk\'uy llamk\'ay', ambos: 'Pichay, wayk\'uy',
    servicios: 'Llamk\'ayniykuna', reservar: 'WhatsApp-pi mañakuy', incluye: 'Kaykunata', dias: 'P\'unchawkuna',
    pagar: 'Imaynata qullqichay', efectivo: 'Utaq qullqiwan, llamk\'ay tukukuptin.', escanea: 'App-ykiwan qhaway:',
    opiniones: 'Rantiqkunaq rimasqan', escuchar: 'Uyariy', zona: 'Llaqta', elegirDia: '¿Ima p\'unchaw?', hora: 'Hora (munaspa)',
    enviar: 'WhatsApp-pi apachiy', cancelar: 'Saqiy', direccion: 'Maypi tiyanki (munaspa)',
    noEncontrado: 'Mana tarinchikchu.', hecho: 'Tikay Cleanwan ruwasqa · mana qullqiyuq',
    u: { trabajo: 'llamk\'aymanta', hora: 'horamanta', 'día': 'p\'unchawmanta', plato: 'platomanta', persona: 'runamanta', docena: 'docenamanta' },
    d: { lunes: 'Killa', martes: 'Atipa', 'miércoles': 'Quyllur', jueves: 'Illapa', viernes: 'Ch\'aska', 'sábado': 'K\'uychi', domingo: 'Inti' }
  },
  pt: {
    reservarCorto: 'Reservar', contacto: 'Fale conosco', contactoTxt: 'Tem dúvidas? Escreva e respondemos na hora.', comoReservar: 'Como reservar', paso1: 'Escolha o serviço que precisa.', paso2: 'Escolha o dia e envie sua reserva pelo WhatsApp.', paso3: 'Pague com Yape, Plin ou dinheiro ao terminar.', horario: 'Horário', verServicios: 'Ver serviços', consultas: 'Dúvidas? Fale conosco', serviciosSub: 'Preços claros, sem taxas escondidas.', consultar: 'Consultar preço',
    limpieza: 'Serviços de limpeza', cocina: 'Serviços de cozinha', ambos: 'Limpeza e cozinha',
    servicios: 'Meus serviços', reservar: 'Reservar pelo WhatsApp', incluye: 'Inclui', dias: 'Dias',
    pagar: 'Como pagar', efectivo: 'Ou em dinheiro ao terminar o trabalho.', escanea: 'Escaneie com o app:',
    opiniones: 'Opiniões de clientes', escuchar: 'Ouvir', zona: 'Região', elegirDia: 'Qual dia?', hora: 'Hora (opcional)',
    enviar: 'Enviar pelo WhatsApp', cancelar: 'Cancelar', direccion: 'Endereço ou referência (opcional)',
    noEncontrado: 'Não encontramos esta empreendedora.', hecho: 'Feito com Tikay Clean · grátis',
    u: { trabajo: 'por serviço', hora: 'por hora', 'día': 'por dia', plato: 'por prato', persona: 'por pessoa', docena: 'por dúzia' },
    d: { lunes: 'Seg', martes: 'Ter', 'miércoles': 'Qua', jueves: 'Qui', viernes: 'Sex', 'sábado': 'Sáb', domingo: 'Dom' }
  },
  fr: {
    reservarCorto: 'Réserver', contacto: 'Nous contacter', contactoTxt: 'Des questions ? Écrivez-nous, nous répondons tout de suite.', comoReservar: 'Comment réserver', paso1: 'Choisissez le service dont vous avez besoin.', paso2: 'Choisissez le jour et envoyez votre réservation sur WhatsApp.', paso3: 'Payez par Yape, Plin ou en espèces à la fin.', horario: 'Horaires', verServicios: 'Voir les services', consultas: 'Des questions ? Écrivez-nous', serviciosSub: 'Prix clairs, sans frais cachés.', consultar: 'Demander le prix',
    limpieza: 'Services de ménage', cocina: 'Services de cuisine', ambos: 'Ménage et cuisine',
    servicios: 'Mes services', reservar: 'Réserver sur WhatsApp', incluye: 'Comprend', dias: 'Jours',
    pagar: 'Comment payer', efectivo: 'Ou en espèces à la fin du travail.', escanea: 'Scannez avec l\'app :',
    opiniones: 'Avis des clients', escuchar: 'Écouter', zona: 'Zone', elegirDia: 'Quel jour ?', hora: 'Heure (facultatif)',
    enviar: 'Envoyer sur WhatsApp', cancelar: 'Annuler', direccion: 'Adresse ou repère (facultatif)',
    noEncontrado: 'Entrepreneuse introuvable.', hecho: 'Fait avec Tikay Clean · gratuit',
    u: { trabajo: 'par prestation', hora: 'de l\'heure', 'día': 'par jour', plato: 'par assiette', persona: 'par personne', docena: 'la douzaine' },
    d: { lunes: 'Lun', martes: 'Mar', 'miércoles': 'Mer', jueves: 'Jeu', viernes: 'Ven', 'sábado': 'Sam', domingo: 'Dim' }
  },
  de: {
    reservarCorto: 'Buchen', contacto: 'Kontakt aufnehmen', contactoTxt: 'Fragen? Schreiben Sie uns, wir antworten sofort.', comoReservar: 'So buchen Sie', paso1: 'Wählen Sie die gewünschte Leistung.', paso2: 'Wählen Sie den Tag und senden Sie die Buchung per WhatsApp.', paso3: 'Bezahlen Sie mit Yape, Plin oder bar nach der Arbeit.', horario: 'Öffnungszeiten', verServicios: 'Leistungen ansehen', consultas: 'Fragen? Schreiben Sie uns', serviciosSub: 'Klare Preise, keine versteckten Kosten.', consultar: 'Preis anfragen',
    limpieza: 'Reinigungsservice', cocina: 'Kochservice', ambos: 'Reinigung und Kochen',
    servicios: 'Meine Leistungen', reservar: 'Per WhatsApp buchen', incluye: 'Inklusive', dias: 'Tage',
    pagar: 'Bezahlung', efectivo: 'Oder bar nach getaner Arbeit.', escanea: 'Mit der App scannen:',
    opiniones: 'Kundenmeinungen', escuchar: 'Anhören', zona: 'Gebiet', elegirDia: 'Welcher Tag?', hora: 'Uhrzeit (optional)',
    enviar: 'Per WhatsApp senden', cancelar: 'Abbrechen', direccion: 'Adresse oder Hinweis (optional)',
    noEncontrado: 'Unternehmerin nicht gefunden.', hecho: 'Erstellt mit Tikay Clean · kostenlos',
    u: { trabajo: 'pro Auftrag', hora: 'pro Stunde', 'día': 'pro Tag', plato: 'pro Teller', persona: 'pro Person', docena: 'pro Dutzend' },
    d: { lunes: 'Mo', martes: 'Di', 'miércoles': 'Mi', jueves: 'Do', viernes: 'Fr', 'sábado': 'Sa', domingo: 'So' }
  }
};

// Idioma inicial: ?lang= en el enlace, o el idioma del celular, o inglés (turista)
TK.idiomaInicial = function (porDefecto) {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && TK.T[q]) return q;
  const guardado = localStorage.getItem('tikay_lang');
  if (guardado && TK.T[guardado]) return guardado;
  if (porDefecto && TK.T[porDefecto]) return porDefecto;
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const c = l.slice(0, 2).toLowerCase();
    if (TK.T[c]) return c;
  }
  return 'en';
};
