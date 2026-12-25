import { PiArmchairDuotone, PiBookOpenDuotone, PiHeadphonesDuotone, PiPackageDuotone, PiTShirtDuotone } from 'react-icons/pi'

const ICONS = {
  books: PiBookOpenDuotone,
  electronics: PiHeadphonesDuotone,
  clothing: PiTShirtDuotone,
  furniture: PiArmchairDuotone,
  other: PiPackageDuotone,
}

export default function CategoryIcon({ category, size }) {
  const Icon = ICONS[category] || PiPackageDuotone
  return <Icon size={size} />
}
