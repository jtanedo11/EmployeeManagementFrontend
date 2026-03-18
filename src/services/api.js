const BASE_URL = 'http://localhost:8080'

function getToken() {
  return localStorage.getItem('token')
}

function getHeaders(auth = false) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

async function request(method, url, body = null, auth = false) {
  const options = {
    method,
    headers: getHeaders(auth),
  }
  if (body) options.body = JSON.stringify(body)

  const response = await fetch(`${BASE_URL}${url}`, options)

  if (response.status === 401) {
    const token = localStorage.getItem('token')
    if (token) {
      localStorage.removeItem('token')
      window.location.href = '/login'
      return
    }
    const text = await response.text()
    let data = null
    try { data = text ? JSON.parse(text) : null } catch { data = text }
    throw { status: 401, message: data?.message || 'Invalid username or password.' }
  }

  const text = await response.text()

  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }

  if (!response.ok) {
    throw { status: response.status, message: data?.message || 'Something went wrong' }
  }

  return data
}

export const api = {
  get: (url, auth = false) =>
    request('GET', url, null, auth),

  post: (url, body, auth = false) =>
    request('POST', url, body, auth),

  put: (url, body, auth = false) =>
    request('PUT', url, body, auth),

  patch: (url, body, auth = false) =>
  request('PATCH', url, body, auth),

  delete: (url, auth = false) =>
    request('DELETE', url, null, auth),
}