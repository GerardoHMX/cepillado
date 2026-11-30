// Conexión de "Hora de cepillarse" con Firebase: inicio de sesión con Google + Firestore.
// La página principal usa window.CEPILLADO_API; este módulo lo crea cuando hay una sesión válida.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup,
  signInWithRedirect, getRedirectResult, signOut
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

const $ = id => document.getElementById(id);
const MASCOTAS = ['gato', 'oso', 'rana', 'pinguino', 'zorro', 'pulpo'];
const show = id => window.cepilladoShow && window.cepilladoShow(id);

function pantallaEntrada(titulo, texto, { entrar = false, otra = false } = {}) {
  window.CEPILLADO_API = null;
  $('loginTitle').textContent = titulo;
  $('loginMsg').textContent = texto;
  $('btnLogin').hidden = !entrar;
  $('btnOtra').hidden = !otra;
  show('login');
}

const cfg = window.FIREBASE_CONFIG;
const configurado = !!(cfg && cfg.apiKey && !/PEGA/.test(cfg.apiKey));
if (!configurado) {
  pantallaEntrada('Falta configurar', 'Copia la configuración de tu proyecto de Firebase en el archivo firebase-config.js.');
} else iniciar();

function iniciar() {

const app = initializeApp(cfg);
const auth = getAuth(app);
auth.languageCode = 'es';
const db = getFirestore(app);

// En la app instalada (pantalla completa) las ventanas emergentes fallan: se usa redirección.
const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

async function entrar() {
  const prov = new GoogleAuthProvider();
  prov.setCustomParameters({ prompt: 'select_account' });
  $('loginMsg').textContent = 'Abriendo Google…';
  try {
    if (instalada) await signInWithRedirect(auth, prov);
    else await signInWithPopup(auth, prov);
  } catch (e) {
    const c = e && e.code;
    if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') {
      return signInWithRedirect(auth, prov);
    }
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') {
      $('loginMsg').textContent = 'Entra con tu cuenta de Google para guardar tus estrellas.';
      return;
    }
    $('loginMsg').textContent = 'No se pudo iniciar sesión (' + (c || e.message) + ').';
  }
}
$('btnLogin').addEventListener('click', entrar);
$('btnOtra').addEventListener('click', async () => { await signOut(auth); entrar(); });
$('pLogout').hidden = false;
$('pLogout').addEventListener('click', async () => {
  $('sheet').hidden = true;
  await signOut(auth);
});

getRedirectResult(auth).catch(e => {
  $('loginMsg').textContent = 'No se pudo iniciar sesión (' + ((e && e.code) || e) + ').';
});

const conTiempo = (p, ms = 10000) => Promise.race([
  p, new Promise((_, no) => setTimeout(() => no(new Error('Sin conexión')), ms))
]);
const nombrePila = u => ((u.displayName || u.email || '').split(/[\s@._-]/)[0] || '').slice(0, 20);
const sinPermiso = e => e && (e.code === 'permission-denied' || /permission/i.test(e.message || ''));

function crearApi(user) {
  const correo = (user.email || '').toLowerCase();
  const perfil = doc(db, 'usuarios', user.uid);
  const cepillados = collection(perfil, 'cepillados');
  return {
    async inicio() {
      const s = await conTiempo(getDoc(perfil));
      const d = s.exists() ? s.data() : null;
      return {
        correo,
        nombre: (d && d.nombre) || nombrePila(user),
        mascota: (d && MASCOTAS.includes(d.mascota)) ? d.mascota : 'gato',
        dur: (d && d.dur) || 120,
        nuevo: !d
      };
    },
    async preferencias(mascota, dur, nombre) {
      const n = String(nombre || nombrePila(user) || 'Yo').trim().slice(0, 20) || 'Yo';
      await conTiempo(setDoc(perfil, {
        nombre: n, mascota, dur: Math.round(dur), correo: user.email, actualizado: serverTimestamp()
      }, { merge: true }));
      return true;
    },
    // Un documento por día y turno (AAAA-MM-DD_m / _n): reenviar no duplica nada.
    async registrar(items) {
      await conTiempo(Promise.all(items.map(it => setDoc(doc(cepillados, `${it.f}_${it.t}`), {
        f: it.f, t: it.t, p: it.p, d: Math.round(it.d), ts: serverTimestamp()
      }))));
      return true;
    },
    async semana(desde) {
      const r = await conTiempo(getDocs(query(cepillados, where('f', '>=', desde))));
      const out = {};
      r.forEach(s => { const x = s.data(); (out[x.f] = out[x.f] || {})[x.t] = 1; });
      return out;
    }
  };
}

onAuthStateChanged(auth, async user => {
  if (!user) {
    pantallaEntrada('¡Hola!', 'Entra con tu cuenta de Google para guardar tus estrellas.', { entrar: true });
    return;
  }
  // Comprobar que la cuenta está en la lista de la familia (lo decide firestore.rules).
  try {
    await conTiempo(getDoc(doc(db, 'usuarios', user.uid)));
  } catch (e) {
    if (sinPermiso(e)) {
      pantallaEntrada('Cuenta no autorizada',
        `La cuenta ${user.email} no está en la lista de la familia. Pide que la añadan o entra con otra cuenta.`,
        { otra: true });
      return;
    }
    // Sin conexión: seguimos; los cepillados se guardan en cola y se envían después.
  }
  window.CEPILLADO_API = crearApi(user);
  window.dispatchEvent(new Event('cepillado-api'));
});
}
