// Visitors type normal text. Signs like ( or + must not be read as search patterns.
export const plainText = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
