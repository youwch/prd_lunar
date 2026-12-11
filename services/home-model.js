const { Solar, SolarWeek, SolarMonth } = require('lunar-javascript')
const { GetDayInfo } = require('../utils/lunar')
const { rowsForDay, dotMap } = require('./entries')

const START_NUM = 19200101
const END_NUM = 21241231

function pad2(n) {
  return n < 10 ? '0' + n : '' + n
}

function keyOf(solar) {
  return solar.getYear() + '-' + solar.getMonth() + '-' + solar.getDay()
}

function numOf(solar) {
  return solar.getYear() * 10000 + solar.getMonth() * 100 + solar.getDay()
}

function clampSolar(solar) {
  const n = numOf(solar)
  if (n < START_NUM) return Solar.fromYmd(1920, 1, 1)
  if (n > END_NUM) return Solar.fromYmd(2124, 12, 31)
  return solar
}

function addMonths(solar, step) {
  const cursor = new Date(solar.getYear(), solar.getMonth() - 1 + step, 1)
  const year = cursor.getFullYear()
  const month = cursor.getMonth() + 1
  const max = new Date(year, month, 0).getDate()
  const day = Math.min(solar.getDay(), max)
  return Solar.fromYmd(year, month, day)
}

function move(view, selected, step) {
  if (view === 'month') return clampSolar(addMonths(selected, step))
  return clampSolar(selected.next(step * 7))
}

function isoStart(solar) {
  return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay()).toISOString()
}

function isoEnd(solar) {
  return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay() + 1).toISOString()
}

function rangeOf(view, selected) {
  let from = selected
  let to = selected
  if (view === 'month') {
    const weeks = SolarMonth.fromYm(selected.getYear(), selected.getMonth()).getWeeks(1)
    const first = weeks[0].getDays()
    const last = weeks[weeks.length - 1].getDays()
    from = first[0]
    to = last[last.length - 1]
  } else {
    const days = SolarWeek.fromYmd(selected.getYear(), selected.getMonth(), selected.getDay(), 1).getDays()
    from = days[0]
    to = days[days.length - 1]
  }
  return {
    from: from,
    to: to,
    fromIso: isoStart(from),
    toIso: isoEnd(to),
    key: keyOf(from) + ':' + keyOf(to),
  }
}

function dotsOf(count) {
  const list = []
  const n = count > 3 ? 3 : count
  for (let i = 0; i < n; i++) list.push(i)
  return list
}

function cellOf(solar, selectedKey, todayKey, dots, outside) {
  const info = GetDayInfo(solar)
  const key = keyOf(solar)
  let state = 'normal'
  if (key === selectedKey) state = 'selected'
  else if (key === todayKey) state = 'today'
  const weekend = info.week === '六' || info.week === '日'
  let mark = ''
  if (!outside && state === 'normal' && info.isWork === '休' && !weekend) mark = '休'
  if (!outside && state === 'normal' && info.isWork === '班') mark = '班'
  let tone = 'num'
  if (state === 'selected') tone = 'on'
  else if (state === 'today') tone = 'action'
  else if (!outside && weekend && mark !== '班') tone = 'season'
  let lunar = info.lunarDay
  let lunarTone = 'faint'
  if (info.lunarDay === '初一') lunar = info.lunarMonth + '月'
  if (!outside && info.jieqi) {
    lunar = info.jieqi
    lunarTone = 'season'
  }
  return {
    key: key,
    year: solar.getYear(),
    month: solar.getMonth(),
    day: solar.getDay(),
    week: info.week,
    lunar: lunar,
    lunarTone: lunarTone,
    mark: mark,
    tone: tone,
    state: state,
    outside: outside,
    dots: dotsOf(outside ? 0 : (dots[key] || 0)),
    weekOn: state === 'selected' || state === 'today',
  }
}

function weekStrip(selected, today, dots) {
  const week = SolarWeek.fromYmd(selected.getYear(), selected.getMonth(), selected.getDay(), 1)
  const days = week.getDays()
  const selectedKey = keyOf(selected)
  const todayKey = keyOf(today)
  const cells = []
  for (let i = 0; i < days.length; i++) {
    cells.push(cellOf(days[i], selectedKey, todayKey, dots, false))
  }
  const prev = days[0].next(-1)
  const next = days[6].next(1)
  return {
    cells: cells,
    index: week.getIndexInYear(),
    edge: {
      prevDay: prev.getDay(),
      prevYear: prev.getYear(),
      prevMonth: prev.getMonth(),
      nextDay: next.getDay(),
      nextYear: next.getYear(),
      nextMonth: next.getMonth(),
    },
  }
}

function monthGrid(selected, today, dots) {
  const weeks = SolarMonth.fromYm(selected.getYear(), selected.getMonth()).getWeeks(1)
  const selectedKey = keyOf(selected)
  const todayKey = keyOf(today)
  const rows = []
  for (let i = 0; i < weeks.length; i++) {
    const days = weeks[i].getDays()
    const cells = []
    for (let j = 0; j < days.length; j++) {
      const solar = days[j]
      const outside = solar.getYear() !== selected.getYear() || solar.getMonth() !== selected.getMonth()
      cells.push(cellOf(solar, selectedKey, todayKey, dots, outside))
    }
    rows.push({ id: cells[0].key, cells: cells })
  }
  return rows
}

function headerOf(solar) {
  const info = GetDayInfo(solar)
  let festival = ''
  if (!info.jieqi) {
    if (info.lunarFestivals && info.lunarFestivals.length) festival = info.lunarFestivals[0]
    else if (info.solarFestivals && info.solarFestivals.length) festival = info.solarFestivals[0]
    else if (info.jiari) festival = info.jiari
  }
  return {
    day: pad2(info.day),
    weekday: '星期' + info.week,
    lunar: '农历' + info.lunarMonth + '月' + info.lunarDay,
    ganzhi: [
      info.ganzhiYear + '（' + info.lunarYearshengxiao + '）年',
      info.ganzhiMonth + '月',
      info.ganzhiDay + '日',
    ],
    term: info.jieqi || '',
    festival: festival,
    yi: info.yiString || '—',
    ji: info.jiString || '—',
  }
}

function tabsOf(grouped) {
  const schedule = grouped.schedules.length
  const todo = grouped.todos.length
  const record = grouped.records.length
  return [
    { id: 'all', label: '全部', count: schedule + todo + record },
    { id: 'schedule', label: '日程', count: schedule },
    { id: 'todo', label: '待办', count: todo },
    { id: 'record', label: '记录', count: record },
  ]
}

function buildHome(input) {
  const selected = input.selected
  const today = input.today
  const view = input.view === 'month' ? 'month' : 'week'
  const entries = input.entries || []
  const dots = dotMap(entries)
  const week = weekStrip(selected, today, dots)
  const grouped = rowsForDay(entries, keyOf(selected))
  return {
    header: headerOf(selected),
    yearText: selected.getYear() + ' 年',
    stripLabel: view === 'week' ? ('第 ' + week.index + ' 周') : (selected.getMonth() + ' 月'),
    weekDays: week.cells,
    edge: week.edge,
    monthWeeks: view === 'month' ? monthGrid(selected, today, dots) : [],
    weekNames: ['一', '二', '三', '四', '五', '六', '日'],
    tabs: tabsOf(grouped),
    schedules: grouped.schedules,
    todos: grouped.todos,
    records: grouped.records,
  }
}

module.exports = {
  Solar: Solar,
  keyOf: keyOf,
  clampSolar: clampSolar,
  move: move,
  rangeOf: rangeOf,
  buildHome: buildHome,
}
