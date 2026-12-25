export const CATEGORIES = ['books', 'electronics', 'clothing', 'furniture', 'other']

// "books" -> "Books"
export const categoryName = (category) => category.charAt(0).toUpperCase() + category.slice(1)
