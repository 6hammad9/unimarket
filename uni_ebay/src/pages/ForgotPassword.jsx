import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PiEnvelopeSimpleDuotone } from 'react-icons/pi'
import FormPage from '../components/FormPage'
import Field from '../components/Field'
import api from '../api/axios'

export default function ForgotPassword() {
  const { state } = useLocation() // the page to return to after the login
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <FormPage
      Icon={PiEnvelopeSimpleDuotone}
      title="Check your email"
      text={<>We sent a link to <strong>{email}</strong>. It works for one hour.</>}
    >
      <div className="form-page-buttons">
        <Link to="/login" state={state} className="btn btn-ink">Log in</Link>
      </div>
    </FormPage>
  )

  return (
    <FormPage title="Forgot password" text="Enter your email address. We will send you a link to choose a new password.">
      <form onSubmit={handleSubmit}>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        {error && <p className="notice notice-red" role="alert">{error}</p>}

        <button type="submit" className="btn btn-ink" disabled={loading}>
          {loading ? 'Sending...' : 'Send link'}
        </button>
      </form>

      <div className="form-page-links">
        <Link to="/login" state={state} className="link">Back to login</Link>
      </div>
    </FormPage>
  )
}
