// The backend checks the same rules (uni_ebay_backend/utils/password.js)
export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'One number', test: (p) => /\d/.test(p) },
  { label: 'One special character, like ! or -', test: (p) => /[^A-Za-z\d]/.test(p) },
]

export const isStrongPassword = (password) => PASSWORD_RULES.every((rule) => rule.test(password))
