// pages/index/horoscope.js

const { GEOCODER_API, TIANDITU_TK } = require("../../utils/config")

Page({
  data: {
    baseDate: undefined,
    baseTime: undefined,
    baseRegion: undefined,
    baseLon: undefined,
    baseLat: undefined,
    transitDate: undefined,
    transitTime: undefined,
    transitRegion: undefined,
    transitLon: undefined,
    transitLat: undefined,
  },

  onLoad(options) {
    // 从缓存中获取之前设置的出生日期时间 出生地
    const baseDatetime = wx.getStorageSync('BASE_DATETIME') || "123"
    console.log(baseDatetime)

    // 获取当前的日期时间和位置 获取星盘等信息 进行渲染
    // let that = this
    // wx.getFuzzyLocation({
    //   type: 'wgs84',
    //   success(res) {
    //     const date = new Date()
    //     console.log(res)
    //   },
    //   fail(e) {
    //     wx.showToast({
    //       title: e.message,
    //       duration: 1500,
    //     })
    //   }
    // })
  },

  // 更新出生日期
  updateBaseDate(e) {
    let baseDate = e.detail.value
    if (baseDate) {
      this.setData({
        baseDate: baseDate,
      })
    }
  },

  // 更新出生时刻
  updateBaseTime(e) {
    let baseTime = e.detail.value
    if (baseTime) {
      this.setData({
        baseTime: baseTime,
      })
    }
  },

  // 更新出生地
  updateBaseRegion(e) {
    if (e.detail && e.detail.value) {
      let address = ""
      for (let i = 0; i < e.detail.value.length; i++) {
        address += e.detail.value[i]
      }

      let that = this
      if (address != "") {
        wx.request({
          url: `${GEOCODER_API}?ds={"keyWord":"${address}"}&tk=${TIANDITU_TK}`,
          success(res) {
            if (res.data && res.data.location) {
              that.setData({
                baseLon: res.data.location.lon,
                baseLat: res.data.location.lat,
              })
            }
          },
          fail(e) {
            wx.showToast({
              title: '位置解析失败',
              icon: "error",
              duration: 1500,
            })
          }
        })
      }
    }
  },

  // 更新流年日期
  updateTransitDate(e) {
    let transitDate = e.detail.value
    if (transitDate) {
      this.setData({
        transitDate: transitDate,
      })
    }
  },

  // 更新流年时刻
  updateTransitTime(e) {
    let transitTime = e.detail.value
    if (transitTime) {
      this.setData({
        transitTime: transitTime,
      })
    }
  },

  // 更新流年地
  updateTransitRegion(e) {
    if (e.detail && e.detail.value) {
      let address = ""
      for (let i = 0; i < e.detail.value.length; i++) {
        address += e.detail.value[i]
      }

      let that = this
      if (address != "") {
        wx.request({
          url: `${GEOCODER_API}?ds={"keyWord":"${address}"}&tk=${TIANDITU_TK}`,
          success(res) {
            if (res.data && res.data.location) {
              that.setData({
                transitLon: res.data.location.lon,
                transitLat: res.data.location.lat,
              })
            }
          },
          fail(e) {
            wx.showToast({
              title: '位置解析失败',
              icon: "error",
              duration: 1500,
            })
          }
        })
      }
    }
  },

  // 根据获取的位置信息反推流年所在地

})