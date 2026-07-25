const {
  Solar
} = require("lunar-javascript")
const {
  ZIWEI_ASTROBLE_API
} = require("../../utils/config")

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
    const initData = {}
    // 先尝试读取紫薇的缓存 不再从星座运势获取日期了 都独立分开
    const baseSolarDate = wx.getStorageSync("ziweiBaseSolarDate")
    if (baseSolarDate) {
      const theDate= new Date(baseSolarDate)
      let solarDay = Solar.fromDate(theDate)
      let lunarDay = solarDay.getLunar()

      const selectedDay = {
        year: theDate.getFullYear(),
        month: theDate.getMonth() + 1,
        day: theDate.getDate(),
      }

      initData.baseSolarDate = solarDay.toString()
      initData.baseLunarDate = lunarDay.toString()
      initData.selectedDay = selectedDay
    }

    const baseTime = wx.getStorageSync("ziweiBaseTime")
    if (baseTime) initData.baseTime = baseTime

    const baseGenderIndex = wx.getStorageSync("ziweiBaseGenderIndex")
    if (baseGenderIndex) initData.baseGender = this.data.genderRange[baseGenderIndex]

    this.setData(initData)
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

    wx.setStorageSync("ziweiBaseSolarDate", solarDay.toString())
  },

  // 更新出生时辰
  updateBaseTime(e) {
    let timeIndex = e.detail.value
    if (timeIndex && this.data.baseTimeRange[timeIndex]) {
      this.setData({
        baseTime: timeIndex,
      })

      wx.setStorageSync("ziweiBaseTime", timeIndex)
    }
  },

  // 更新出生性别
  updateGender(e) {
    let genderIndex = e.detail.value
    if (genderIndex && this.data.genderRange[genderIndex]) {
      this.setData({
        baseGender: this.data.genderRange[genderIndex],
      })

      wx.setStorageSync("ziweiBaseGenderIndex", genderIndex)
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
      const param = `baseDate=${this.data.baseSolarDate}&dateType=solar&timeIndex=${this.data.baseTime}&gender=${this.data.baseGender}`

      const url = `${ZIWEI_ASTROBLE_API}?${param}`

      wx.showLoading({
        title: '排盘分析中...',
      })

      let that = this
      wx.request({
        method: "GET",
        url: url,
        success(res) {
          // console.log(res)
          if (res.statusCode === 200 && res.data && res.data.code === 1000 && res.data.data) {
            let data = res.data.data
            
            wx.navigateTo({
              url: '/packageAstro/pages/ziwei',
              success: (res) => {
                res.eventChannel.emit('astrolabeData', data)
              },
              complete: () => {
                wx.hideLoading()
              }
            })
          } else {
            wx.showToast({
              title: '查询排盘失败',
              icon: "error",
              duration: 1500,
            })
          }
        },
        fail(e) {
          wx.showToast({
            title: '查询排盘失败',
            icon: "error",
            duration: 1500,
          })
        }
      })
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