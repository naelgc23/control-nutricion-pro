import { initializeApp } from 'firebase/app'
import { initializeAuth, getAuth, indexedDBLocalPersistence } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyDxqFMP_QS9M8R77FHqcnoln1YZcayLhD8',
  authDomain: 'appnutrack.firebaseapp.com',
  projectId: 'appnutrack',
  storageBucket: 'appnutrack.firebasestorage.app',
  messagingSenderId: '69502119233',
  appId: '1:69502119233:web:ad5b9e357724c9998b85c0'
}

const app = initializeApp(firebaseConfig)

// Auth: persistencia en IndexedDB (la sesión sigue abierta al cerrar la app en iPhone/iPad).
// Si ya estaba inicializado (recarga en desarrollo), se reutiliza.
let auth
try {
  auth = initializeAuth(app, { persistence: indexedDBLocalPersistence })
} catch {
  auth = getAuth(app)
}

export { app, auth }
