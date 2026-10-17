import { ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

// Firebase uid plus the Firestore profile: fullName, email, role
export const currentUser = ref(null)

// Resolves once Firebase has restored any saved session
export const authReady = new Promise((resolve) => {
  onAuthStateChanged(auth, async (user) => {
    if (user === null) {
      currentUser.value = null
    } else {
      const snapshot = await getDoc(doc(db, 'users', user.uid))
      // Right after register the profile may not be written yet
      if (snapshot.exists()) currentUser.value = { uid: user.uid, ...snapshot.data() }
    }
    resolve()
  })
})

export async function register(details) {
  try {
    const credential = await createUserWithEmailAndPassword(auth, details.email.trim(), details.password)
    const profile = {
      fullName: details.fullName.trim(),
      email: credential.user.email,
      role: 'volunteer',
    }
    await setDoc(doc(db, 'users', credential.user.uid), profile)
    currentUser.value = { uid: credential.user.uid, ...profile }
    return ''
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') return 'An account with this email address already exists.'
    return 'Could not create the account. Please try again.'
  }
}

// Same message for unknown email and wrong password
export async function login(email, password) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
    const snapshot = await getDoc(doc(db, 'users', credential.user.uid))
    currentUser.value = { uid: credential.user.uid, ...snapshot.data() }
    return ''
  } catch (error) {
    if (error.code === 'auth/invalid-credential') return 'Email or password is incorrect.'
    return 'Could not log in. Please try again.'
  }
}

// Firebase emails a link for choosing a new password
export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email.trim())
    return ''
  } catch {
    return 'Could not send the reset email. Please try again.'
  }
}

export function logout() {
  currentUser.value = null
  return signOut(auth)
}
