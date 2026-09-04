import { ref } from 'vue'

const USERNAME = 'admin'
const PASSWORD = 'Password123!'

export const isAuthenticated = ref(false)

export const login = (username, password) => {
    if (username === USERNAME && password === PASSWORD) {
        isAuthenticated.value = true
        return true
    }
    return false
}

export const logout = () => {
    isAuthenticated.value = false
}
