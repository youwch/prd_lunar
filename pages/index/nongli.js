// pages/index/nongli.js
const {Solar, Lunar} = require('lunar-javascript')

Page({

  /**
   * 页面的初始数据
   */
  data: {
    selectedDay: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 获取阳历信息
    let year = options.year
    let month = options.month
    let day = options.day
    let solarDay = Solar.fromYmd(year, month, day)
    let lunarDay = solarDay.getLunar()

    let dayInfo = this.getLunarDayInfo(lunarDay)
    this.setData({
      selectedDay: dayInfo
    })
  },

  // 根据阴历日期获取相关数据
  getLunarDayInfo(lunarDay) {
    const day = this.newLunarDay()

    return day
  },

  // 新建一个天对象
  newLunarDay() {
    return {
      year: 0,  // 该天处于哪一年
      month: 0, // 该天处于哪一月
      week: "", // 该天是周几
      weekTotal: 0, // 该天处于一年中第几周
      day: 0, // 该天数值
      julianDay: 0,  // 该天对应的儒略日
      
      jieqi: "", // 该天的节气
      
      lunarYear: "", // 该天的阴历中文年
      lunarMonth: "", // 该天的阴历中文月
      lunarDay: "", // 该天的阴历中文天
      lunarYearshengxiao: "", // 年的生肖
      ganzhiYear: "", // 干支年
      ganzhiMonth: "", // 干支月
      ganzhiDay: "", // 干支天
      ganzhiShi: "", // 干支时
      yi: [], // 宜
      yiString: "", // 宜字符串
      ji: [], // 忌
      jiString: "", // 忌字符串
    }
  },
})