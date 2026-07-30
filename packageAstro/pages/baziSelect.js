const {
  Solar
} = require("lunar-javascript")
const { BAZI_ASTROBLE_API } = require("../../utils/config")

// packageAstro/pages/baziSelect.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    genderRange: ["男", "女"],
    selectedDay: null,
    baseSolarDate: undefined,
    baseLunarDate: undefined,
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
    const baseSolarDate = wx.getStorageSync("baziBaseSolarDate")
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

    const baseTime = wx.getStorageSync("baziBaseTime")
    if (baseTime) initData.baseTime = baseTime

    const baseGenderIndex = wx.getStorageSync("baziBaseGenderIndex")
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

    wx.setStorageSync("baziBaseSolarDate", solarDay.toString())
  },

  // 更新出生时辰
  updateBaseTime(e) {
    let baseTime = e.detail.value
    if (baseTime) {
      this.setData({
        baseTime: baseTime,
      })

      wx.setStorageSync("baziBaseTime", baseTime)
    }
  },

  // 更新出生性别
  updateGender(e) {
    let genderIndex = e.detail.value
    if (genderIndex && this.data.genderRange[genderIndex]) {
      this.setData({
        baseGender: this.data.genderRange[genderIndex],
      })

      wx.setStorageSync("baziBaseGenderIndex", genderIndex)
    }
  },

  // 查看排盘和解读
  toBaziAstroble() {
    if (!this.data.baseSolarDate || !this.data.baseTime || !this.data.baseGender) {
      wx.showToast({
        title: '请完善出生信息',
        icon: "error",
        duration: 1500,
      })
    } else {
      const param = `baseDate=${this.data.baseSolarDate}&dateType=solar&timeIndex=${this.data.baseTime}&gender=${this.data.baseGender}`

      const url = `${BAZI_ASTROBLE_API}?${param}`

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
              url: '/packageAstro/pages/bazi',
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
      title: "文辰日历-八字精批",
      path: '/packageAstro/pages/baziSelect'
    }
  }
})