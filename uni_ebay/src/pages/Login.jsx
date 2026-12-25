import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import FormPage from '../components/FormPage'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/login', form)
      login(res.data.token, res.data.user)
      // Back to the page the visitor came from, for example a listing
      const from = state?.from || { pathname: '/' }
      navigate(from, { replace: true, state: from.state })
    } catch (err) {
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <FormPage title="Log in" text="You need an account to sell and to see phone numbers.">
      <form onSubmit={handleSubmit}>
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
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          required
        />

        {error && <p className="notice notice-red" role="alert">{error}</p>}

        <button type="submit" className="btn btn-ink" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <div className="form-page-links">
        <span>No account yet? <Link to="/register" state={state} className="link">Register</Link></span>
        <Link to="/forgot-password" state={state} className="link">Forgot password?</Link>
      </div>
    </FormPage>
  )
}
