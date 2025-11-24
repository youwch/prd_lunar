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
    let amount = 1
    let _time = new Date("2025-11-20T14:50:44.736828+08:00")
    let time = formatTime(_time)
    let bill_id = "z5ldbxkj7ht6v8bn9hrcfr97"

    // let amount = options.amount
    // let _time = new Date(options.time)
    // let time = utils.formatTime(_time)
    // let bill_id = options.bill_id

    this.setData({
      amount: amount,
      time: time,
      id: bill_id,
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})