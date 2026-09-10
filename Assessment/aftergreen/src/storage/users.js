import { computed, ref, watch } from 'vue'

const USERS_KEY = 'aftergreen.users'
const SESSION_KEY = 'aftergreen.session'

// Built-in coordinator account, stored as a salted hash only
const coordinator = {
  fullName: 'Site Coordinator',
  email: 'coordinator@aftergreen.example',
  role: 'coordinator',
  salt: 'c40fee2c70bd8bfcda91be255207b6c3',
  passwordHash: '1b7364031f7295a39efdda42da9d398470126e9c6f2c18c1afcf4895b26be712',
}

function load(key) {
  const saved = localStorage.getItem(key)
  return saved ? JSON.parse(saved) : null
}

const users = ref(load(USERS_KEY) || [coordinator])
const session = ref(load(SESSION_KEY))

watch(users, (value) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(value))
}, { deep: true })

watch(session, (value) => {
  if (value === null) localStorage.removeItem(SESSION_KEY)
  else localStorage.setItem(SESSION_KEY, JSON.stringify(value))
})

function toHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Passwords are never stored, only a salted SHA-256 hash
async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(salt + ':' + password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return toHex(new Uint8Array(digest))
}

function findUser(email) {
  const key = email.trim().toLowerCase()
  return users.value.find((u) => u.email === key) || null
}

export const currentUser = computed(() => (session.value ? findUser(session.value.email) : null))
export const isCoordinator = computed(() => currentUser.value?.role === 'coordinator')

export async function register(details) {
  const email = details.email.trim().toLowerCase()
  if (findUser(email) !== null) return 'An account with this email address already exists.'

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  users.value.push({
    fullName: details.fullName.trim(),
    email: email,
    role: 'volunteer',
    salt: salt,
    passwordHash: await hashPassword(details.password, salt),
  })
  session.value = { email: email }
  return ''
}

// Same message for unknown email and wrong password
export async function login(email, password) {
  const user = findUser(email)
  if (user === null) return 'Email or password is incorrect.'

  const hash = await hashPassword(password, user.salt)
  if (hash !== user.passwordHash) return 'Email or password is incorrect.'

  session.value = { email: user.email }
  return ''
}

export function logout() {
  session.value = null
}
