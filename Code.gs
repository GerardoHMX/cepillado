/**
 * Hora de cepillarse — backend en Google Apps Script.
 * Script vinculado a la hoja de cálculo de la familia (Extensiones → Apps Script).
 *
 * Implementación: Aplicación web
 *   - Ejecutar como: Usuario que accede a la aplicación web
 *   - Quién tiene acceso: Cualquier usuario con cuenta de Google
 * La hoja debe estar compartida como EDITOR con la cuenta de cada miembro de la familia.
 *
 * Pestañas:
 *   "Personas"  → Correo | Nombre | Mascota | Tiempo (s) | Alta     (puedes cambiar el Nombre a mano)
 *   "Registro"  → Fecha | Turno | Correo | Nombre | Mascota | Duración (s) | Registrado
 */
const P_PERSONAS = 'Personas';
const P_REGISTRO = 'Registro';
const CAB_PERSONAS = ['Correo', 'Nombre', 'Mascota', 'Tiempo (s)', 'Alta'];
const CAB_REGISTRO = ['Fecha', 'Turno', 'Correo', 'Nombre', 'Mascota', 'Duración (s)', 'Registrado'];
const MASCOTAS = ['gato', 'oso', 'rana', 'pinguino', 'zorro', 'pulpo'];

// Solo si aparece el error "No se encuentra la hoja": pega aquí el ID de la hoja
// (la parte de la URL entre /d/ y /edit).
const ID_HOJA = '19WRP-Sg1ki2PqMofXw9XlU1zDf8IHOId6OxFMGaa9AQ';

// Enlace que se comparte y desde el que se instala. Cuando publiques la página de entrada
// (GitHub Pages, etc.), pon aquí su dirección, p. ej. 'https://usuario.github.io/cepillado/'.
// Mientras tanto, la URL /exec de la implementación.
// const URL_APP = 'https://script.google.com/macros/s/AKfycbzCONQnOa0bxwhNDFwdic6-pWeQkbeMwF_yajEguvHhzQvPth_2AdlcYTLT_-7_eX87hQ/exec';
const URL_APP = 'https://gerardohmx.github.io/cepillado/';

function doGet() {
  const falta = urlPermisos_();
  if (falta) {
    return HtmlService.createHtmlOutput(
      '<div style="font:18px/1.5 sans-serif;max-width:520px;margin:40px auto;padding:0 16px">' +
      '<h2>Hora de cepillarse</h2>' +
      '<p>Antes de empezar, la app necesita permiso para ver tu correo y guardar tus estrellas en la hoja de la familia.</p>' +
      '<p><a target="_top" href="' + falta.replace(/"/g, '&quot;') + '" style="display:inline-block;padding:14px 22px;border-radius:14px;background:#f2556d;color:#fff;text-decoration:none;font-weight:bold">Dar permisos</a></p>' +
      '<p style="color:#555;font-size:15px">En la pantalla de Google pulsa «Configuración avanzada → Ir a…», marca <b>todas</b> las casillas y pulsa Continuar. Después vuelve a abrir la app.</p></div>')
      .setTitle('Hora de cepillarse')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Hora de cepillarse')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Si la persona no ha concedido todos los permisos, devuelve la URL para concederlos; si no, ''. */
function urlPermisos_() {
  try {
    const info = ScriptApp.getAuthorizationInfo(ScriptApp.AuthMode.FULL);
    if (info.getAuthorizationStatus() === ScriptApp.AuthorizationStatus.REQUIRED) return info.getAuthorizationUrl() || '';
  } catch (e) {}
  return '';
}

/** Ejecútala una vez desde el editor para autorizar el script y crear las pestañas. */
function preparar() {
  pestana_(P_PERSONAS, CAB_PERSONAS);
  pestana_(P_REGISTRO, CAB_REGISTRO);
}

function libro_() {
  const ss = ID_HOJA ? SpreadsheetApp.openById(ID_HOJA) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('No se encuentra la hoja. Rellena ID_HOJA en Code.gs.');
  return ss;
}

function pestana_(nombre, cab) {
  const ss = libro_();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold');
    sh.setFrozenRows(1);
    if (nombre === P_REGISTRO) sh.getRange('A:A').setNumberFormat('@'); // fecha como texto
  }
  return sh;
}

function correo_() {
  const c = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!c) throw new Error('No se pudo identificar tu cuenta de Google.');
  return c;
}

function nombrePorDefecto_(correo) {
  const base = correo.split('@')[0].split(/[._-]/)[0] || correo;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

/** Busca (o crea) la fila de la persona. Devuelve {fila, correo, nombre, mascota, dur}. */
function persona_(crear) {
  const correo = correo_();
  const sh = pestana_(P_PERSONAS, CAB_PERSONAS);
  const n = sh.getLastRow() - 1;
  if (n > 0) {
    const datos = sh.getRange(2, 1, n, 4).getValues();
    for (let i = 0; i < datos.length; i++) {
      if (String(datos[i][0]).toLowerCase() === correo) {
        return {
          fila: i + 2, correo,
          nombre: String(datos[i][1] || nombrePorDefecto_(correo)),
          mascota: MASCOTAS.includes(datos[i][2]) ? datos[i][2] : 'gato',
          dur: Number(datos[i][3]) || 120
        };
      }
    }
  }
  if (!crear) return null;
  const p = { correo, nombre: nombrePorDefecto_(correo), mascota: 'gato', dur: 120 };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sh.appendRow([p.correo, p.nombre, p.mascota, p.dur, new Date()]);
    p.fila = sh.getLastRow();
  } finally {
    lock.releaseLock();
  }
  return p;
}

/** Datos iniciales para la página: quién es, sus preferencias y el enlace para compartir. */
function inicio() {
  const falta = urlPermisos_();
  if (falta) return { permisos: falta };
  const p = persona_(true);
  return { correo: p.correo, nombre: p.nombre, mascota: p.mascota, dur: p.dur, url: urlApp() };
}

/** Guarda la mascota y el tiempo elegidos por la persona. */
function preferencias(mascota, dur) {
  if (!MASCOTAS.includes(mascota)) throw new Error('Mascota no válida');
  dur = Math.round(Number(dur));
  if (!(dur >= 30 && dur <= 600)) throw new Error('Tiempo no válido');
  const p = persona_(true);
  pestana_(P_PERSONAS, CAB_PERSONAS).getRange(p.fila, 3, 1, 2).setValues([[mascota, dur]]);
  return true;
}

function urlApp() {
  return URL_APP || ScriptApp.getService().getUrl();
}

const esFecha_ = f => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);

/** Guarda uno o varios cepillados de la persona que ha iniciado sesión: [{f, t:'m'|'n', p, d}] */
function registrar(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) throw new Error('Datos no válidos');
  const yo = persona_(true);
  const filas = items.map(it => {
    if (!it || !esFecha_(it.f) || !['m', 'n'].includes(it.t) || !MASCOTAS.includes(it.p)) throw new Error('Datos no válidos');
    const d = Math.round(Number(it.d));
    if (!(d >= 30 && d <= 600)) throw new Error('Duración no válida');
    return [it.f, it.t === 'm' ? 'mañana' : 'noche', yo.correo, yo.nombre, it.p, d, new Date()];
  });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = pestana_(P_REGISTRO, CAB_REGISTRO);
    sh.getRange(sh.getLastRow() + 1, 1, filas.length, CAB_REGISTRO.length).setValues(filas);
  } finally {
    lock.releaseLock();
  }
  return true;
}

/** Estrellas de la persona que ha iniciado sesión desde una fecha: {'2026-11-30': {m:1, n:1}} */
function semana(desde) {
  if (!esFecha_(desde)) throw new Error('Datos no válidos');
  const correo = correo_();
  const sh = pestana_(P_REGISTRO, CAB_REGISTRO);
  const n = sh.getLastRow() - 1;
  const out = {};
  if (n < 1) return out;
  const tz = Session.getScriptTimeZone();
  sh.getRange(2, 1, n, 3).getValues().forEach(([f, t, c]) => {
    if (f instanceof Date) f = Utilities.formatDate(f, tz, 'yyyy-MM-dd');
    f = String(f);
    if (String(c).toLowerCase() !== correo || f < desde) return;
    (out[f] = out[f] || {})[t === 'mañana' ? 'm' : 'n'] = 1;
  });
  return out;
}
