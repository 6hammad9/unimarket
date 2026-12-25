import { useState, useEffect } from 'react'
import FormPage from '../components/FormPage'
import Field from '../components/Field'
import PasswordRules from '../components/PasswordRules'
import { isStrongPassword } from '../utils/password'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const NO_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' }

const Message = ({ type, text }) => text && (
  <p className={`notice ${type === 'error' ? 'notice-red' : ''}`} role="alert">{text}</p>
)

export default function Profile() {
  const { user, token, updateUser } = useAuth()
  const [universities, setUniversities] = useState([])
  const [profile, setProfile] = useState({ name: '', phone: '', university: '' })
  const [passwords, setPasswords] = useState(NO_PASSWORDS)
  const [profileMsg, setProfileMsg] = useState({})
  const [passwordMsg, setPasswordMsg] = useState({})
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, uniRes] = await Promise.all([
          api.get('/users/profile', { headers }),
          api.get('/universities')
        ])
        const u = profileRes.data
        setProfile({
          name: u.name || '',
          phone: u.phone || '',
          university: u.university?._id || u.university || ''
        })
        setUniversities(uniRes.data)
      } catch (err) {
        console.error(err)
        setProfileMsg({ type: 'error', text: 'Your details could not be loaded. Please reload the page.' })
      }
    }
    fetchData()
  }, [])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setProfileMsg({})
    setProfileLoading(true)
    try {
      const res = await api.put('/users/profile', profile, { headers })
      setProfileMsg({ type: 'success', text: 'Saved.' })
      // Update auth context so navbar reflects new name
      updateUser({
        ...user,
        name: res.data.user.name,
        phone: res.data.user.phone,
        university: res.data.user.university
      })
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'The server did not answer. Please try again.' })
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSave = async (e) => {
    e.preventDefault()
    setPasswordMsg({})
    if (!isStrongPassword(passwords.newPassword)) {
      return setPasswordMsg({ type: 'error', text: 'The new password does not meet all rules yet.' })
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      return setPasswordMsg({ type: 'error', text: 'The two new passwords are not the same.' })
    }
    setPasswordLoading(true)
    try {
      await api.put('/users/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      }, { headers })
      setPasswordMsg({ type: 'success', text: 'Your password is changed.' })
      setPasswords(NO_PASSWORDS)
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.response?.data?.message || 'The server did not answer. Please try again.' })
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <FormPage title="Profile" text={user?.email}>
      <form onSubmit={handleProfileSave}>
        <Field
          id="name"
          label="Name"
          type="text"
          autoComplete="name"
          value={profile.name}
          onChange={e => setProfile({ ...profile, name: e.target.value })}
          required
        />
        <Field
          id="phone"
          label="Phone"
          hint="With country code, so that WhatsApp works. Only logged-in users see it."
          type="tel"
          autoComplete="tel"
          placeholder="+49 151 23456789"
          value={profile.phone}
          onChange={e => setProfile({ ...profile, phone: e.target.value })}
          required
        />
        <Field
          id="university"
          label="University"
          as="select"
          value={profile.university}
          onChange={e => setProfile({ ...profile, university: e.target.value })}
        >
          <option value="">No university</option>
          {universities.map(u => <option key={u._id} value={u._id}>{u.name}, {u.city}</option>)}
        </Field>

        <Message {...profileMsg} />

        <button type="submit" disabled={profileLoading} className="btn btn-ink">
          {profileLoading ? 'Saving...' : 'Save'}
        </button>
      </form>

      <section className="form-page-section">
        <h2>Change password</h2>
        <form onSubmit={handlePasswordSave}>
          <Field
            id="current"
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={passwords.currentPassword}
            onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })}
            required
          />
          <Field
            id="new"
            label="New password"
            type="password"
            autoComplete="new-password"
            value={passwords.newPassword}
            onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
            required
          />
          <PasswordRules password={passwords.newPassword} />
          <Field
            id="confirm"
            label="Repeat new password"
            type="password"
            autoComplete="new-password"
            value={passwords.confirmPassword}
            onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            required
          />

          <Message {...passwordMsg} />

          <button type="submit" disabled={passwordLoading} className="btn btn-ink">
            {passwordLoading ? 'Changing...' : 'Change password'}
          </button>
        </form>
      </section>
    </FormPage>
  )
}
