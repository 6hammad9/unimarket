import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { PiArrowLeft, PiCheck, PiMapPin, PiPhone, PiTrash, PiWhatsappLogo } from 'react-icons/pi'
import Page from '../components/Page'
import FormPage from '../components/FormPage'
import CategoryIcon from '../components/CategoryIcon'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { categoryName } from '../utils/categories'
import { formatPrice, smallPhoto, timeAgo, callLink, whatsappLink } from '../utils/format'
import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [noAnswer, setNoAnswer] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        // The API sends the seller's phone only when a valid token comes with the request
        const headers = token ? { Authorization: `Bearer ${token}` } : {}
        const res = await api.get(`/listings/${id}`, { headers })
        setListing(res.data)
      } catch (err) {
        console.error(err)
        setNoAnswer(!err.response)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id, token])

  const handleMarkSold = async () => {
    setBusy(true)
    setError('')
    try {
      await api.put(`/listings/${id}/sold`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setListing({ ...listing, sold: true })
    } catch (err) {
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this listing?')) return
    setBusy(true)
    setError('')
    try {
      await api.delete(`/listings/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'The server did not answer. Please try again.')
      setBusy(false)
    }
  }

  if (loading) return <Page className="wrap pd-loading"><p role="status">Loading...</p></Page>

  if (!listing) return (
    <FormPage
      title={noAnswer ? 'The server did not answer' : 'Listing not found'}
      text={noAnswer ? 'Please reload the page in a moment.' : 'It was deleted, or the link is wrong.'}
    >
      <div className="form-page-buttons">
        <Link to="/browse" className="btn btn-ink">See all listings</Link>
      </div>
    </FormPage>
  )

  const { title, category, images, university, seller, sold } = listing
  const isOwner = user && user.id === seller?._id
  const phone = user && seller?.phone
  const whatsapp = phone && whatsappLink(phone, `Hi! Is "${title}" from UniMarket still available?`)

  return (
    <Page className="wrap pd">
      {/* Back to the list the visitor came from, with its filters and at the same place */}
      <Link to={location.state?.list || '/browse'} state={{ returning: true }} className="pd-back">
        <PiArrowLeft size={18} /> Back to listings
      </Link>

      <div className="pd-photos">
        <div className={`pd-photo ${images?.length ? '' : `tint-${category}`} ${sold ? 'is-sold' : ''}`}>
          {images?.[activeImage]
            ? <img src={images[activeImage]} alt={title} />
            : <CategoryIcon category={category} size={120} />}
          {sold && <span className="pd-sold-tag">Sold</span>}
        </div>

        {images?.length > 1 && (
          <div className="pd-thumbs">
            {images.map((image, i) => (
              <button
                key={image}
                className={activeImage === i ? 'active' : ''}
                aria-label={`Show photo ${i + 1}`}
                onClick={() => setActiveImage(i)}
              >
                <img src={smallPhoto(image)} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pd-info">
        <h1 className="pd-title">{title}</h1>
        <p className="pd-price">{formatPrice(listing.price)}</p>
        {university && (
          <p className="pd-place"><PiMapPin /> {university.name}, {university.city}</p>
        )}
        <p className="pd-time">{categoryName(category)} · posted {timeAgo(listing.createdAt)}</p>

        {isOwner ? (
          <section className="pd-box pd-owner">
            <h2>{sold ? 'You sold this item' : 'This is your listing'}</h2>
            {error && <p className="notice notice-red" role="alert">{error}</p>}
            <div className="pd-buttons">
              {!sold && (
                <button onClick={handleMarkSold} disabled={busy} className="btn btn-ink">
                  <PiCheck /> Mark as sold
                </button>
              )}
              <button onClick={handleDelete} disabled={busy} className="btn btn-red">
                <PiTrash /> Delete
              </button>
            </div>
          </section>
        ) : sold ? (
          <section className="pd-box pd-sold">
            <h2>This item is sold</h2>
            <Link to={`/browse?category=${category}`} className="link">
              More in {categoryName(category)}
            </Link>
          </section>
        ) : (
          <section className="pd-box pd-contact">
            <h2>
              <span className="pd-avatar" aria-hidden="true">{seller?.name?.[0]?.toUpperCase() || '?'}</span>
              {seller?.name}
            </h2>
            {phone ? (
              <>
                <p className="pd-phone">{phone}</p>
                <div className="pd-buttons">
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-ink pd-whatsapp">
                      <PiWhatsappLogo size={22} /> WhatsApp
                    </a>
                  )}
                  <a href={callLink(phone)} className="btn btn-line pd-call"><PiPhone /> Call</a>
                </div>
              </>
            ) : (
              <>
                <p className="pd-hint">
                  {user
                    ? 'Your login has expired. Log in again to see the phone number.'
                    : 'Log in to see the phone number.'}
                </p>
                <Link to="/login" state={{ from: location }} className="btn btn-ink">Log in</Link>
              </>
            )}
          </section>
        )}

        <h2>Description</h2>
        <p className="pd-text">{listing.description}</p>
      </div>
    </Page>
  )
}
