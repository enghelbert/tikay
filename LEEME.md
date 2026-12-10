# Tikay Clean · Servicios de limpieza y cocina

App web gratuita para emprendedoras de **limpieza y cocina**. Funciona en celular y computadora, se instala desde Chrome como una app y no necesita Android Studio.

- **`index.html`**: panel de la emprendedora (Servicios, Pedidos, Mi QR, Ajustes) con botón grande de voz.
- **`cliente.html?e=rosa`**: lo que ve el cliente al escanear el QR, en 6 idiomas (español, inglés, quechua, portugués, francés, alemán), con botón **Reservar por WhatsApp** y pago con Yape/Plin o efectivo.

Trae dos emprendedoras de ejemplo (**Rosa**, limpieza, y **Juana**, cocina). Todo se corrige en **Ajustes**.

---

## 1. Abrir en Visual Studio Code (5 min)

1. Abre la terminal de VS Code y clona el repo:
   ```
   git clone https://github.com/enghelbert/tikay.git
   cd tikay
   code .
   ```
2. Instala la extensión **Live Server** (Ritwick Dey).
3. Clic derecho en `index.html` → **Open with Live Server**. Se abre `http://127.0.0.1:5500/index.html`.
4. Para probar desde tu celular en el mismo Wi-Fi: usa la IP de tu PC, por ejemplo `http://192.168.1.20:5500`. *(El micrófono del celular solo funciona con https, así que la voz pruébala en la PC o ya publicada.)*

> No abras el archivo con doble clic: usa Live Server o la versión publicada.

## Usuarios y contraseñas

No hay registro público: solo el administrador crea cuentas (Ajustes → Usuarios → Crear usuario).

| Usuario | Contraseña | Qué ve |
|---|---|---|
| `admin` | `tikay2026` | Todo: usuarios, negocios, claves de IA, soporte y respaldo |
| `rosa` | `rosa123` | Solo su negocio de limpieza |
| `juana` | `juana123` | Solo su negocio de cocina |

Cambia la contraseña del admin al entrar (Ajustes → Mi cuenta → Cambiar contraseña). Los usuarios se guardan en el navegador donde se crean.

## 2. Voz e IA gratis (opcional, 3 min)

Sin claves la voz ya funciona con el reconocimiento de Chrome. Con claves entiende mejor y traduce solo.

- **Groq**: entra a https://console.groq.com/keys → *Create API Key* → cópiala.
- **Gemini**: entra a https://aistudio.google.com/apikey → *Create API key*.
- En la app: **Ajustes → Voz e inteligencia artificial**. Pega una o varias claves (una por línea), toca **Guardar** y luego **Probar claves**.

Si una clave se queda sin cuota, la app pasa sola a la siguiente y después a Gemini. Las claves se guardan solo en ese navegador y nunca salen en la página del cliente.

## 3. Publicar gratis con Firebase (para que el QR funcione en cualquier celular)

1. https://console.firebase.google.com → **Agregar proyecto** (plan **Spark**, gratis; no actives Blaze).
2. **Compilación → Firestore Database → Crear base de datos** (modo producción, región `southamerica-east1` o la que salga).
3. **Compilación → Authentication → Comenzar → Anónimo → Habilitar**.
4. **Configuración del proyecto → Tus apps → Web (</>)** → registra la app → copia el objeto `firebaseConfig` y pégalo en `js/firebase-config.js`:
   ```js
   window.FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
   ```
5. En la terminal de VS Code:
   ```
   npm install -g firebase-tools
   firebase login
   firebase use --add        (elige tu proyecto)
   firebase deploy
   ```
6. Te da una dirección como `https://TU-PROYECTO.web.app`. Abre ahí el panel, ve a **Mi QR** e imprime el cartel.

Cada vez que guardas en el panel, la página del cliente se actualiza sola.

**Alternativa sin Firebase:** GitHub Pages (repo → Settings → Pages → rama `main`). La página se publica, pero sin Firebase los clientes verán los datos de ejemplo y no tus cambios.

## 4. Cómo se usa la voz

Mantén presionado el botón verde, habla y suelta. Ejemplos:

- «Agrega limpieza de alfombras, 40 soles, sábados y domingos»
- «Tengo pedido el sábado con la señora Ana a las 9, 80 soles»
- «¿Cuánto gané este mes?»
- «Ver mis pedidos», «Muestra mi QR», «Abre mi página», «Ajustes»
- «La señora Ana ya me pagó», «Cancela el pedido de Ana»
- «Cerrar sesión» o «Salir de la aplicación»
- «Ayuda» (muestra lo que puede decir)

Se abre el formulario ya lleno; ella corrige y toca **✅ Confirmar**. Al tocar un servicio salen **Editar** y **Eliminar** (eliminar pide confirmar otra vez).

## 5. Demo para el jurado

1. Abre `https://TU-PROYECTO.web.app/index.html` en tu celular, pestaña **Mi QR**.
2. El jurado escanea → ve los servicios en su idioma → **Reservar por WhatsApp** → le llega el mensaje a la emprendedora.
3. Muestra la voz: «tengo pedido mañana con la señora Lucía, 60 soles» → aparece en **Pedidos** y en las métricas.

Lleva datos móviles por si falla el Wi-Fi.

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html`, `js/admin.js` | Panel de la emprendedora |
| `cliente.html`, `js/cliente.js` | Página pública del QR |
| `js/store.js` | Datos de ejemplo, guardado y Firebase |
| `js/ai.js` | Voz y IA (Groq / Gemini con respaldo) |
| `js/i18n.js` | Textos en 6 idiomas |
| `js/firebase-config.js` | Pega aquí tu config de Firebase |
| `firestore.rules` | Seguridad: todos leen el catálogo, solo su dueña lo cambia |

Costo total: **S/ 0**.
