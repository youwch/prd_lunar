const { Solar } = require("lunar-javascript")

// packageAstro/pages/ziweiSelect.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    genderRange: ["男", "女"],
    baseTimeRange: [
      "早子时	00:00～01:00",
      "丑时	01:00～03:00",
      "寅时	03:00～05:00",
      "卯时	05:00～07:00",
      "辰时	07:00～09:00",
      "巳时	09:00～11:00",
      "午时	11:00～13:00",
      "未时	13:00～15:00",
      "申时	15:00～17:00",
      "酉时	17:00～19:00",
      "戌时	19:00～21:00",
      "亥时	21:00～23:00",
      "晚子时	23:00～00:00",
    ],
    selectedDay: undefined,
    baseSolarDate: undefined,
    baseLunarDate: undefined,
    // isSolar: true,  // 是否是农历
    // isLeap: false,  // 是否闰月
    baseTime: undefined,
    baseGender: undefined,
    showSelectDay: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  // 显示日期选择框
  showDateSelector() {
    this.setData({
      showSelectDay: true,
    })
  },

  // 接受组件数据
  recieveSelectDate(e) {
    let selectedDay = e.detail
    let year = selectedDay.year
    let month = selectedDay.month
    let day = selectedDay.day
    let solarDay = Solar.fromYmd(year, month, day)
    let lunarDay = solarDay.getLunar()
    
    this.setData({
      selectedDay: selectedDay,
      baseSolarDate: solarDay.toString(),
      baseLunarDate: lunarDay.toString(),
    })
  },

  // 更新出生性别
  updateBaseTime(e) {
    let timeIndex = e.detail.value
    if (timeIndex && this.data.baseTimeRange[timeIndex]) {
      this.setData({
        baseTime: timeIndex,
      })
      
      // wx.setStorageSync("ziweiBaseGender", transitTime)
    }
  },

  // 更新出生时辰
  updateGender(e) {
    let genderIndex = e.detail.value
    if (genderIndex && this.data.genderRange[genderIndex]) {
      this.setData({
        baseGender: this.data.genderRange[genderIndex],
      })
      
      // wx.setStorageSync("ziweiBaseGender", transitTime)
    }
  },

  // 查看排盘和解读
  toZiweiAstroble() {
    if (!this.data.baseSolarDate || !this.data.baseTime || !this.data.baseGender) {
      wx.showToast({
        title: '请完善出生信息',
        icon: "error",
        duration: 1500,
      })
    } else {
      
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: "文辰日历-紫薇斗数",
      path: '/packageAstro/pages/ziweiSelect'
    }
  }
})