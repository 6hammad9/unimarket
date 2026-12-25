import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  PiChatCircle, PiGear, PiList, PiMagnifyingGlass, PiPlusBold,
  PiSignIn, PiSignOut, PiTag, PiUser, PiUserPlus, PiX,
} from 'react-icons/pi'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

// After the login, visitors return to the page they came from, but not to one of these
const ACCOUNT_PAGES = /^\/(login|register|forgot-password|reset-password|verify)/

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false) // the menu on phones

  const back = ACCOUNT_PAGES.test(location.pathname) ? location.state : { from: location }

  const links = [{ to: '/browse', text: 'Browse', Icon: PiMagnifyingGlass }]
  if (user) links.push(
    { to: '/dashboard', text: 'My listings', Icon: PiTag },
    { to: '/contact', text: 'Support', Icon: PiChatCircle },
  )
  if (user?.isAdmin) links.push({ to: '/admin', text: 'Admin', Icon: PiGear })

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="wrap navbar-inner">
        <Link to="/" className="navbar-logo">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M5.5 4.5V12a6.5 6.5 0 0 0 13 0V4.5" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          </svg>
          UniMarket
        </Link>

        <nav className="navbar-links" aria-label="Main">
          {links.map(({ to, text }) => <NavLink key={to} to={to}>{text}</NavLink>)}
        </nav>

        <div className="navbar-account">
          {user ? (
            <>
              <button onClick={handleLogout}>Log out</button>
              <Link to="/profile" className="navbar-user" aria-label="Profile">
                {user.name?.[0]?.toUpperCase() || '?'}
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" state={back}>Log in</Link>
              <Link to="/register" state={back}>Register</Link>
            </>
          )}
        </div>

        <Link to="/create" className="btn btn-mint btn-small">
          <PiPlusBold size={16} /> Sell
        </Link>

        <button className="navbar-menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <PiX size={24} /> : <PiList size={24} />}
        </button>
      </div>

      {/* Menu on phones. Every click in it leads somewhere, so it closes. */}
      {open && (
        <nav className="drawer" aria-label="Menu" onClick={() => setOpen(false)}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}><link.Icon size={22} /> {link.text}</NavLink>
          ))}
          {user ? (
            <>
              <NavLink to="/profile"><PiUser size={22} /> Profile</NavLink>
              <button onClick={handleLogout}><PiSignOut size={22} /> Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" state={back}><PiSignIn size={22} /> Log in</Link>
              <Link to="/register" state={back}><PiUserPlus size={22} /> Register</Link>
            </>
          )}
        </nav>
      )}
    </header>
  )
}
