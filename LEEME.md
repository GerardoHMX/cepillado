# Hora de cepillarse — versión Firebase

App web familiar de guía de cepillado: pasos por zonas con temporizador, personaje por persona y estrellas por semana. Inicio de sesión con Google, datos en Firestore, publicada en Firebase Hosting.

- **Dirección de la app:** https://cepillado-familia.web.app
- **Proyecto de Firebase:** `cepillado-familia` (número de proyecto `165799152303`)
- **Cuenta propietaria:** la cuenta de Google familiar
- **Plan:** Spark (gratuito). No hace falta activar facturación.

---

## 1. Qué hay en la carpeta

```
cepillado-fb/
├── LEEME.md               este documento
├── firebase.json          configuración de Hosting y de las reglas de Firestore
├── .firebaserc            proyecto por defecto: cepillado-familia
├── firestore.rules        reglas de seguridad + LISTA DE CORREOS DE LA FAMILIA
└── public/                lo que se publica en la web
    ├── index.html         la app (pantallas, dibujos, temporizador)
    ├── conexion.js        inicio de sesión con Google + lectura/escritura en Firestore
    ├── firebase-config.js configuración del proyecto (apiKey, authDomain, …)
    ├── manifest.webmanifest   datos para instalarla como app
    ├── icon-32/180/192/512.png  iconos
    └── og.png             imagen de vista previa al compartir el enlace
```

`firebase-config.js` no contiene secretos: esos datos son públicos por diseño. La seguridad la dan las reglas de `firestore.rules`.

## 2. Cómo se guardan los datos

**No hay que crear nada a mano en Firestore.** La app crea las colecciones la primera vez que alguien guarda su perfil o completa un cepillado.

```
usuarios/{uid}                                 un documento por persona
    nombre       "Juan"          (máx. 20 caracteres, editable en la app)
    mascota      "zorro"         (gato, oso, rana, pinguino, zorro, pulpo)
    dur          120             (segundos de cepillado elegidos)
    correo       "…@gmail.com"
    actualizado  fecha del último cambio

usuarios/{uid}/cepillados/{AAAA-MM-DD_t}       un documento por día y turno
    f   "2026-11-30"   fecha
    t   "m" | "n"      mañana (antes de las 15:00) o noche
    p   "zorro"        personaje usado
    d   120            segundos
    ts  fecha del registro
```

El identificador `AAAA-MM-DD_t` hace que, si un guardado se reintenta (por ejemplo, sin conexión), no se duplique.

Para verlos: consola de Firebase → **Firestore Database → Datos**.

## 3. Seguridad: quién puede usar la app

En `firestore.rules`:

- Solo pueden leer y escribir las cuentas de la **lista de la familia**:
  - juan.carlos.huizar@gmail.com
  - huizarcastroaelin@gmail.com
  - gerardo.huizar.castro@gmail.com
  - castrogina@gmail.com
- Cada persona **solo puede modificar sus propios datos**. La familia puede leer los de todos, por si más adelante se añade una vista familiar.
- Se valida cada campo (personaje permitido, duración entre 30 y 600 s, formato de fecha…). No se permite borrar.
- Quien no está en la lista ve en la app «Cuenta no autorizada» y el botón «Usar otra cuenta».

**Añadir o quitar a alguien:**
1. Edita la lista en `firestore.rules`, con los correos en minúsculas, entre comillas simples y separados por coma (sin coma tras el último).
2. Publica las reglas: `firebase deploy --only firestore:rules`.
3. Si el inicio de sesión de Google está en modo «En prueba» (ver 5.4), añade también el correo como usuario de prueba.

> ⚠️ `firebase deploy` sube las reglas **del archivo** y sustituye a las que haya en la consola. Si cambias las reglas en la consola, cópialas también en `firestore.rules`, o la siguiente publicación las pisará.

---

## 4. Montaje desde cero (lo que se hizo)

Todo con la **cuenta de Google familiar**.

### 4.1 Crear el proyecto
1. https://console.firebase.google.com → **Crear un proyecto** → nombre `cepillado-familia`.
2. Google Analytics: **desactivado**.

### 4.2 Activar el inicio de sesión con Google
1. **Compilación → Authentication → Comenzar**.
2. **Método de acceso → Google → Habilitar**, elegir correo de asistencia → **Guardar**.

### 4.3 Crear la base de datos
1. **Compilación → Firestore Database → Crear base de datos**.
2. Edición **Standard**, ID **(default)**.
3. Ubicación **europe-southwest1 (Madrid)**. No se puede cambiar después.
4. **Iniciar en modo de producción**. Las reglas buenas se suben al publicar.

### 4.4 Registrar la app web
1. **⚙ Configuración del proyecto → General → Tus apps → `</>` (Web)** → apodo `Cepillado` → **Registrar app**.
2. Copiar los valores de `firebaseConfig` en `public/firebase-config.js`. Ya están puestos.

> El «ID de la app» (`1:165799152303:web:…`) es el `appId` de la configuración. El «ID del proyecto» (`cepillado-familia`) es el que forma la dirección `cepillado-familia.web.app`.

### 4.5 Publicar
Requiere Node.js. En una terminal, dentro de `cepillado-fb`:

```bash
npm install -g firebase-tools     # solo la primera vez
firebase login                    # con la cuenta familiar
firebase deploy                   # publica la web y las reglas
```

Comandos útiles después:

```bash
firebase deploy --only hosting           # solo la web (cambios en public/)
firebase deploy --only firestore:rules   # solo las reglas
```

### 4.6 Probar
1. Abrir https://cepillado-familia.web.app en una **ventana de incógnito** → **Entrar con Google**.
2. La primera vez pide nombre y personaje.
3. Hacer un cepillado de 1 minuto y comprobar en **Firestore → Datos** que aparece `usuarios/…/cepillados/AAAA-MM-DD_m` (o `_n`).
4. Con una cuenta que no esté en la lista debe salir «Cuenta no autorizada».

### 4.7 Instalar en los móviles
Abrir la dirección en cada móvil (**Safari** en iPhone, **Chrome** en Android), entrar con la cuenta de esa persona y usar el botón **Instalar** de la app (arriba a la derecha). Dentro del panel de instalar está también «Enviar el enlace a otro dispositivo».

---

## 5. Problemas que aparecieron y cómo se resolvieron

### 5.1 «Acceso bloqueado: la solicitud de esta aplicación no es válida» (Error 400: `redirect_uri_mismatch`)
**Causa:** `authDomain` estaba como `cepillado-familia.web.app`, y Google no tenía registrada la dirección `https://cepillado-familia.web.app/__/auth/handler` en el cliente OAuth.

**Solución aplicada:** usar en `public/firebase-config.js`

```js
authDomain: "cepillado-familia.firebaseapp.com",
```

y publicar con `firebase deploy --only hosting`. La dirección `firebaseapp.com` viene autorizada por defecto. Así funciona.

En «detalles del error» de la pantalla de Google se ve qué dirección falta (`redirect_uri=…`). En la barra de direcciones de esa pantalla aparece `client_id=NÚMERO-….apps.googleusercontent.com`: el número indica a qué proyecto pertenece el cliente que se está usando.

### 5.2 Clientes OAuth en el proyecto equivocado
Al crear un cliente OAuth en Google Cloud, salió con el número `59414293212-…`, que **no** es el del proyecto de Firebase (`165799152303`). El ID de cliente siempre empieza por el número del proyecto donde se creó.

**Lección:** en Google Cloud puede haber varios proyectos con el mismo **nombre**. Hay que fijarse en el **ID** del proyecto (columna ID del selector), o entrar con un enlace que lo fuerce:

```
https://console.cloud.google.com/auth/clients?project=cepillado-familia
```

Los clientes creados por error en otro proyecto se pueden borrar.

### 5.3 El secreto del cliente OAuth
El «secreto del cliente» solo se pega en **Firebase → Authentication → Método de acceso → Google → Configuración del SDK web**. No se pone en el código ni se comparte. Si se ha compartido por error, en la ficha del cliente: **Agregar secreto**, actualizarlo en Firebase y **borrar el antiguo**.

### 5.4 Pantalla de consentimiento: «En prueba» y usuarios de prueba
En Google Cloud → **Google Auth Platform → Público**:
- Tipo de usuario **Externo**.
- Si el estado es **«En prueba»**, solo pueden iniciar sesión los **usuarios de prueba**. Añadir los cuatro correos de la familia en **Usuarios de prueba → Agregar usuarios** (máximo 100).
- No hace falta «publicar» la app. Si se publica, la app solo pide nombre y correo, así que Google no exige verificación.
- Aunque alguien pudiera iniciar sesión, solo los correos de `firestore.rules` pueden usar los datos.

Si en **Público** aparece «Comenzar», hay que configurar lo mínimo: nombre «Hora de cepillarse», correo de asistencia, tipo Externo y correo de contacto.

### 5.5 Colección `config` que no se borraba
Se creó a mano una colección `config` vacía. La consola se quedaba cargando al borrarla. Una colección sin documentos no existe realmente en Firestore. Basta con recargar la página o ignorarla; no ocupa nada y las reglas la tienen cerrada.

### 5.6 Varias cuentas de Google en el mismo navegador
Si un navegador tiene varias cuentas abiertas, Google pregunta cuál usar (la app pide siempre elegir cuenta). Para probar, lo más limpio es una **ventana de incógnito**.

---

## 6. Inicio de sesión en iPhone (pendiente opcional)

Con `authDomain` en `firebaseapp.com`, el inicio de sesión funciona en ordenador y en Android. En **iPhone**, sobre todo con la app **instalada** en la pantalla de inicio, Safari puede bloquearlo porque la dirección de la app (`web.app`) y la del inicio de sesión (`firebaseapp.com`) son distintas.

Si en algún iPhone no deja entrar:
1. Averiguar qué cliente OAuth usa la app: en la pantalla de Google, mirar `client_id=NÚMERO-…` en la barra de direcciones.
2. En **ese** cliente (proyecto correcto, ver 5.2), en Google Cloud → Google Auth Platform → **Clientes**, añadir:
   - Orígenes autorizados de JavaScript: `https://cepillado-familia.web.app`
   - URI de redireccionamiento autorizados: `https://cepillado-familia.web.app/__/auth/handler`
3. Guardar y esperar unos minutos (a veces más).
4. Cambiar en `public/firebase-config.js` a `authDomain: "cepillado-familia.web.app"` y publicar con `firebase deploy --only hosting`.
5. Probar en incógnito. Si vuelve el error `redirect_uri_mismatch`, dejar `firebaseapp.com` (5.1).

---

## 7. Cómo funciona la app (resumen)

1. **Entrada:** «Entrar con Google». La primera vez se elige nombre (rellenado con el nombre de pila de Google) y personaje. Se puede cambiar después tocando el personaje.
2. **Inicio:** perfil, tiempo de cepillado (1 a 4 min; 2 min recomendado), voz y pitido, y la semana con estrellas de mañana y noche.
3. **Cepillado:**
   - *Antes (sin tiempo):* poner la pasta. El tiempo empieza al pulsar «¡Listo, empezar!» y una cuenta atrás 3-2-1.
   - *10 zonas con tiempo:* las caras exterior e interior de cada cuarto de la boca, las superficies de masticar y la lengua. La boca se ve como en el espejo, con la zona iluminada.
   - *Después (sin tiempo):* escupir la pasta (con el consejo sobre el flúor) y enjuagar el cepillo.
4. **Final:** felicitación, recuento de la semana, consejo de enjuagar el lavabo y confirmación de que el progreso se ha guardado.

La **estrella** se gana al completar el tiempo de cepillado, aunque no se completen los pasos de enjuague. Sin conexión, el cepillado queda en cola en el dispositivo y se envía al recuperarla.