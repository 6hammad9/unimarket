import { Link } from 'react-router-dom'
import { PiCompassDuotone } from 'react-icons/pi'
import FormPage from '../components/FormPage'

export default function NotFound() {
  return (
    <FormPage Icon={PiCompassDuotone} title="Page not found" text="There is no page at this address. Maybe there is a typing mistake in the link.">
      <div className="form-page-buttons">
        <Link to="/browse" className="btn btn-ink">See all listings</Link>
        <Link to="/" className="btn btn-line">Home page</Link>
      </div>
    </FormPage>
  )
}
