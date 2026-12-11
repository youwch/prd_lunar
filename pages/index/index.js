const { HolidayUtil } = require('lunar-javascript')
const { isSignedIn, isAuthError } = require('../../services/auth')
const { getHoliday, loadHomeEntries } = require('../../services/calendar')
const { rowsFromBundles } = require('../../services/entries')
const { Solar, keyOf, clampSolar, move, rangeOf, buildHome } = require('../../services/home-model')

Page({
  data: {
    statusBarHeight: 20,
    navPad: 96,
    view: 'week',
    phase: 'loading',
    loadError: '',
    activeTab: 'all',
    flashTab: '',
    header: null,
    yearText: '',
    stripLabel: '',
    weekDays: [],
    edge: null,
    monthWeeks: [],
    weekNames: ['一', '二', '三', '四', '五', '六', '日'],
    tabs: [],
    schedules: [],
    todos: [],
    records: [],
  },

  onLoad() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    let navPad = 96
    if (wx.getMenuButtonBoundingClientRect) {
      const menu = wx.getMenuButtonBoundingClientRect()
      const width = info.windowWidth || 390
      if (menu && menu.left) navPad = Math.max(0, width - menu.left + 8 - 15)
    }
    this.today = Solar.fromDate(new Date())
    this.selected = this.today
    this.entries = []
    this._rangeKey = ''
    this._loadingKey = ''
    this._signed = isSignedIn()
    this.data.phase = this._signed ? 'loading' : 'signed-out'
    this.setData({
      statusBarHeight: info.statusBarHeight || 20,
      navPad: navPad,
      phase: this.data.phase,
    })
    this.render()
    this.loadHoliday()
    this.loadEntries()
  },

  onShow() {
    const bar = this.getTabBar && this.getTabBar()
    if (bar) bar.setData({ hidden: true, selected: 0 })
    if (!this.selected) return
    const signed = isSignedIn()
    if (signed === this._signed) return
    this._signed = signed
    this._rangeKey = ''
    this.setData({ phase: signed ? 'loading' : 'signed-out', loadError: '' })
    this.loadEntries()
  },

  render() {
    if (!this.selected || !this.today) return
    const view = buildHome({
      selected: this.selected,
      today: this.today,
      view: this.data.view,
      entries: this.entries || [],
    })
    view.phase = this.data.phase
    this.setData(view)
  },

  loadHoliday() {
    if (this._holidayLoading || this._holidayLoaded) return
    this._holidayLoading = true
    const that = this
    getHoliday('').then(function (data) {
      that._holidayLoading = false
      that._holidayLoaded = true
      if (data && data.names && data.data) HolidayUtil.fix(data.names, data.data)
      that.render()
    }).catch(function () {
      that._holidayLoading = false
    })
  },

  loadEntries() {
    if (!isSignedIn()) {
      this._signed = false
      this.entries = []
      this._rangeKey = ''
      this._loadingKey = ''
      this.setData({ phase: 'signed-out', loadError: '' })
      this.render()
      return
    }
    const range = rangeOf(this.data.view, this.selected)
    if (range.key === this._rangeKey && this.entries) {
      this.setData({ phase: 'ready', loadError: '' })
      this.render()
      return
    }
    if (range.key === this._loadingKey) return
    this._loadingKey = range.key
    const seq = (this._loadSeq || 0) + 1
    this._loadSeq = seq
    this.setData({ phase: 'loading', loadError: '' })
    const that = this
    loadHomeEntries(range.fromIso, range.toIso, keyOf(this.today), rowsFromBundles)
      .then(function (rows) {
        if (that._loadSeq !== seq) return
        that.entries = rows
        that._rangeKey = range.key
        that._loadingKey = ''
        that.setData({ phase: 'ready', loadError: '' })
        that.render()
      })
      .catch(function (err) {
        if (that._loadSeq !== seq) return
        that._loadingKey = ''
        that.entries = []
        that._rangeKey = ''
        if (isAuthError(err)) {
          that.setData({ phase: 'signed-out', loadError: '' })
        } else {
          that.setData({ phase: 'error', loadError: err.message || '读取失败' })
        }
        that.render()
      })
  },

  pickSolar(solar) {
    this.selected = clampSolar(solar)
    const range = rangeOf(this.data.view, this.selected)
    if (isSignedIn() && range.key !== this._rangeKey) this.data.phase = 'loading'
    this.render()
    this.loadEntries()
  },

  pickCell(e) {
    const data = e.currentTarget.dataset
    this.pickSolar(Solar.fromYmd(Number(data.year), Number(data.month), Number(data.day)))
  },

  setView(e) {
    const view = e.currentTarget.dataset.view
    if (!view || view === this.data.view) return
    this.data.view = view
    this._rangeKey = ''
    if (isSignedIn()) this.data.phase = 'loading'
    this.setData({ view: view })
    this.render()
    this.loadEntries()
  },

  onTouchStart(e) {
    const touch = e.changedTouches && e.changedTouches[0]
    this._touchX = touch ? touch.clientX : 0
  },

  onTouchEnd(e) {
    const touch = e.changedTouches && e.changedTouches[0]
    const x = touch ? touch.clientX : 0
    const dx = x - (this._touchX || 0)
    if (Math.abs(dx) < 45) return
    this.pickSolar(move(this.data.view, this.selected, dx < 0 ? 1 : -1))
  },

  onTab(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    this.setData({ activeTab: id, flashTab: id === 'all' ? '' : id })
    this._scrollLock = true
    wx.pageScrollTo({
      selector: id === 'all' ? '#home-top' : '#card-' + id,
      duration: 240,
    })
    if (id !== 'all') this.flash(id)
    const that = this
    setTimeout(function () { that._scrollLock = false }, 450)
  },

  flash(id) {
    this.setData({ flashTab: id })
    if (this._flashTimer) clearTimeout(this._flashTimer)
    const that = this
    this._flashTimer = setTimeout(function () {
      const patch = { flashTab: '' }
      if (that.data.activeTab === id) patch.activeTab = 'all'
      that.setData(patch)
    }, 1000)
  },

  onPageScroll() {
    if (this._scrollLock || this._scrollWait) return
    this._scrollWait = true
    const that = this
    setTimeout(function () {
      that._scrollWait = false
      that.syncTab()
    }, 160)
  },

  syncTab() {
    if (this.data.phase !== 'ready') return
    const query = wx.createSelectorQuery()
    query.select('#card-schedule').boundingClientRect()
    query.select('#card-todo').boundingClientRect()
    query.select('#card-record').boundingClientRect()
    const that = this
    query.exec(function (rects) {
      const ids = ['schedule', 'todo', 'record']
      let hit = ''
      const list = rects || []
      for (let i = 0; i < list.length; i++) {
        const rect = list[i]
        if (!rect) continue
        if (rect.top < 160 && rect.bottom > 80) hit = ids[i]
      }
      if (!hit) {
        that._lastHit = ''
        return
      }
      if (hit === that._lastHit) return
      that._lastHit = hit
      that.flash(hit)
    })
  },

  retry() {
    this._rangeKey = ''
    this._loadingKey = ''
    this.setData({ phase: 'loading', loadError: '' })
    this.loadEntries()
  },

  openLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  openMe() {
    const bar = this.getTabBar && this.getTabBar()
    if (bar) bar.setData({ hidden: false, selected: 1 })
    wx.switchTab({ url: '/pages/me/index' })
  },

  later() {
    wx.showToast({ title: '稍后开放', icon: 'none', duration: 1200 })
  },

  onShareAppMessage() {
    return {
      title: '文辰日历',
      path: '/pages/index/index',
    }
  },
})
