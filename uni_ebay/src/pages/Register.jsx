import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PiEnvelopeSimpleDuotone } from 'react-icons/pi'
import FormPage from '../components/FormPage'
import Field from '../components/Field'
import PasswordRules from '../components/PasswordRules'
import { isStrongPassword } from '../utils/password'
import api from '../api/axios'

export default function Register() {
  const { state } = useLocation() // the page to return to after the login
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', university: '' })
  const [universities, setUniversities] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    api.get('/universities').then(r => setUniversities(r.data)).catch(console.error)
  }, [])

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isStrongPassword(form.password)) return setError('The password does not meet all rules yet.')
    if (form.password !== form.confirmPassword) return setError('The two passwords are not the same.')
    setLoading(true)
    try {
      await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        university: form.university || null
      })
      setSuccess(true)
    } catch (err) {
      const secondsLeft = err.response?.data?.secondsLeft
      if (secondsLeft) setCountdown(secondsLeft)
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <FormPage
      Icon={PiEnvelopeSimpleDuotone}
      title="Check your email"
      text={<>We sent a link to <strong>{form.email}</strong>. Open it within 24 hours to activate your account.</>}
    >
      <div className="form-page-buttons">
        <Link to="/login" state={state} className="btn btn-ink">Log in</Link>
      </div>
    </FormPage>
  )

  return (
    <FormPage title="Register" text="An account is free. You need it to sell and to see phone numbers.">
      <form onSubmit={handleSubmit}>
        <Field
          id="name"
          label="Name"
          type="text"
          autoComplete="name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          required
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          required
        />
        <Field
          id="phone"
          label="Phone"
          hint="With country code, so that WhatsApp works. Only logged-in users see it."
          type="tel"
          autoComplete="tel"
          placeholder="+49 151 23456789"
          value={form.phone}
          onChange={e => setForm({ ...form, phone: e.target.value })}
          required
        />
        <Field
          id="university"
          label="University (optional)"
          as="select"
          value={form.university}
          onChange={e => setForm({ ...form, university: e.target.value })}
        >
          <option value="">Choose your university</option>
          {universities.map(u => <option key={u._id} value={u._id}>{u.name}, {u.city}</option>)}
        </Field>
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          required
        />
        <PasswordRules password={form.password} />
        <Field
          id="confirm"
          label="Repeat password"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
          required
        />

        {/* Right above the button, so that it is visible on phones too */}
        {error && <p className="notice notice-red" role="alert">{error}</p>}

        <button type="submit" className="btn btn-ink" disabled={loading || countdown > 0}>
          {loading ? 'Registering...' : countdown > 0 ? `Wait ${countdown} seconds` : 'Register'}
        </button>
      </form>

      <div className="form-page-links">
        <span>Already have an account? <Link to="/login" state={state} className="link">Log in</Link></span>
      </div>
    </FormPage>
  )
}
