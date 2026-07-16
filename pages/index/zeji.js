// pages/index/zeji.js
import { Solar, SolarYear } from 'lunar-javascript'

import { GetDayInfo, GetDaysPerMonthOfYear, GetWeekHeader } from '../../utils/lunar'

import { TOTAL_START_YEAR, TOTAL_END_YEAR } from '../../utils/config'


Page({

  /**
   * 页面的初始数据
   */
  data: {
    scrollHeight: 0,
    showSelectYiji: false,  // 显示选择事项弹框
    weekHeader: [], // 日历表头
    jiOrXiong: null,  // 宜还是忌
    selectedJixiong: null,  // 选择的宜或忌的事项
    daysCollection: [],  // 用于界面天的显示
    selectedYear: 0,  // 选择的年
    selectedDay: null,  // 选择的日期
    today: null,  // 今日
    matchText: null, // 用于显示是否匹配宜或忌的信息
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let nowDay = Solar.fromDate(new Date())
    let year = options.year
    let month = options.month
    let day = options.day

    let jiOrXiong = options.yiji
    let selectedJixiong = options.content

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

    if(!jiOrXiong) {
      jiOrXiong = "宜"
    }
    if(!selectedJixiong) {
      selectedJixiong = "嫁娶"
    }

    daysCollection = setZeri(jiOrXiong, selectedJixiong, daysCollection)

    // 星期头
    let weekHeader = ["月份"]
    weekHeader = weekHeader.concat(GetWeekHeader())

    // scroll高度
    let totalHeight = wx.getWindowInfo().windowHeight
    let totalWidth = wx.getWindowInfo().windowWidth
    let itemsHeight = (90 + 140 + 30 + 80 + 20) * totalWidth / 750
    let sh = totalHeight - itemsHeight
    this.setData({
      selectedYear: selectedYear,
      daysCollection: daysCollection,
      weekHeader: weekHeader,
      scrollHeight: sh,
      jiOrXiong: jiOrXiong,  // 宜还是忌
      selectedJixiong: selectedJixiong,  // 选择的宜或忌的事项
      matchText: jiOrXiong + " " + selectedJixiong,
    })
  },

  // 选中某一天设置天的信息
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
    let url = `/pages/index/nongli?year=${year}&month=${month}&day=${day}&query=false`
    wx.navigateTo({
      url: url,
    })
  },

  // 显示事项选择
  showSelectModal() {
    this.setData({
      showSelectYiji: true
    })
  },

  // 接受事宜选择的数据
  recieveSelectYiji(e) {
    let yiji = e.detail.type
    let content = e.detail.content

    let daysCollection = setZeri(yiji, content, this.data.daysCollection)

    this.setData({
      matchText: yiji + " " + content,
      jiOrXiong: yiji,  // 宜还是忌
      selectedJixiong: content,
      daysCollection: daysCollection
    })
  },

  // 切换为上一年
  preYear() {
    let preYear
    let year = this.data.selectedYear
    if(year === TOTAL_START_YEAR) {
      preYear = TOTAL_END_YEAR
    } else {
      preYear = year - 1
    }
    let solarDay = Solar.fromYmd(preYear, 1, 1)
    this.setAll(solarDay)
  },

  nextYear() {
    let nextYear
    let year = this.data.selectedYear
    if(year === TOTAL_END_YEAR) {
      nextYear = TOTAL_START_YEAR
    } else {
      nextYear = year + 1
    }
    let solarDay = Solar.fromYmd(nextYear, 1, 1)
    this.setAll(solarDay)
  },

  // 设置全部数据
  setAll(solarDay) {
    let dayInfo = GetDayInfo(solarDay)
    this.setData({
      selectedDay: dayInfo
    })
    let selectedYear = this.data.selectedDay.year
    let solarYear = SolarYear.fromYear(selectedYear)
    let daysCollection = GetDaysPerMonthOfYear(solarYear)
    // 兼顾宜忌事项
    if(this.data.jiOrXiong && this.data.selectedJixiong) {
      daysCollection = setZeri(this.data.jiOrXiong, this.data.selectedJixiong, daysCollection)
    }

    this.setData({
      selectedYear: selectedYear,
      daysCollection: daysCollection
    })
  },

  // 分享转发
  onShareAppMessage() {
    let title = `文辰日历-吉日查询 ${this.data.selectedYear}年`
    let url = `/pages/index/zeji?year=${this.data.selectedDay.year}&month=${this.data.selectedDay.month}&day=${this.data.selectedDay.day}`

    if(this.data.jiOrXiong && this.data.selectedJixiong) {
      title = `${title}${this.data.jiOrXiong}${this.data.selectedJixiong}`
      url = `${url}&yiji=${this.data.jiOrXiong}&content=${this.data.selectedJixiong}`
    }
    return {
      title: title,
      path: url
    }
  },
})

function setZeri(yiOrji, content, daysCollection) {
  for(let month of daysCollection) {
    for(let week of month.days) {
      for(let day of week) {
        day.ze = undefined
        if(yiOrji === "宜") {
          day.ze = day.yi.includes(content)
        } else {
          day.ze = day.ji.includes(content)
        }
      }
    }
  }
  return daysCollection
}