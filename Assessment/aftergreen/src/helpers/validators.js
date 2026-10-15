export function checkFullName(value) {
  const name = value.trim()
  if (name === '') return 'Full name is required.'
  if (name.length < 2) return 'Full name must be at least 2 characters.'
  if (name.length > 60) return 'Full name must be 60 characters or fewer.'
  if (!/^[A-Za-z][A-Za-z\s'.-]*$/.test(name)) {
    return 'Use letters, spaces, hyphens and apostrophes only.'
  }
  return ''
}

export function checkEmail(value) {
  const email = value.trim()
  if (email === '') return 'Email address is required.'
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
    return 'Enter an email address in the format name@example.com.'
  }
  return ''
}

export function checkPassword(value) {
  if (value === '') return 'Password is required.'
  if (value.length < 8) return 'Password must be at least 8 characters.'
  if (!/[a-z]/i.test(value) || !/\d/.test(value)) {
    return 'Password must include at least one letter and one number.'
  }
  return ''
}

export function checkPasswordConfirm(value, password) {
  if (value === '') return 'Please confirm your password.'
  if (value !== password) return 'Passwords do not match.'
  return ''
}
