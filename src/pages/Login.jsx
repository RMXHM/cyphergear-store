import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function Login() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = searchParams.get('next')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const destination = (account) =>
    next || (account?.role === 'ADMIN' ? '/admin' : '/account')

  useEffect(() => {
    if (!loading && user) {
      navigate(destination(user), { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading, next])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const account = await login({ email: email.trim(), password })
      navigate(destination(account), { replace: true })
    } catch (requestError) {
      setError(requestError)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="container section auth-page">
      <div className="card auth-card">
        <p className="mono-label">Account</p>
        <h1>Sign in</h1>
        <p className="auth-card__lead">
          Sign in to follow your orders. Guest checkout stays available without an
          account.
        </p>

        {error && (
          <p className="form-error form-error--banner" role="alert">
            {error.message}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-email">
              <Mail size={16} strokeWidth={2.1} aria-hidden="true" />
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">
              <LockKeyhole size={16} strokeWidth={2.1} aria-hidden="true" />
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              required
            />
          </div>

          <button type="submit" className="btn btn--primary auth-card__submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
            {!submitting && <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />}
          </button>
        </form>

        <p className="auth-card__switch">
          New to CYPHERGEAR? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  )
}

export default Login
