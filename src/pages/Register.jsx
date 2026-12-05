import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, Phone, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError(null)
    setErrors({})
    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
      })
      navigate('/account', { replace: true })
    } catch (requestError) {
      setError(requestError)
      if (requestError?.fieldErrors) setErrors(requestError.fieldErrors)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="container section auth-page">
      <div className="card auth-card">
        <p className="mono-label">Account</p>
        <h1>Create your account</h1>
        <p className="auth-card__lead">
          Keep your order history in one place. Your details are only used to
          deliver and support your orders.
        </p>

        {error && !Object.keys(errors).length && (
          <p className="form-error form-error--banner" role="alert">
            {error.message}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="register-name">
              <User size={16} strokeWidth={2.1} aria-hidden="true" />
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Yassine El Amrani"
              aria-invalid={Boolean(errors.name)}
              required
            />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="register-email">
              <Mail size={16} strokeWidth={2.1} aria-hidden="true" />
              Email
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              required
            />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="register-phone">
              <Phone size={16} strokeWidth={2.1} aria-hidden="true" />
              Phone (optional)
            </label>
            <input
              id="register-phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              placeholder="0612345678"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <p className="form-error">{errors.phone}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="register-password">
              <LockKeyhole size={16} strokeWidth={2.1} aria-hidden="true" />
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              placeholder="At least 8 characters"
              aria-invalid={Boolean(errors.password)}
              required
            />
            {errors.password ? (
              <p className="form-error">{errors.password}</p>
            ) : (
              <p className="form-hint">Use at least 8 characters.</p>
            )}
          </div>

          <button type="submit" className="btn btn--primary auth-card__submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
            {!submitting && <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />}
          </button>
        </form>

        <p className="auth-card__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  )
}

export default Register
