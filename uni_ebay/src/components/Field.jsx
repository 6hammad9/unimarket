// One line of a form: label, input and an optional hint.
// "as" makes it a select or a textarea. The other props go to the input.
export default function Field({ id, label, hint, as = 'input', children, ...inputProps }) {
  const Input = as

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Input id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...inputProps}>
        {children}
      </Input>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}
