import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { PiCheckCircleDuotone, PiLinkBreakDuotone } from 'react-icons/pi'
import FormPage from '../components/FormPage'
import api from '../api/axios'

export default function VerifyEmail() {
  const { token } = useParams()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    api.get(`/auth/verify/${token}`)
      .then(() => setStatus('success'))
      .catch((err) => setStatus(err.response ? 'wrong link' : 'no answer'))
  }, [token])

  if (status === 'loading') return <FormPage title="One moment" text="We are checking your link." />

  if (status === 'success') return (
    <FormPage Icon={PiCheckCircleDuotone} title="Email verified" text="Your account is active. You can log in now.">
      <div className="form-page-buttons">
        <Link to="/login" className="btn btn-ink">Log in</Link>
      </div>
    </FormPage>
  )

  if (status === 'no answer') return (
    <FormPage title="The server did not answer" text="Please open the link again in a moment." />
  )

  return (
    <FormPage
      Icon={PiLinkBreakDuotone}
      title="This link does not work"
      text="It is wrong, too old, or you have used it before. If you have used it before, you can log in."
    >
      <div className="form-page-buttons">
        <Link to="/login" className="btn btn-ink">Log in</Link>
        <Link to="/register" className="btn btn-line">Register again</Link>
      </div>
    </FormPage>
  )
}
