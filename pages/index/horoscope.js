// pages/index/horoscope.js
import { GetHoroscopeInfo } from '../../utils/astro'

Page({
  data: {
    test: 0,
  },

  onLoad(options) {
    // 获取当前的日期时间和位置
    const date = new Date()
    
    let test = GetHoroscopeInfo({
      year: date.getFullYear(),
      month: date.getMonth(),
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
    }, {
      lon: 117,
      lat: 36,
    })

    wx.getFuzzyLocation({
      type: 'wgs84',
      success(res) {
        console.log("res", res)
      },
      fail(e) {
        console.log(e)
      }
    })
    this.setData({
      test: test,
    })

  },
})