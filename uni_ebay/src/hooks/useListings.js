import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import api from '../api/axios'

const STEP = 20 // the API sends this many listings per request (listingController.js)

// The lists that were loaded: search -> { listings, total, scrollY }
const loaded = new Map()

// After posting, selling or deleting something, the saved lists are outdated
api.interceptors.response.use((response) => {
  if (response.config.method !== 'get') loaded.clear()
  return response
})

// "skip" is the number of listings we already have
const loadStep = async (query, skip) => {
  const { data, headers } = await api.get(`/listings?skip=${skip}&${query}`)
  return { listings: data, total: Number(headers['x-total-count']) }
}

export default function useListings(filters = {}) {
  const query = new URLSearchParams(filters).toString()
  const { search } = filters
  const { state } = useLocation()
  const navigationType = useNavigationType()

  // The listings on the page, and the query they belong to
  const [result, setResult] = useState(() => {
    const saved = loaded.get(query)
    if (!saved) return { query: null, listings: [], total: 0 }

    // Back from a listing: the whole list at once and at the same place, without a new request
    const isReturning = navigationType === 'POP' || state?.returning
    if (isReturning) return { query, ...saved }

    // A new visit: the first listings we know, until the newest ones are there
    return { query, listings: saved.listings.slice(0, STEP), total: saved.total, isOld: true }
  })
  const { listings, total } = result
  const isLoaded = result.query === query && !result.isOld
  const lastSearch = useRef(search)

  useEffect(() => {
    if (isLoaded) return
    let stillWanted = true // false as soon as the visitor asks for something else

    // While somebody is typing, wait for a short pause. Not one request for every letter.
    const isTyping = search !== lastSearch.current
    lastSearch.current = search

    const timer = setTimeout(async () => {
      try {
        const answer = await loadStep(query, 0)
        loaded.set(query, answer)
        if (stillWanted) setResult({ query, ...answer })
      } catch (err) {
        console.error(err)
        const saved = loaded.get(query)
        if (stillWanted) setResult({ query, ...(saved || { listings: [], total: 0, failed: true }) })
      }
    }, isTyping ? 250 : 0)

    return () => { stillWanted = false; clearTimeout(timer) }
  }, [query, search, isLoaded])

  const loadMore = async () => {
    const next = await loadStep(query, listings.length)
    // If somebody posted something in the meantime, a listing can come a second time
    const added = next.listings.filter((n) => !listings.some((l) => l._id === n._id))
    const all = [...listings, ...added]
    const answer = { listings: all, total: added.length > 0 ? next.total : all.length }
    loaded.set(query, answer)
    setResult({ query, ...answer })
  }

  // For the way back from a listing
  const rememberPlace = () => loaded.set(result.query, { listings, total, scrollY: window.scrollY })

  // While loading, the page keeps the old list, so that it does not flicker
  return { ...result, loading: result.query !== query, loadMore, rememberPlace }
}
