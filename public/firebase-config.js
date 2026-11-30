// Configuración de Firebase de "Hora de cepillarse".
// Cópiala de: Consola de Firebase → ⚙ Configuración del proyecto → General → Tus apps → (app web) → Configuración del SDK → "Config".
// IMPORTANTE: en authDomain pon TU-PROYECTO.web.app (no .firebaseapp.com) para que el inicio de sesión
// funcione bien en iPhone y en la app instalada.
// Estos datos no son secretos: la seguridad la dan las reglas de Firestore (firestore.rules).
window.CEPILLADO_MODO = 'firebase';
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBXsZrXYNgyX05uc21WsqN9X0IUfq8Cl7o",
  authDomain: "cepillado-familia.firebaseapp.com",
  projectId: "cepillado-familia",
  storageBucket: "cepillado-familia.firebasestorage.app",
  messagingSenderId: "165799152303",
  appId: "1:165799152303:web:38b71fac20a8335c09625a"
};
