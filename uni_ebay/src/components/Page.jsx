import { Link } from 'react-router-dom'
import Navbar from './Navbar'
import './Page.css'

// Frame for every page: menu, content, footer
export default function Page({ className, children }) {
  return (
    <>
      <Navbar />
      <main className={className}>{children}</main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <span>© {new Date().getFullYear()} UniMarket</span>
          <Link to="/browse">Browse</Link>
          <Link to="/create">Sell</Link>
          <Link to="/contact">Support</Link>
        </div>
      </footer>
    </>
  )
}
