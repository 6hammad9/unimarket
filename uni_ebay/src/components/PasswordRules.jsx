import { PiCheckCircleFill, PiCircle } from 'react-icons/pi'
import { PASSWORD_RULES } from '../utils/password'

// Shows which rules a new password already meets
export default function PasswordRules({ password }) {
  return (
    <ul className="password-rules">
      {PASSWORD_RULES.map(({ label, test }) => {
        const met = test(password)
        return (
          <li key={label} className={met ? 'met' : ''}>
            {met ? <PiCheckCircleFill size={18} /> : <PiCircle size={18} />}
            {label}
            {met && <span className="sr-only">: done</span>}
          </li>
        )
      })}
    </ul>
  )
}
