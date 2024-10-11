// pages/index/zeji.js
const {Solar, SolarYear } = require('lunar-javascript')

const { GetDayInfo, GetDaysPerMonthOfYear, GetWeekHeader } = require('../../utils/func')

Page({

  /**
   * 页面的初始数据
   */
  data: {
    scrollHeight: 0,
    weekHeader: [], // 日历表头
    jiOrXiong: "",  // 宜还是忌
    selectedJixiong: "",  // 选择的宜或忌的事项
    daysCollection: [],  // 用于界面天的显示
    selectedYear: 0,  // 选择的年
    selectedDay: null,  // 选择的日期
    today: null,  // 今日
    matchText: "宜 嫁娶", // 用于显示是否匹配宜或忌的信息
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let nowDay = Solar.fromDate(new Date())
    let year = options.year
    let month = options.month
    let day = options.day
    if(!year || !month || !day) {
      let dayInfo = GetDayInfo(nowDay)
      this.setData({
        today: dayInfo,
        selectedDay: dayInfo
      })
    } else {
      let solarDay = Solar.fromYmd(year, month, day)
      this.setData({
        today: GetDayInfo(nowDay),
        selectedDay: GetDayInfo(solarDay)
      })
    }

    let selectedYear = this.data.selectedDay.year
    let solarYear = SolarYear.fromYear(selectedYear)
    let daysCollection = GetDaysPerMonthOfYear(solarYear)

    // 星期头
    let weekHeader = ["月份"]
    weekHeader = weekHeader.concat(GetWeekHeader())

    // scroll高度
    let totalHeight = wx.getWindowInfo().windowHeight
    let totalWidth = wx.getWindowInfo().windowWidth
    let itemsHeight = (90 + 140 + 30 + 80 + 40) * totalWidth / 750
    let sh = totalHeight - itemsHeight
    this.setData({
      selectedYear: selectedYear,
      daysCollection: daysCollection,
      weekHeader: weekHeader,
      scrollHeight: sh,
    })
  },

  setSelectedDay(e) {
    let day = e.currentTarget.dataset.item
    this.setData({
      selectedDay: day
    })
  },

  toNongli() {
    let year = this.data.selectedDay.year
    let month = this.data.selectedDay.month
    let day = this.data.selectedDay.day
    let url = `/pages/index/nongli?year=${year}&month=${month}&day=${day}`
    wx.navigateTo({
      url: url,
    })
  },
})