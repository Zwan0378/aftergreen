import { ref } from 'vue'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

export const firebaseUser = ref(null)

// The role of a user is stored in the Firebase Auth displayName field
export const firebaseRole = ref(null)

export const watchFirebaseUser = () => {
    onAuthStateChanged(getAuth(), (user) => {
        firebaseUser.value = user
        firebaseRole.value = user ? user.displayName : null
    })
}

// Used by the router guard, it waits until Firebase knows who is signed in
export const getFirebaseUserOnce = () => {
    return new Promise((resolve, reject) => {
        const stop = onAuthStateChanged(
            getAuth(),
            (user) => {
                stop()
                resolve(user)
            },
            reject
        )
    })
}
