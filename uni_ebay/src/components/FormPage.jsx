import Page from './Page'
import './FormPage.css'

// Frame for simple pages: an optional icon, title, one sentence and the content
export default function FormPage({ Icon, title, text, children }) {
  return (
    <Page className="form-page">
      {Icon && <Icon className="form-page-icon" size={44} />}
      <h1>{title}</h1>
      {text && <p className="form-page-text">{text}</p>}
      {children}
    </Page>
  )
}
