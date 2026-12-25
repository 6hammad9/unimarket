import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PiCheck, PiTrash } from 'react-icons/pi'
import Page from '../components/Page'
import CategoryIcon from '../components/CategoryIcon'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { categoryName } from '../utils/categories'
import { formatPrice, smallPhoto } from '../utils/format'
import './Dashboard.css'

export default function Dashboard() {
  const { token } = useAuth()
  const [listings, setListings] = useState(null) // null while loading
  const [error, setError] = useState('')

  const headers = { Authorization: `Bearer ${token}` }
  const showError = (err) => setError(err.response?.data?.message || 'The server did not answer. Please try again.')

  useEffect(() => {
    api.get('/listings/my', { headers })
      .then(res => setListings(res.data))
      .catch(showError)
  }, [])

  const handleMarkSold = async (id) => {
    setError('')
    try {
      await api.put(`/listings/${id}/sold`, {}, { headers })
      setListings(listings.map(l => l._id === id ? { ...l, sold: true } : l))
    } catch (err) {
      showError(err)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return
    setError('')
    try {
      await api.delete(`/listings/${id}`, { headers })
      setListings(listings.filter(l => l._id !== id))
    } catch (err) {
      showError(err)
    }
  }

  const sold = listings?.filter(l => l.sold).length

  return (
    <Page className="wrap dash">
      <h1>My listings</h1>
      {listings?.length > 0 && <p className="dash-count">{listings.length - sold} for sale, {sold} sold</p>}

      {error && <p className="notice notice-red" role="alert">{error}</p>}
      {!listings && !error && <p className="dash-empty" role="status">Loading...</p>}

      {listings?.length === 0 && (
        <div className="dash-empty">
          <p>You have no listings yet.</p>
          <Link to="/create" className="btn btn-ink">Sell something</Link>
        </div>
      )}

      <ul>
        {listings?.map(({ _id, title, price, category, images, sold }) => (
          <li key={_id} className="dash-item">
            <Link to={`/listings/${_id}`} className="dash-link">
              <span className={`dash-photo tint-${category}`}>
                {images?.[0] ? <img src={smallPhoto(images[0])} alt="" /> : <CategoryIcon category={category} size={30} />}
              </span>
              <span className="dash-text">
                <strong>{title}</strong>
                <span>{formatPrice(price)}</span>
                <span className="dash-meta">{categoryName(category)}{sold && ' · Sold'}</span>
              </span>
            </Link>
            <div className="dash-buttons">
              {!sold && (
                <button onClick={() => handleMarkSold(_id)} className="btn btn-line btn-small">
                  <PiCheck size={17} /> Mark as sold
                </button>
              )}
              <button onClick={() => handleDelete(_id)} className="btn btn-red btn-small">
                <PiTrash size={17} /> Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Page>
  )
}
