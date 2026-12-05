export class ApiError extends Error {
  constructor(message, status, code, fieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors ?? {}
  }
}

let csrfToken = null
let csrfPromise = null

async function loadCsrf() {
  if (csrfToken) return csrfToken
  if (csrfPromise) return csrfPromise

  csrfPromise = fetch('/api/auth/csrf', {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new ApiError('Could not start a secure session.', response.status, 'CSRF_ERROR')
      }
      const data = await response.json()
      csrfToken = data?.token ?? null
      return csrfToken
    })
    .finally(() => {
      csrfPromise = null
    })

  return csrfPromise
}

export async function request(path, options = {}) {
  return send(path, options, false)
}

async function send(path, options, retried) {
  const method = options.method ?? 'GET'
  const mutating = !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())
  const headers = { Accept: 'application/json', ...(options.headers ?? {}) }
  const config = {
    method,
    credentials: 'include',
    headers,
    body: options.body,
    signal: options.signal,
  }

  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    config.body = JSON.stringify(options.body)
  }

  if (mutating) {
    const token = await loadCsrf()
    if (token) headers['X-XSRF-TOKEN'] = token
  }

  const response = await fetch(path, config)
  const text = await response.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (response.status === 403 && mutating && !retried) {
    // A restarted backend issues a fresh CSRF token; retry once.
    csrfToken = null
    return send(path, options, true)
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message ?? 'Something went wrong. Please try again.',
      response.status,
      data?.code,
      data?.fieldErrors,
    )
  }

  return data
}
