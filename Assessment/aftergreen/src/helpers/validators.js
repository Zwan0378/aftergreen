export function checkFullName(value) {
  const name = value.trim()
  if (name === '') return 'Full name is required.'
  if (name.length < 2) return 'Full name must be at least 2 characters.'
  if (name.length > 60) return 'Full name must be 60 characters or fewer.'
  if (!/^[\p{L}][\p{L}\s'.-]*$/u.test(name)) {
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

export function checkMobile(value) {
  const digits = value.replace(/[\s()-]/g, '')
  if (digits === '') return 'Mobile number is required.'
  if (!/^(\+?61|0)4\d{8}$/.test(digits)) {
    return 'Enter an Australian mobile number, for example 0412 345 678.'
  }
  return ''
}

export function checkPartySize(value, max) {
  if (value === '') return 'Number of people is required.'
  if (!Number.isInteger(value)) return 'Number of people must be a whole number.'
  if (value < 1 || value > max) return `Number of people must be between 1 and ${max}.`
  return ''
}

export function checkAccessNeeds(value) {
  if (value === '') return 'Access needs is required.'
  return ''
}

export function checkNotes(value) {
  if (value.length > 200) return 'Notes must be 200 characters or fewer.'
  return ''
}

export function checkConsent(value) {
  if (value !== true) {
    return 'You must confirm you have read the site safety briefing to register.'
  }
  return ''
}

export function checkPostcodeInput(value) {
  const term = value.trim()
  if (term === '') return 'A postcode or precinct name is required.'
  if (/^\d+$/.test(term) && term.length !== 4) {
    return 'A Victorian postcode is exactly four digits, for example 3053.'
  }
  return ''
}


export function checkPassword(value) {
  if (value === '') return 'Password is required.'
  if (value.length < 8) return 'Password must be at least 8 characters.'
  if (value.length > 64) return 'Password must be 64 characters or fewer.'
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
