import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  setDoc
} from 'firebase/firestore'
import { app } from './firebase'

let db
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache(),
    experimentalAutoDetectLongPolling: true
  })
} catch {
  db = getFirestore(app)
}

export {
  collection,
  db,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc
}
