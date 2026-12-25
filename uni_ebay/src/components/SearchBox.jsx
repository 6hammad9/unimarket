import { PiMagnifyingGlass } from 'react-icons/pi'

// Search field of the home page and the browse page. The other props go to the input.
export default function SearchBox({ onSubmit, children, ...inputProps }) {
  return (
    <form className="search" role="search" onSubmit={onSubmit}>
      <PiMagnifyingGlass size={22} />
      <input
        type="search"
        name="search"
        aria-label="Search listings"
        placeholder="What are you looking for?"
        enterKeyHint="search"
        {...inputProps}
      />
      {children}
    </form>
  )
}
