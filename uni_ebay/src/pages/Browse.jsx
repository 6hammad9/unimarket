import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PiGlobeHemisphereWest, PiGraduationCap, PiSlidersHorizontal, PiSquaresFour } from 'react-icons/pi'
import { useAuth } from '../context/AuthContext'
import Page from '../components/Page'
import SearchBox from '../components/SearchBox'
import CategoryIcon from '../components/CategoryIcon'
import Listings from '../components/Listings'
import useListings from '../hooks/useListings'
import api from '../api/axios'
import { CATEGORIES, categoryName } from '../utils/categories'
import './Browse.css'

// One line in the filter lists
function Choice({ active, onClick, children }) {
  return (
    <button type="button" className={`choice ${active ? 'active' : ''}`} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  )
}

export default function Browse() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [universities, setUniversities] = useState([])
  const [typed, setTyped] = useState(null) // text in the search box while the visitor is typing
  const [filtersOpen, setFiltersOpen] = useState(false) // only on phones, laptops always show them

  const userUniId = user?.university?._id || user?.university || ''
  const category = searchParams.get('category') || 'all'
  const search = searchParams.get('search') || ''
  const city = searchParams.get('city') || ''
  // Without a choice in the address, logged-in students see their own university
  const university = city ? 'all' : searchParams.get('university') || userUniId || 'all'

  const filters = {}
  if (category !== 'all') filters.category = category
  if (search) filters.search = search
  if (city) filters.city = city
  if (university !== 'all') filters.university = university
  const hasFilters = Object.keys(filters).length > 0

  const result = useListings(filters)
  const count = result.total

  useEffect(() => {
    api.get('/universities').then(r => setUniversities(r.data)).catch(console.error)
  }, [])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    // Typing must not add one step per letter for the back button
    setSearchParams(next, { replace: key === 'search' })
    setFiltersOpen(false)
  }

  // Place is a university or a city, never both. No value means everywhere.
  const updatePlace = (key, value) => {
    const next = new URLSearchParams(searchParams)
    next.delete('city')
    next.delete('university')
    if (value) next.set(key, value)
    else next.set('university', 'all')
    setSearchParams(next)
    setFiltersOpen(false)
  }

  const clearFilters = () => {
    setTyped(null)
    setSearchParams(userUniId ? { university: 'all' } : {})
  }

  const cities = [...new Set(universities.map(u => u.city))].sort()
  const universityName = universities.find(u => u._id === university)?.name || 'this university'
  const place = city ? `in ${city}` : university === 'all' ? 'from all universities' : `from ${universityName}`

  return (
    <Page>
      <section className="band">
        <div className="wrap">
          {/* The results change while typing. Enter only closes the keyboard on phones. */}
          <SearchBox
            onSubmit={e => { e.preventDefault(); document.activeElement.blur() }}
            value={typed ?? search}
            onChange={e => { setTyped(e.target.value); updateParam('search', e.target.value) }}
            onBlur={() => setTyped(null)}
          />
        </div>
      </section>

      <div className="wrap browse">
        <header className="browse-head">
          <div>
            <h1>{category === 'all' ? 'All listings' : categoryName(category)}</h1>
            <p>
              {result.loading ? 'Loading...' : !result.failed && (
                <>{count} listing{count !== 1 && 's'} {search && `for "${search}" `}{place}</>
              )}
              {hasFilters && <button type="button" className="link" onClick={clearFilters}>Clear filters</button>}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-line btn-small filters-button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <PiSlidersHorizontal /> Filters
          </button>
        </header>

        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <h2>Category</h2>
          <Choice active={category === 'all'} onClick={() => updateParam('category', '')}>
            <PiSquaresFour size={22} /> All
          </Choice>
          {CATEGORIES.map(cat => (
            <Choice key={cat} active={category === cat} onClick={() => updateParam('category', cat)}>
              <CategoryIcon category={cat} size={22} /> {categoryName(cat)}
            </Choice>
          ))}

          <h2>Place</h2>
          <Choice active={university === 'all' && !city} onClick={() => updatePlace('university', '')}>
            <PiGlobeHemisphereWest size={22} /> Everywhere
          </Choice>
          {userUniId && (
            <Choice active={university === userUniId} onClick={() => updatePlace('university', userUniId)}>
              <PiGraduationCap size={22} /> My university
            </Choice>
          )}

          {universities.length > 0 && (
            <>
              <select aria-label="City" value={city} onChange={e => updatePlace('city', e.target.value)}>
                <option value="">All cities</option>
                {cities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                aria-label="University"
                value={university === 'all' ? '' : university}
                onChange={e => updatePlace('university', e.target.value)}
              >
                <option value="">All universities</option>
                {universities.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </>
          )}
        </aside>

        <section className="browse-list">
          <Listings {...result}>
            <div className="listing-message">
              <h3>Nothing found</h3>
              <p>{hasFilters ? 'Try another word or fewer filters.' : 'There are no listings yet.'}</p>
              {hasFilters && (
                <button type="button" className="btn btn-line" onClick={clearFilters}>Clear filters</button>
              )}
            </div>
          </Listings>
        </section>
      </div>
    </Page>
  )
}
