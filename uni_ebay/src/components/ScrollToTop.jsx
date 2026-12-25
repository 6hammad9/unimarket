import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// A newly opened page or a changed filter starts at the top. Going back does not.
export default function ScrollToTop() {
  const { pathname, search } = useLocation()
  const navigationType = useNavigationType()

  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, search, navigationType])

  return null
}
