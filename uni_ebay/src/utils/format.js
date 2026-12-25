// 30 -> "30 €", 1200 -> "1.200 €", 12.5 -> "12,50 €"
export const formatPrice = (price) => {
  const value = Number(price)
  return value.toLocaleString('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  })
}

// "just now", "5 minutes ago", "8 hours ago", "yesterday", "3 days ago"
const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

export const timeAgo = (date) => {
  const minutes = Math.floor((Date.now() - new Date(date)) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return relativeTime.format(-minutes, 'minute')
  if (minutes < 24 * 60) return relativeTime.format(-Math.floor(minutes / 60), 'hour')
  return relativeTime.format(-Math.floor(minutes / 60 / 24), 'day')
}

// A small version of a photo for lists. Cloudinary makes it from the original.
export const smallPhoto = (url) =>
  url?.replace('/image/upload/', '/image/upload/c_fill,w_440,h_440,q_auto,f_auto/')

// "+49 (0)176 123" and "0049 176 123" -> "+49176123", "0176 123" -> "0176123"
const dialNumber = (phone) =>
  phone
    .replace(/\(0\)/g, '')
    .replace(/[^\d+]/g, '')
    .replace(/^00/, '+')
    .replace(/^\+490/, '+49')

export const callLink = (phone) => `tel:${dialNumber(phone)}`

// WhatsApp needs the country code. If the seller did not write one, there is
// no WhatsApp link (null), because a guessed code could reach a stranger.
export const whatsappLink = (phone, text) => {
  const number = dialNumber(phone)
  if (!/^\+\d{8,15}$/.test(number)) return null
  return `https://wa.me/${number.slice(1)}?text=${encodeURIComponent(text)}`
}
