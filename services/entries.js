function kindOf(kind) {
  if (kind === 'todo') return 'todo'
  if (kind === 'event' || kind === 'record') return 'record'
  return 'schedule'
}

function clock(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const h = date.getHours()
  const m = date.getMinutes()
  const hh = h < 10 ? '0' + h : '' + h
  const mm = m < 10 ? '0' + m : '' + m
  return hh + ':' + mm
}

function dayKeyFromIso(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
}

function durationText(start, end) {
  const a = new Date(start).getTime()
  const b = new Date(end).getTime()
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return ''
  const mins = Math.round((b - a) / 60000)
  if (mins < 60) return mins + ' 分钟'
  const hours = Math.floor(mins / 60)
  const rest = mins % 60
  if (!rest) return hours + ' 小时'
  return hours + ' 小时 ' + rest + ' 分钟'
}

function typeName(kind) {
  if (kind === 'todo') return '待办'
  if (kind === 'record') return '记录'
  return '日程'
}

function toRow(kind, rec, hit, calendarName) {
  const start = hit.start || hit.dtstart || ''
  const end = hit.end || hit.dtend || ''
  const title = hit.summary || rec.summary || ''
  const done = kind === 'todo' && Boolean(rec.todoDone || hit.todoDone)
  const steps = rec.steps && rec.steps.length ? rec.steps.length : 0
  const allDay = Boolean(hit.allDay)
  let extra = ''
  if (kind === 'schedule') {
    if (steps > 0) extra = steps + ' 个子环节'
    else extra = durationText(start, end)
  } else if (kind === 'todo') {
    if (done) extra = '已完成'
    else if (start) extra = '截止 ' + clock(start)
    else extra = '无截止'
  } else {
    extra = hit.location || rec.location || '备忘'
  }
  const scene = calendarName || '私人'
  const meta = typeName(kind) + ' · ' + scene + (extra ? ' · ' + extra : '')
  const id = (hit.eventId || rec.id || title) + '@' + (start || 'open')
  return {
    id: id,
    kind: kind,
    title: title,
    done: done,
    start: start,
    end: end,
    startText: allDay ? '全天' : clock(start),
    endText: allDay ? '' : clock(end),
    singleTime: allDay || (Boolean(clock(start)) && !clock(end)),
    meta: meta,
    day: dayKeyFromIso(start),
  }
}

function pushRow(rows, seen, row) {
  if (!row || !row.title || !row.id || seen[row.id]) return
  seen[row.id] = true
  rows.push(row)
}

function rowsFromBundles(bundles, todayKey) {
  const rows = []
  const seen = {}
  const list = bundles || []
  for (let i = 0; i < list.length; i++) {
    const bundle = list[i]
    const name = bundle.name || ''
    const byId = {}
    const records = bundle.records || []
    for (let r = 0; r < records.length; r++) {
      if (records[r] && records[r].id) byId[records[r].id] = records[r]
    }
    const used = {}
    const hits = bundle.occurrences || []
    for (let h = 0; h < hits.length; h++) {
      const hit = hits[h]
      if (!hit || hit.blocked || hit.cancelled || hit.parentEventId) continue
      const rec = byId[hit.eventId] || {}
      if (rec.cancelled || rec.parentEventId) continue
      const kind = kindOf(rec.kind || hit.kind)
      const row = toRow(kind, rec, hit, name)
      pushRow(rows, seen, row)
      if (hit.eventId) used[hit.eventId] = true
    }
    for (let r = 0; r < records.length; r++) {
      const rec = records[r]
      if (!rec || rec.blocked || rec.cancelled || rec.parentEventId || used[rec.id]) continue
      const kind = kindOf(rec.kind)
      const periods = rec.periods || []
      if (!periods.length) {
        if (kind === 'schedule') continue
        const row = toRow(kind, rec, {}, name)
        row.day = todayKey
        row.id = rec.id + '@open'
        pushRow(rows, seen, row)
        continue
      }
      for (let p = 0; p < periods.length; p++) {
        const period = periods[p] || {}
        const row = toRow(kind, rec, {
          start: period.dtstart,
          end: period.dtend,
          summary: rec.summary,
          allDay: period.allDay,
          location: rec.location,
        }, name)
        pushRow(rows, seen, row)
      }
    }
  }
  return rows
}

function sortRows(rows) {
  const copy = rows.slice()
  copy.sort(function (a, b) {
    const rankA = a.done ? 2 : (a.start ? 0 : 1)
    const rankB = b.done ? 2 : (b.start ? 0 : 1)
    if (rankA !== rankB) return rankA - rankB
    if (a.start < b.start) return -1
    if (a.start > b.start) return 1
    return 0
  })
  return copy
}

function rowsForDay(rows, day) {
  const schedules = []
  const todos = []
  const records = []
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (row.day !== day) continue
    if (row.kind === 'todo') todos.push(row)
    else if (row.kind === 'record') records.push(row)
    else schedules.push(row)
  }
  return {
    schedules: sortRows(schedules),
    todos: sortRows(todos),
    records: sortRows(records),
  }
}

function dotMap(rows) {
  const map = {}
  for (let i = 0; i < rows.length; i++) {
    const day = rows[i].day
    if (!day) continue
    map[day] = (map[day] || 0) + 1
  }
  return map
}

module.exports = {
  rowsFromBundles,
  rowsForDay,
  dotMap,
}
