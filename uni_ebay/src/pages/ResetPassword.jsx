import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PiCheckCircleDuotone } from 'react-icons/pi'
import FormPage from '../components/FormPage'
import Field from '../components/Field'
import PasswordRules from '../components/PasswordRules'
import { isStrongPassword } from '../utils/password'
import api from '../api/axios'

export default function ResetPassword() {
  const { token } = useParams()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isStrongPassword(form.password)) return setError('The password does not meet all rules yet.')
    if (form.password !== form.confirmPassword) return setError('The two passwords are not the same.')

    setLoading(true)
    try {
      await api.post(`/auth/reset-password/${token}`, { password: form.password })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <FormPage Icon={PiCheckCircleDuotone} title="Password changed" text="You can log in with your new password now.">
      <div className="form-page-buttons">
        <Link to="/login" className="btn btn-ink">Log in</Link>
      </div>
    </FormPage>
  )

  return (
    <FormPage title="New password">
      <form onSubmit={handleSubmit}>
        <Field
          id="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          required
        />
        <PasswordRules password={form.password} />
        <Field
          id="confirm"
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
          required
        />

        {error && <p className="notice notice-red" role="alert">{error}</p>}

        <button type="submit" className="btn btn-ink" disabled={loading}>
          {loading ? 'Saving...' : 'Save password'}
        </button>
      </form>
    </FormPage>
  )
}
