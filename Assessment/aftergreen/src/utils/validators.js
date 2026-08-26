// 表单校验规则（BR B.1）
// 每个函数检查一个字段，没问题就返回空字符串，有问题就返回要显示给用户的话。

// 1. 姓名：必填 + 长度 2 到 60 + 只能是字母
export function checkFullName(value) {
  const name = value.trim()
  if (name === '') return 'Full name is required.'
  if (name.length < 2) return 'Full name must be at least 2 characters.'
  if (name.length > 60) return 'Full name must be 60 characters or fewer.'
  // \p{L} 匹配任何语言的字母，所以 O'Brien、Nguyễn 都能通过
  if (!/^[\p{L}][\p{L}\s'.-]*$/u.test(name)) {
    return 'Use letters, spaces, hyphens and apostrophes only.'
  }
  return ''
}

// 2. 邮箱：必填 + 格式要像 name@example.com
export function checkEmail(value) {
  const email = value.trim()
  if (email === '') return 'Email address is required.'
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
    return 'Enter an email address in the format name@example.com.'
  }
  return ''
}

// 3. 手机：必填 + 澳洲手机号（04 开头 10 位，或 +614 开头）
export function checkMobile(value) {
  const digits = value.replace(/[\s()-]/g, '')
  if (digits === '') return 'Mobile number is required.'
  if (!/^(\+?61|0)4\d{8}$/.test(digits)) {
    return 'Enter an Australian mobile number, for example 0412 345 678.'
  }
  return ''
}

// 4. 人数：必填 + 整数 + 在 1 到剩余名额之间
export function checkPartySize(value, max) {
  if (value === '' || value === null) return 'Number of people is required.'
  const n = Number(value)
  if (!Number.isInteger(n)) return 'Number of people must be a whole number.'
  if (n < 1 || n > max) return `Number of people must be between 1 and ${max}.`
  return ''
}

// 5. 无障碍需求：下拉必须选一项
export function checkAccessNeeds(value) {
  if (value === '') return 'Access needs is required.'
  return ''
}

// 6. 备注：可以不填，但最多 200 字
export function checkNotes(value) {
  if (value.length > 200) return 'Notes must be 200 characters or fewer.'
  return ''
}

// 7. 同意框：必须勾上
export function checkConsent(value) {
  if (value !== true) {
    return 'You must confirm you have read the site safety briefing to register.'
  }
  return ''
}

// 首页查询框：必填 + 如果输入的全是数字，那必须正好四位
export function checkPostcodeInput(value) {
  const term = value.trim()
  if (term === '') return 'A postcode or precinct name is required.'
  if (/^\d+$/.test(term) && term.length !== 4) {
    return 'A Victorian postcode is exactly four digits, for example 3053.'
  }
  return ''
}
