const { RanStr, Sign } = require('../utils/sign')
const { JWTPayload } = require('../utils/token')

function readToken() {
  try {
    return wx.getStorageSync('TOKEN') || ''
  } catch (err) {
    return ''
  }
}

function isSignedIn() {
  const token = readToken()
  if (!token) return false
  const payload = new JWTPayload(token)
  return payload.isValid() === true
}

function appCredentials() {
  try {
    const app = getApp()
    const data = app && app.globalData ? app.globalData : {}
    return {
      key: data.GISIFY_KEY || '',
      secret: data.GISIFY_SECRET || '',
    }
  } catch (err) {
    return { key: '', secret: '' }
  }
}

function signHeaders() {
  const cred = appCredentials()
  if (!cred.key || !cred.secret) return {}
  const ts = String(Date.now())
  const random = RanStr(16)
  return {
    'X-Gisify-Key': cred.key,
    'X-Gisify-Timestamp': ts,
    'X-Gisify-Random': random,
    'X-Gisify-Sign': Sign(cred.key, cred.secret, ts, random),
  }
}

function authHeaders() {
  const headers = signHeaders()
  const token = readToken()
  if (token) headers.Authorization = 'Bearer ' + token
  return headers
}

function isAuthError(err) {
  const message = err && err.message ? err.message : ''
  if (message.indexOf('令牌') >= 0) return true
  if (message.indexOf('认证') >= 0) return true
  if (message.indexOf('登录') >= 0) return true
  return false
}

module.exports = {
  readToken,
  isSignedIn,
  authHeaders,
  isAuthError,
}
