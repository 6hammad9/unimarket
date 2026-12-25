import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PiCheckCircleDuotone } from 'react-icons/pi'
import FormPage from '../components/FormPage'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Contact() {
  const { token } = useAuth()
  const [form, setForm] = useState({ subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/messages', form, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setSuccess(true)
      setForm({ subject: '', message: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <FormPage Icon={PiCheckCircleDuotone} title="Message sent" text="Thank you. We have received your message.">
      <div className="form-page-buttons">
        <Link to="/" className="btn btn-ink">Home page</Link>
        <button onClick={() => setSuccess(false)} className="btn btn-line">Write another message</button>
      </div>
    </FormPage>
  )

  return (
    <FormPage title="Support" text="Something does not work, or you have a question? Write to us.">
      <form onSubmit={handleSubmit}>
        <Field
          id="subject"
          label="Subject"
          type="text"
          value={form.subject}
          onChange={e => setForm({ ...form, subject: e.target.value })}
          required
        />
        <Field
          id="message"
          label="Message"
          as="textarea"
          rows={6}
          value={form.message}
          onChange={e => setForm({ ...form, message: e.target.value })}
          required
        />

        {error && <p className="notice notice-red" role="alert">{error}</p>}

        <button type="submit" disabled={loading} className="btn btn-ink">
          {loading ? 'Sending...' : 'Send message'}
        </button>
      </form>
    </FormPage>
  )
}
