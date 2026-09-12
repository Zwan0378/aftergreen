import { computed, ref } from 'vue'

// Built-in coordinator account, stored as a salted hash only
const coordinator = {
  fullName: 'Site Coordinator',
  email: 'coordinator@aftergreen.example',
  role: 'coordinator',
  salt: 'c40fee2c70bd8bfcda91be255207b6c3',
  passwordHash: '1b7364031f7295a39efdda42da9d398470126e9c6f2c18c1afcf4895b26be712',
}

const savedUsers = localStorage.getItem('aftergreen.users')
const users = ref(savedUsers ? JSON.parse(savedUsers) : [coordinator])

const currentEmail = ref(localStorage.getItem('aftergreen.session'))

function saveUsers() {
  localStorage.setItem('aftergreen.users', JSON.stringify(users.value))
}

function toHex(bytes) {
  let hex = ''
  for (const b of bytes) hex += b.toString(16).padStart(2, '0')
  return hex
}

// Passwords are never stored, only a salted SHA-256 hash
async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(salt + ':' + password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return toHex(new Uint8Array(digest))
}

function findUser(email) {
  const key = email.trim().toLowerCase()
  for (const user of users.value) {
    if (user.email === key) return user
  }
  return null
}

export const currentUser = computed(() => {
  if (currentEmail.value === null) return null
  return findUser(currentEmail.value)
})

export async function register(details) {
  const email = details.email.trim().toLowerCase()
  if (findUser(email) !== null) return 'An account with this email address already exists.'

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  const passwordHash = await hashPassword(details.password, salt)

  users.value.push({
    fullName: details.fullName.trim(),
    email: email,
    role: 'volunteer',
    salt: salt,
    passwordHash: passwordHash,
  })
  saveUsers()

  currentEmail.value = email
  localStorage.setItem('aftergreen.session', email)
  return ''
}

// Same message for unknown email and wrong password
export async function login(email, password) {
  const user = findUser(email)
  if (user === null) return 'Email or password is incorrect.'

  const hash = await hashPassword(password, user.salt)
  if (hash !== user.passwordHash) return 'Email or password is incorrect.'

  currentEmail.value = user.email
  localStorage.setItem('aftergreen.session', user.email)
  return ''
}

export function logout() {
  currentEmail.value = null
  localStorage.removeItem('aftergreen.session')
}
