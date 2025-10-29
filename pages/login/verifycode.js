// pages/login/verifycode.js
import { HttpHandler } from '../../utils/request';
import { API } from '../../config/api'

const app = getApp()
const apiLoginCode = API.GET_LOGIN_CODE
const key = app.globalData.GISIFY_KEY

// 计时器
let counter = undefined

Page({

  /**
   * 页面的初始数据
   */
  data: {
    // 电话号码
    phone: "",
    displayPhone: "",
    // 验证码
    code: "",
    // 错误提示
    inputTips: "",
    // 倒计时
    second: 0,
  },

  onLoad(query) {
    let phone = query.phone
    let reg = /^(1[3-9][0-9])\d{4}(\d{4}$)/
    let phone_ = phone.replace(reg, "$1****$2")
    this.setData({
      phone: phone,
      displayPhone: phone_,
    })

    // 倒计时
    this.CountSecond()
  },

  // 输入验证码
  handleInputCode(e) {
    this.setData({
      code: e.detail,
      inputTips: "",
    })
  },

  // 发送验证码
  handleGetVerifyCode() {
    this.setData({
      code: "",
      inputTips: "",
    })

    let url = `${apiLoginCode}?phone=${this.data.phone}`
    HttpHandler("get", url, null, null, null)
    .then(res => {
      wx.showToast({
        title: '已成功发送',
        icon: "success",
        duration: 1500,
      })

      // 重置时间 倒计时
      this.CountSecond()
    })
    .catch(e => {
      wx.showToast({
        title: e.message,
        icon: "error",
        duration: 1500,
      })
    })
  },

  // 倒计时
  CountSecond() {
    this.setData({
      second: 10,
    })
    counter = setInterval(() => {
      if(this.data.second > 0) {
        this.setData({
          second: this.data.second - 1
        })
      } else {
        clearInterval(counter)
        counter = undefined
      }
    }, 1000)
  },

  // 短信验证码登录
  handleLoginWithVerifyCode() {
    if(this.data.code == "" || this.data.code.length < 4) {
      this.setData({
        inputTips: "验证码错误"
      })
      return
    }

    // 获取设备信息 用于指纹 登录
    let deviceInfo = wx.getDeviceInfo()
    let data = {
      phone: this.data.phone,
      code: this.data.code,
      device_name: `${deviceInfo.brand}-${deviceInfo.model}`,
      device_finger: "",
      app_key: key,
    }
    HttpHandler("post", apiLoginCode, null, null, data)
    .then(res => {
      wx.setStorageSync('TOKEN', res)
      wx.showToast({
        title: '登录成功',
        icon: "success",
        duration: 1500,
        success: () => {
          // 发送成功 跳转到个人页
          wx.switchTab({
            url: `/pages/me/index`,
          })
        }
      })
    })
    .catch(e => {
      this.setData({
        inputTips: e.message
      })
    })
  },
})