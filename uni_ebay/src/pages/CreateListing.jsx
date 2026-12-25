import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PiCameraDuotone, PiXBold } from 'react-icons/pi'
import FormPage from '../components/FormPage'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { CATEGORIES, categoryName } from '../utils/categories'

// The same limits as in the backend (utils/cloudinary.js)
const MAX_PHOTOS = 5
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_PHOTO_SIZE = 5 * 1024 * 1024

export default function CreateListing() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    category: 'books',
  })
  const [photos, setPhotos] = useState([]) // { file, url }, the url is only for the preview
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('') // text on the button while something is sent

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleAddPhotos = (e) => {
    const files = Array.from(e.target.files)
    e.target.value = '' // so that the same photo can be chosen again
    if (photos.length + files.length > MAX_PHOTOS) {
      return setError(`You can add up to ${MAX_PHOTOS} photos.`)
    }
    const wrongType = files.find(file => !PHOTO_TYPES.includes(file.type))
    if (wrongType) return setError(`"${wrongType.name}" is not a JPG, PNG or WEBP photo.`)
    const tooBig = files.find(file => file.size > MAX_PHOTO_SIZE)
    if (tooBig) return setError(`"${tooBig.name}" is larger than 5 MB.`)
    setError('')
    setPhotos([...photos, ...files.map(file => ({ file, url: URL.createObjectURL(file) }))])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const headers = { Authorization: `Bearer ${token}` }

    try {
      let images = []

      // The photos first, because the listing needs their addresses
      if (photos.length > 0) {
        setProgress('Uploading photos...')
        const formData = new FormData()
        photos.forEach(photo => formData.append('images', photo.file))
        const res = await api.post('/upload', formData, { headers })
        images = res.data.urls
      }

      setProgress('Posting...')
      await api.post('/listings', { ...form, price: Number(form.price), images }, { headers })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
      setProgress('')
    }
  }

  return (
    <FormPage title="Sell something">
      <form onSubmit={handleSubmit}>
        <div className="field">
          <div className="field-label">Photos</div>
          <div className="photos">
            {photos.map((photo, i) => (
              <div key={photo.url} className="photo">
                <img src={photo.url} alt={`Photo ${i + 1}`} />
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setPhotos(photos.filter(p => p !== photo))}
                >
                  <PiXBold size={13} />
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label className="photo-add">
                <PiCameraDuotone size={30} />
                Add
                <input
                  type="file"
                  aria-label="Add photos"
                  accept={PHOTO_TYPES.join()}
                  multiple
                  onChange={handleAddPhotos}
                  className="sr-only"
                />
              </label>
            )}
          </div>
          <p className="hint">Up to {MAX_PHOTOS} photos. The first one is shown in the list.</p>
        </div>

        <Field
          id="title"
          name="title"
          label="Title"
          type="text"
          placeholder="Calculus textbook, 3rd edition"
          value={form.title}
          onChange={handleChange}
          required
        />

        <div className="field-row">
          <Field id="category" name="category" label="Category" as="select" value={form.category} onChange={handleChange}>
            {CATEGORIES.map(category => (
              <option key={category} value={category}>{categoryName(category)}</option>
            ))}
          </Field>
          <Field
            id="price"
            name="price"
            label="Price in €"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />
        </div>

        <Field
          id="description"
          name="description"
          label="Description"
          as="textarea"
          rows={5}
          placeholder="How old is it? Does everything work?"
          value={form.description}
          onChange={handleChange}
          required
        />

        {error && <p className="notice notice-red" role="alert">{error}</p>}

        <button type="submit" className="btn btn-ink" disabled={progress !== ''}>
          {progress || 'Post listing'}
        </button>
      </form>
    </FormPage>
  )
}
