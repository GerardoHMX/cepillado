# Hora de cepillarse

App web familiar de guía de cepillado: pasos por zonas con temporizador, personaje por persona y estrellas por semana.

**Los datos se guardan en el dispositivo donde se usa** (almacenamiento local del navegador). No hay inicio de sesión, ni base de datos, ni hace falta internet después de abrirla.

## 1. Qué hay en la carpeta

```
├── index.html             página de entrada antigua: solo redirige a public/
├── firebase.json          configuración de Firebase Hosting
└── public/                la app
    ├── index.html         la app completa (pantallas, dibujos, temporizador, guardado)
    ├── manifest.webmanifest   datos para instalarla como app
    ├── icon-32/180/192/512.png  iconos
    └── og.png             imagen de vista previa al compartir el enlace
```

## 2. Cómo se guardan los datos

En el `localStorage` del navegador, en dos claves:

- `cepillado-local`: nombre, personaje, tiempo elegido y el registro de cepillados por día y turno (`"AAAA-MM-DD": { "m": 1, "n": 1 }`; `m` = mañana, antes de las 15:00; `n` = noche).
- `cepillado-v3`: ajustes de la pantalla (voz, pitido…).

La pantalla de inicio carga además el widget de Lienzo Web (promoción y «Opinar»). Solo envía totales diarios y la nota de quien opina; nunca el nombre, el personaje ni los cepillados.

Cosas a tener en cuenta:

- **Cada dispositivo tiene su propio perfil y sus estrellas.** Lo ideal es que cada persona use su móvil o tablet.
- Los datos se pierden si se borran los datos del sitio en el navegador, o si se usa en **navegación privada / incógnito**.
- En iPhone, la app instalada en la pantalla de inicio y Safari guardan los datos por separado: conviene usar siempre la misma.
- Las estrellas que se guardaron con la versión anterior (Firestore / Hoja de cálculo) no se pasan a esta versión.

## 3. Publicar

La app está en Firebase Hosting: **https://cepillado-familia.web.app** (proyecto `cepillado-familia`).
Hacer `git push` no la actualiza: después de cambiar algo en `public/` hay que publicar con la cuenta familiar:

```bash
firebase login                                          # solo la primera vez
firebase deploy --only hosting --project cepillado-familia
```

Quien usa la app no necesita ninguna cuenta.

Para probar en local: `python3 -m http.server -d public` y abrir http://localhost:8000.

## 4. Instalar en los móviles

Abrir la dirección en cada móvil (**Safari** en iPhone, **Chrome** en Android) y usar el botón **Instalar** de la app (arriba a la derecha). Dentro del panel está también «Enviar el enlace a otro dispositivo».

## 5. Cómo funciona la app

1. **Primera vez:** se elige nombre y personaje. Se puede cambiar después tocando el personaje.
2. **Inicio:** perfil, tiempo de cepillado (1 a 4 min; 2 min recomendado), voz y pitido, y la semana con estrellas de mañana y noche.
3. **Cepillado:**
   - *Antes (sin tiempo):* poner la pasta. El tiempo empieza al pulsar «¡Listo, empezar!» y una cuenta atrás 3-2-1.
   - *10 zonas con tiempo:* las caras exterior e interior de cada cuarto de la boca, las superficies de masticar y la lengua.
   - *Después (sin tiempo):* escupir la pasta y enjuagar el cepillo.
4. **Final:** felicitación, recuento de la semana y consejo de enjuagar el lavabo.

La **estrella** se gana al completar el tiempo de cepillado, aunque no se completen los pasos de enjuague.
