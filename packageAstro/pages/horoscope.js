// pages/index/horoscope.js

const {
  GEOCODER_API,
  TIANDITU_TK,
  ASTROBLE_API
} = require("../../utils/config")

Page({
  data: {
    maxDate: undefined,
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
    ifOutChina: false,
  },

  onLoad(options) {
    // 获取当前日期的年、月、日，格式化为 "YYYY-MM-DD"
    // 限制出生日期最大值 设置流年信息
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    const hours = String(today.getHours()).padStart(2, '0')
    const minutes = String(today.getMinutes()).padStart(2, '0')

    const initData = {
      maxDate: `${year}-${month}-${day}`,
      transitDate: `${year}-${month}-${day}`,
      transitTime: `${hours}:${minutes}`,
    }

    // 从缓存中获取之前设置的出生日期时间 出生地
    const baseDate = wx.getStorageSync("baseDate")
    if (baseDate) initData.baseDate = baseDate

    const baseTime = wx.getStorageSync("baseTime")
    if (baseTime) initData.baseTime = baseTime

    const baseRegion = wx.getStorageSync("baseRegion")
    if (baseRegion) initData.baseRegion = baseRegion

    const baseLon = wx.getStorageSync("baseLon")
    if (baseLon) initData.baseLon = baseLon

    const baseLat = wx.getStorageSync("baseLat")
    if (baseLat) initData.baseLat = baseLat

    const transitRegion = wx.getStorageSync("transitRegion")
    if (transitRegion) initData.transitRegion = transitRegion

    const transitLon = wx.getStorageSync("transitLon")
    if (transitLon) initData.transitLon = transitLon

    const transitLat = wx.getStorageSync("transitLat")
    if (transitLat) initData.transitLat = transitLat

    this.setData(initData)
  },

  // 获取当前的日期时间和位置 获取星盘等信息
  getCurrentLocation() {
    let that = this
    wx.getFuzzyLocation({
      type: 'wgs84',
      success(res) {
        // console.log(res)
        if (res && res.longitude && res.latitude) {
          wx.request({
            url: `${GEOCODER_API}?postStr={'lon':${res.longitude},'lat':${res.latitude},'ver':1}&type=geocode&tk=${TIANDITU_TK}`,
            success(res2) {
              if (res2.statusCode && res2.statusCode == 200 && res2.data && res2.data.result && res2.data.result.addressComponent) {
                const region = res2.data.result.addressComponent
                // 判断国外则直接显示地址
                let transitRegion_ = []
                // console.log(res2)
                if(region.nation != "中国") {
                  transitRegion_ = [region.nation, region.address, region.address_position]
                } else {
                  transitRegion_ = [region.province, region.city, region.county]
                }

                that.setData({
                  transitRegion: transitRegion_,
                  transitLon: res.longitude,
                  transitLat: res.latitude,
                })

                wx.setStorageSync("transitLon", res.longitude)
                wx.setStorageSync("transitLat", res.latitude)
                wx.setStorageSync("transitRegion", [region.province, region.city, region.county])
              } else {
                wx.showToast({
                  title: '位置解析失败',
                  icon: "error",
                  duration: 1500,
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
        } else {
          wx.showToast({
            title: "获取当前位置失败",
            icon: "error",
            duration: 1500,
          })
        }
      },
      fail(e) {
        wx.showToast({
          title: "获取当前位置失败",
          icon: "error",
          duration: 1500,
        })
      }
    })
  },

  // 更新出生日期
  updateBaseDate(e) {
    let baseDate = e.detail.value
    if (baseDate) {
      this.setData({
        baseDate: baseDate,
      })

      wx.setStorageSync("baseDate", baseDate)
    }
  },

  // 更新出生时刻
  updateBaseTime(e) {
    let baseTime = e.detail.value
    if (baseTime) {
      this.setData({
        baseTime: baseTime,
      })

      wx.setStorageSync("baseTime", baseTime)
    }
  },

  // 更新出生地
  updateBaseRegion(e) {
    if (e.detail && e.detail.value) {
      this.setData({
        baseRegion: e.detail.value
      })

      wx.setStorageSync("baseRegion", e.detail.value)

      let address = ""
      for (let i = 0; i < e.detail.value.length; i++) {
        address += e.detail.value[i]
      }

      let that = this
      if (address != "") {
        wx.request({
          url: `${GEOCODER_API}?ds={"keyWord":"${address}"}&tk=${TIANDITU_TK}`,
          success(res) {
            if (res.statusCode && res.statusCode == 200 && res.data && res.data.location) {
              that.setData({
                baseLon: res.data.location.lon,
                baseLat: res.data.location.lat,
              })

              wx.setStorageSync("baseLon", res.data.location.lon)
              wx.setStorageSync("baseLat", res.data.location.lat)
            } else {
              wx.showToast({
                title: '位置解析失败',
                icon: "error",
                duration: 1500,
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

      wx.setStorageSync("transitDate", transitDate)
    }
  },

  // 更新流年时刻
  updateTransitTime(e) {
    let transitTime = e.detail.value
    if (transitTime) {
      this.setData({
        transitTime: transitTime,
      })

      wx.setStorageSync("transitTime", transitTime)
    }
  },

  // 更新流年地
  updateTransitRegion(e) {
    if (e.detail && e.detail.value) {
      this.setData({
        transitRegion: e.detail.value
      })

      wx.setStorageSync("transitRegion", e.detail.value)

      let address = ""
      for (let i = 0; i < e.detail.value.length; i++) {
        address += e.detail.value[i]
      }

      let that = this
      if (address != "") {
        wx.request({
          url: `${GEOCODER_API}?ds={"keyWord":"${address}"}&tk=${TIANDITU_TK}`,
          success(res) {
            if (res.statusCode && res.statusCode == 200 && res.data && res.data.location) {
              that.setData({
                transitLon: res.data.location.lon,
                transitLat: res.data.location.lat,
              })

              wx.setStorageSync("transitLon", res.data.location.lon)
              wx.setStorageSync("transitLat", res.data.location.lat)
            } else {
              wx.showToast({
                title: '位置解析失败',
                icon: "error",
                duration: 1500,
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

  // 查看星盘及运势
  toAstroble() {
    if (!this.data.baseDate || !this.data.baseTime || !this.data.baseRegion) {
      wx.showToast({
        title: '请完善出生信息',
        icon: "error",
        duration: 1500,
      })
    } else if (!this.data.baseLon || !this.data.baseLat) {
      wx.showToast({
        title: '请重新选择出生地',
        icon: "error",
        duration: 1500,
      })
    } else if (!this.data.transitDate || !this.data.transitTime || !this.data.transitRegion) {
      wx.showToast({
        title: '请完善流年信息',
        icon: "error",
        duration: 1500,
      })
    } else if (!this.data.transitLon || !this.data.transitLat) {
      wx.showToast({
        title: '请重新选择流年地',
        icon: "error",
        duration: 1500,
      })
    } else {
      const param = `baseDatetime=${this.data.baseDate + " " + this.data.baseTime}&baseLon=${this.data.baseLon}&baseLat=${this.data.baseLat}&transitDatetime=${this.data.transitDate + " " + this.data.transitTime}&transitLon=${this.data.transitLon}&transitLat=${this.data.transitLat}`

      const url = `${ASTROBLE_API}?${param}`

      wx.showLoading({
        title: '星盘分析中...',
      })

      let that = this
      wx.request({
        method: "GET",
        url: url,
        success(res) {
          if (res.statusCode === 200 && res.data && res.data.code === 1000 && res.data.data) {
            let data = res.data.data
            // 补全基本信息
            data.info = {
              baseDatetime: `${that.data.baseDate} ${that.data.baseTime}`,
              baseRegion: `${that.data.baseRegion[0]}${that.data.baseRegion[1]}${that.data.baseRegion[2]}`,
              transitDatetime: `${that.data.transitDate} ${that.data.transitTime}`,
              transitRegion: `${that.data.transitRegion[0]}${that.data.transitRegion[1]}${that.data.transitRegion[2]}`,
            }
            wx.navigateTo({
              url: '/packageAstro/pages/astroble',
              success: (res) => {
                res.eventChannel.emit('astrolabeData', data)
              },
              complete: () => {
                wx.hideLoading()
              }
            })
          } else {
            wx.showToast({
              title: '查询星盘失败',
              icon: "error",
              duration: 1500,
            })
          }
        },
        fail(e) {
          wx.showToast({
            title: '查询星盘失败',
            icon: "error",
            duration: 1500,
          })
        }
      })
    }
  },

  // 分享转发
  onShareAppMessage() {
    return {
      title: "文辰日历-星座运势",
      path: '/packageAstro/pages/horoscope'
    }
  },
})