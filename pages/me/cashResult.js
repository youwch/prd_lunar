// pages/me/cashResult.js
import {formatTime} from '../../utils/util'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    amount: undefined,
    time: undefined,
    id: undefined,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let amount = ('10' / 100).toFixed(2)
    let _time = new Date("2025-11-20T14:50:44.736828+08:00")
    let time = formatTime(_time)
    let bill_id = "z5ldbxkj7ht6v8bn9hrcfr97"

    // let amount = (options.amount / 100).toFixed(2)
    // let _time = new Date(options.time)
    // let time = utils.formatTime(_time)
    // let bill_id = options.bill_id

    this.setData({
      amount: amount,
      time: time,
      id: bill_id,
    })
  },

  handleBackMe() {
    wx.reLaunch({
      url: '/pages/me/index',
    })
  },
})