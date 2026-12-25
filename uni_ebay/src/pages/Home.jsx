import { Link, useNavigate } from 'react-router-dom'
import { PiCameraDuotone, PiHandshakeDuotone, PiUserPlusDuotone } from 'react-icons/pi'
import Page from '../components/Page'
import SearchBox from '../components/SearchBox'
import CategoryIcon from '../components/CategoryIcon'
import Listings from '../components/Listings'
import { useAuth } from '../context/AuthContext'
import useListings from '../hooks/useListings'
import { CATEGORIES, categoryName } from '../utils/categories'
import './Home.css'

const MAX_ON_HOME = 40 // the browse page shows the rest

const STEPS = [
  { Icon: PiUserPlusDuotone, title: 'Register', text: 'You need a name, an email address and a phone number. It is free.' },
  { Icon: PiCameraDuotone, title: 'Post your item', text: 'Add photos, a price and a short description. It is online right away.' },
  { Icon: PiHandshakeDuotone, title: 'Meet the buyer', text: 'Buyers call you or write on WhatsApp. You agree on a place and a time.' },
]

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const result = useListings()
  const { total } = result

  // The browse page shows logged-in students their own university first. The home page
  // shows everything, so links and searches from here look at all universities too.
  const browse = (filters = {}) => {
    const all = user?.university ? { university: 'all' } : {}
    const query = new URLSearchParams({ ...filters, ...all }).toString()
    return query ? `/browse?${query}` : '/browse'
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const search = new FormData(e.target).get('search').trim()
    navigate(browse(search ? { search } : {}))
  }

  return (
    <Page>
      {/* Search and categories are kept small, so the listings are visible right away */}
      <section className="band">
        <div className="wrap home-band">
          <h1>Buy and sell on campus</h1>
          <SearchBox onSubmit={handleSearch}>
            <button type="submit" className="btn btn-ink btn-small">Search</button>
          </SearchBox>
        </div>
      </section>

      <nav className="wrap categories" aria-label="Categories">
        {CATEGORIES.map((category) => (
          <Link key={category} to={browse({ category })} className={`category tint-${category}`}>
            <span className="category-icon"><CategoryIcon category={category} size={30} /></span>
            {categoryName(category)}
          </Link>
        ))}
      </nav>

      <section className="wrap">
        <div className="home-head">
          <h2>Latest listings</h2>
          <Link to={browse()} className="link">See all</Link>
        </div>

        <Listings {...result} max={MAX_ON_HOME}>
          <div className="listing-message">
            <h3>No listings yet</h3>
            <p>Do you have something to sell? Post the first one.</p>
            <Link to="/create" className="btn btn-ink">Sell something</Link>
          </div>
        </Listings>

        {total > MAX_ON_HOME && (
          <div className="home-all">
            <Link to={browse()} className="btn btn-line">See all {total} listings</Link>
          </div>
        )}
      </section>

      <section className="steps">
        <div className="wrap">
          <h2>How to sell</h2>
          <ol>
            {STEPS.map((step) => (
              <li key={step.title}>
                <step.Icon size={36} />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <Link to={user ? '/create' : '/register'} className="btn btn-ink">
            {user ? 'Sell something' : 'Register'}
          </Link>
        </div>
      </section>
    </Page>
  )
}
