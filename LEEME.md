# Hora de cepillarse

App web familiar de guía de cepillado: pasos por zonas con temporizador, perfiles, estrellas por semana y premios (medallas o postales).

**Los datos se guardan en el dispositivo donde se usa** (almacenamiento local del navegador). No hay inicio de sesión, ni base de datos, ni hace falta internet después de abrirla por primera vez.

## 1. Qué hay en la carpeta

```
├── index.html             página de entrada antigua: solo redirige a public/
├── firebase.json          configuración de Firebase Hosting
└── public/                la app
    ├── index.html         la app completa (pantallas, dibujos, temporizador, guardado)
    ├── postales.js       las 12 postales del álbum, una por mes
    ├── sw.js             guarda una copia de la app para abrirla sin conexión
    ├── conoce/           página de promoción, en /conoce/ (portada, estilos, dibujos y capturas)
    ├── fuentes/          tipografías y sus licencias (no se piden a Google)
    ├── manifest.webmanifest   datos para instalarla como app
    ├── icon-32/180/192/512.png  iconos
    └── og.png             imagen de vista previa al compartir el enlace
```

## 2. Cómo se guardan los datos

En el `localStorage` del navegador, en estas claves:

- `cepillado-perfiles`: los perfiles del dispositivo (hasta 8). Cada uno tiene nombre, personaje, estilo (`n` niños, `a` jóvenes y adultos), tiempo elegido y el registro de cepillados por día y turno (`"AAAA-MM-DD": { "m": 1, "n": 1 }`; `m` = mañana, antes de las 15:00; `n` = noche).
- `cepillado-v3`: ajustes de la pantalla (voz, pitido…).

La clave antigua `cepillado-local` se pasa sola al primer perfil la primera vez y se conserva sin tocar. Rachas, medallas y postales no se guardan: se calculan a partir del registro.

La pantalla de inicio carga además el widget de Lienzo Web (promoción y «Opinar»). En el estilo de niños no salen la promoción ni el café. Solo envía totales diarios y la nota de quien opina; nunca el nombre, el personaje ni los cepillados.

Cosas a tener en cuenta:

- **Cada dispositivo guarda sus propios perfiles y estrellas.** Varias personas pueden compartir uno, pero los datos no pasan de un dispositivo a otro.
- Los datos se pierden si se borran los datos del sitio en el navegador, o si se usa en **navegación privada / incógnito**.
- En iPhone, la app instalada en la pantalla de inicio y Safari guardan los datos por separado: conviene usar siempre la misma.
- **Eliminar la app:** «Ajustar» › «Eliminar la app y sus datos» borra las claves `cepillado-*`, la copia sin conexión y el service worker de ese dispositivo. El icono instalado se quita a mano.

## 3. Publicar

Firebase se usa solo para alojar la app: no hay base de datos ni inicio de sesión. Está en Firebase Hosting: **https://cepillado-familia.web.app** (proyecto `cepillado-familia`).
Hacer `git push` no la actualiza: después de cambiar algo en `public/` hay que publicar con la cuenta familiar:

```bash
firebase login                                          # solo la primera vez
firebase deploy --only hosting --project cepillado-familia
```

Quien usa la app no necesita ninguna cuenta.

La página de promoción se publica con la app: **https://cepillado-familia.web.app/conoce/**. El aviso legal, la privacidad y las cookies están en `/conoce/legal/`; hay que actualizarlos si cambia lo que se guarda o los servicios externos. Se abre desde el final del inicio y desde los paneles de compartir e instalar. Usa las postales de `postales.js`; las mascotas y las capturas son copias, así que hay que renovarlas si cambian en la app.

Para probar en local: `python3 -m http.server -d public` y abrir http://localhost:8000.

## 4. Instalar en los móviles

Abrir la dirección en cada móvil (**Safari** en iPhone, **Chrome** en Android) y usar el botón **Instalar** de la app (arriba a la derecha). Dentro del panel está también «Enviar el enlace a otro dispositivo».

## 5. Cómo funciona la app

1. **Primera vez:** se elige nombre, estilo y personaje. Se puede cambiar después con «Editar». Los personajes son siempre animales con dientes.
2. **Inicio:** quién se cepilla, su premio, la semana con estrellas de mañana y noche, y los ajustes (1 a 4 min; 2 min recomendado; voz y pitido).
   - *Estilo niños:* los dientes empiezan amarillos y quedan limpios al cepillarlos; se ganan 9 medallas.
   - *Estilo jóvenes y adultos:* cada mes hay una postal y cada día es una pieza: un cepillado la deja a medias; mañana y noche la descubren del todo. Las de otros meses quedan en el álbum. Desde ahí se pueden pedir más postales: abre WhatsApp con un mensaje escrito y cada persona elige a quién enviarlo; la app no envía nada por su cuenta.
3. **Cepillado:**
   - *Antes (sin tiempo):* poner la pasta. Por la noche recuerda pasar primero el hilo dental. El tiempo empieza al pulsar «¡Listo, empezar!» y una cuenta atrás 3-2-1.
   - *10 zonas con tiempo:* las caras exterior e interior de cada cuarto de la boca, las superficies de masticar y la lengua.
   - *Después (sin tiempo):* escupir la pasta y enjuagar el cepillo.
4. **Final:** la pieza de hoy o la medalla nueva, recuento de la semana y consejo de enjuagar el lavabo.
5. **Compartir el logro:** crea una imagen en el propio dispositivo para enviarla o guardarla. En el estilo de niños el nombre no aparece salvo que se active.

Si se cambia de app o se bloquea el móvil durante el cepillado, el tiempo se pausa solo y se reanuda con «Seguir».

La **estrella** se gana al completar el tiempo de cepillado, aunque no se completen los pasos de enjuague.

Las fuentes de la técnica están en la propia app, en «¿En qué se basa?». Si se cambia una indicación, hay que revisar también esa pantalla. Ningún dentista ha revisado la app.
