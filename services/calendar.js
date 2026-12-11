const { authHeaders } = require('./auth')

// 管理台在 /calendar。日程接口在同一主机的 /cal 与 /date。
const ORIGIN = 'https://gisify.com'

function asList(data) {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.list)) return data.list
  if (data && Array.isArray(data.calendars)) return data.calendars
  return []
}

function request(method, path, query, withAuth) {
  const header = { Accept: 'application/json' }
  if (withAuth) {
    const extra = authHeaders()
    const names = Object.keys(extra)
    for (let i = 0; i < names.length; i++) header[names[i]] = extra[names[i]]
  }

  let url = ORIGIN + path
  const parts = []
  const source = query || {}
  const keys = Object.keys(source)
  for (let i = 0; i < keys.length; i++) {
    const value = source[keys[i]]
    if (value === undefined || value === null || value === '') continue
    parts.push(encodeURIComponent(keys[i]) + '=' + encodeURIComponent(value))
  }
  if (parts.length) url += '?' + parts.join('&')

  return new Promise(function (resolve, reject) {
    wx.request({
      url: url,
      method: method,
      header: header,
      success: function (res) {
        const body = res.data
        if (!body || typeof body !== 'object') {
          reject(new Error('日历接口没有返回数据'))
          return
        }
        if (body.code === 1000) {
          resolve(body.data)
          return
        }
        reject(new Error(body.message || '日历接口失败'))
      },
      fail: function () {
        reject(new Error('网络不可用'))
      },
    })
  })
}

function getHoliday(year) {
  return request('GET', '/date/holiday', { year: String(year) }, false)
}

function getMyCalendars(relation) {
  return request('GET', '/cal/me/calendars', { relation: relation }, true)
}

function getOccurrences(calendarId, from, to) {
  const path = '/cal/calendars/' + encodeURIComponent(calendarId) + '/events'
  return request('GET', path, { from: from, to: to }, true)
}

function getRecords(calendarId) {
  const path = '/cal/calendars/' + encodeURIComponent(calendarId) + '/events'
  return request('GET', path, { records: 'true' }, true)
}

function loadCalendar(cal, from, to) {
  return Promise.all([
    getOccurrences(cal.id, from, to).catch(function () { return [] }),
    getRecords(cal.id).catch(function () { return [] }),
  ]).then(function (pair) {
    return {
      name: cal.name || '',
      occurrences: asList(pair[0]),
      records: asList(pair[1]),
    }
  })
}

function loadHomeEntries(from, to, todayKey, rowsFromBundles) {
  return Promise.all([
    getMyCalendars('owned'),
    getMyCalendars('member'),
    getMyCalendars('subscribed'),
  ]).then(function (parts) {
    const map = {}
    for (let i = 0; i < parts.length; i++) {
      const list = asList(parts[i])
      for (let j = 0; j < list.length; j++) {
        const cal = list[j]
        if (cal && cal.id && !cal.blocked) map[cal.id] = cal
      }
    }
    const ids = Object.keys(map)
    const jobs = []
    for (let i = 0; i < ids.length; i++) jobs.push(loadCalendar(map[ids[i]], from, to))
    return Promise.all(jobs)
  }).then(function (bundles) {
    return rowsFromBundles(bundles, todayKey)
  })
}

module.exports = {
  getHoliday,
  loadHomeEntries,
}
