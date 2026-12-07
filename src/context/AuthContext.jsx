import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential
} from 'firebase/auth'
import { auth } from '../firebase'

const AuthContext = createContext(null)

// Traduce los códigos de error de Firebase a mensajes claros
export function authErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-email':
      return 'El correo no es válido.'
    case 'auth/missing-password':
      return 'Introduce la contraseña.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos.'
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con ese correo. Inicia sesión.'
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.'
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos y vuelve a probar.'
    case 'auth/network-request-failed':
      return 'Sin conexión. Comprueba tu internet e inténtalo de nuevo.'
    case 'auth/requires-recent-login':
      return 'Por seguridad, cierra sesión, vuelve a entrar y repite la operación.'
    default:
      return 'Ha ocurrido un error. Inténtalo de nuevo.'
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [emailVerified, setEmailVerified] = useState(false)
  const [verificationSendError, setVerificationSendError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setEmailVerified(currentUser?.emailVerified ?? false)
      if (!currentUser || currentUser.emailVerified) {
        setVerificationSendError('')
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const register = async (email, password) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    try {
      await sendEmailVerification(credential.user)
      setVerificationSendError('')
    } catch (error) {
      console.error('No se pudo enviar el correo de verificación', error)
      setVerificationSendError(authErrorMessage(error))
    }
    return credential
  }

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password)

  const logout = () => signOut(auth)

  const resetPassword = (email) => sendPasswordResetEmail(auth, email)

  const resendVerification = async () => {
    const current = auth.currentUser
    if (!current) {
      throw new Error('No hay una sesión activa para reenviar la verificación.')
    }
    await sendEmailVerification(current)
    setVerificationSendError('')
  }

  const refreshVerification = useCallback(async () => {
    const current = auth.currentUser
    if (!current) {
      setEmailVerified(false)
      return false
    }

    await current.reload()
    const verified = current.emailVerified
    if (verified) {
      await current.getIdToken(true)
    }
    setEmailVerified(verified)
    return verified
  }, [])

  // Apple exige poder eliminar la cuenta desde la app.
  // Pide la contraseña, borra los datos de la nube y después la cuenta.
  const deleteAccount = async (password) => {
    const current = auth.currentUser
    if (!current) return

    const credential = EmailAuthProvider.credential(current.email, password)
    await reauthenticateWithCredential(current, credential)

    // Primero los datos (después de borrar la cuenta ya no habría permiso)
    const { collection, db, deleteDoc, getDocs } = await import('../firebaseFirestore.js')
    const snapshot = await getDocs(collection(db, 'users', current.uid, 'data'))
    await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)))

    await deleteUser(current)

    // Limpia también la copia local que quedó en este dispositivo
    try {
      window.localStorage.clear()
    } catch (e) {
      console.error('No se pudo limpiar el almacenamiento local', e)
    }
  }

  const value = {
    user,
    emailVerified,
    verificationSendError,
    loading,
    register,
    login,
    logout,
    resetPassword,
    resendVerification,
    refreshVerification,
    deleteAccount
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }
  return context
}
