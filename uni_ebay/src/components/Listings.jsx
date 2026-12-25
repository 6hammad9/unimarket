import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PiStarFill } from 'react-icons/pi'
import CategoryIcon from './CategoryIcon'
import { categoryName } from '../utils/categories'
import { formatPrice, smallPhoto } from '../utils/format'
import './Listings.css'

function Card({ listing, list, onOpen }) {
  const { _id, title, price, category, images, isFeatured, university } = listing

  return (
    <Link to={`/listings/${_id}`} state={{ list }} onClick={onOpen} className="listing-card">
      <div className={`listing-photo tint-${category}`}>
        {images?.[0]
          ? <img src={smallPhoto(images[0])} alt="" loading="lazy" />
          : <CategoryIcon category={category} size={56} />}
        {isFeatured && <span className="listing-tag"><PiStarFill size={12} /> Featured</span>}
      </div>
      <div className="listing-price">{formatPrice(price)}</div>
      <h3 className="listing-title">{title}</h3>
      <div className="listing-meta">
        {[categoryName(category), university?.city].filter(Boolean).join(' · ')}
      </div>
    </Link>
  )
}

function Grid({ listings, hasMore, loadMore, scrollY, rememberPlace }) {
  const { pathname, search } = useLocation()
  const [status, setStatus] = useState('') // 'loading' or 'failed' when asking for more
  const end = useRef(null)

  // Back from a listing: go to the same place in the list
  useLayoutEffect(() => {
    if (scrollY) window.scrollTo(0, scrollY)
  }, [scrollY])

  const showMore = async () => {
    setStatus('loading')
    try {
      await loadMore()
      setStatus('')
    } catch (err) {
      console.error(err)
      setStatus('failed')
    }
  }

  // Load the next listings when less than one screen is left
  useEffect(() => {
    if (!hasMore || status) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) showMore() },
      { rootMargin: '0px 0px 100%' }
    )
    observer.observe(end.current)
    return () => observer.disconnect()
  })

  return (
    <>
      <div className="listing-grid">
        {listings.map((listing) => (
          <Card key={listing._id} listing={listing} list={pathname + search} onOpen={rememberPlace} />
        ))}
      </div>
      {hasMore && (
        <div ref={end} className="listing-more">
          {status === 'failed' && <p role="alert">More listings could not be loaded.</p>}
          <button type="button" className="btn btn-line" onClick={showMore} disabled={status === 'loading'}>
            {status === 'loading' ? 'Loading...' : 'Show more'}
          </button>
        </div>
      )}
    </>
  )
}

function Skeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading listings</span>
      <div className="listing-grid" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="listing-skeleton">
            <div className="listing-photo" /><i /><i /><i />
          </div>
        ))}
      </div>
    </div>
  )
}

// Takes what useListings returns. "max" is for the home page, which does not show all.
// The children are shown when there are no listings.
export default function Listings({ listings, total, loading, failed, max = Infinity, children, ...list }) {
  if (failed) return (
    <div className="listing-message">
      <h3>The listings could not be loaded</h3>
      <p>Please check your internet connection and try again.</p>
      <button type="button" className="btn btn-line" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  )
  if (listings.length === 0) return loading ? <Skeleton /> : children

  return (
    <div className={loading ? 'listing-busy' : ''} aria-busy={loading}>
      <Grid
        {...list}
        listings={listings.slice(0, max)}
        hasMore={!loading && listings.length < Math.min(total, max)}
      />
    </div>
  )
}
