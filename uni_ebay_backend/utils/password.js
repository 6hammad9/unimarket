// One rule for register, reset and change. The website shows the same rules
// while typing (uni_ebay/src/utils/password.js).
export const isStrongPassword = (password) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(password)

export const PASSWORD_MESSAGE =
  'Password must be at least 8 characters and include uppercase, lowercase, number and special character'
