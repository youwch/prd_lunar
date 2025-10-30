// pages/login/login.js
import { VerifyPhone } from '../../utils/verify';
import { HttpHandler } from '../../utils/request';
import { API } from '../../config/api'

const app = getApp()
const apiLoginCode = API.GET_LOGIN_CODE
const apiLoginWechat = API.LOGIN_WECHAT
const key = app.globalData.GISIFY_KEY

Page({

  /**
   * 页面的初始数据
   */
  data: {
    // 电话号码
    phone: "",
    // 默认不同意协议
    agree: false,
    // 显示协议弹框
    showProtocol: false,
    // 协议名称 通过 getPrivacySetting 获取重置
    protocolName: "《用户隐私协议》",
    // 错误提示
    inputTips: ""
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    // 结合 小程序隐私协议开发指南 在 protocol 组件中已处理
    wx.getPrivacySetting({
      success(res) {
        that.setData({
          protocolName: res.privacyContractName,
        })
      }
    })
  },

  // 弹出框同意协议
  handleAgree(e) {
    this.setData({
      agree: e.detail,
      showProtocol: false
    })
  },

  // 显示协议弹出框
  handleShowProtocol() {
    this.setData({
      showProtocol: true,
    })
  },

  // 输入手机号
  handleInputPhone(e) {
    this.setData({
      phone: e.detail,
      inputTips: "",
    })
  },

  // 获取短信验证码
  handleGetVerifyCode() {
    // 是否同意协议
    if(!this.data.agree) {
      this.setData({
        showProtocol: true,
      })
      return
    }
    
    // 校验手机号
    let ifPhone = VerifyPhone(this.data.phone)
    if(!ifPhone) {
      this.setData({
        inputTips: "请输入正确的手机号"
      })
      return
    }

    let url = `${apiLoginCode}?phone=${this.data.phone}`
    HttpHandler("get", url, null, null, null)
    .then(res => {
      wx.showToast({
        title: '已成功发送',
        icon: "success",
        duration: 1500,
        success: () => {
          // 发送成功 跳转到验证码输入页面
          setTimeout(() => {
            wx.navigateTo({
              url: `/pages/login/verifycode?phone=${this.data.phone}`,
            })
          }, 1500)
        }
      })
    })
    .catch(e => {
      wx.showToast({
        title: e.message,
        icon: "error",
        duration: 1500,
      })
    })
  },

  // 微信登录
  handleLoginWechat() {
    wx.login({
      success: (res) => {
        if(res.code) {
          let deviceInfo = wx.getDeviceInfo()
          let data = {
            code: res.code,
            device_name: `${deviceInfo.brand}-${deviceInfo.model}`,
            device_finger: "",
            app_key: key,
          }
          HttpHandler("post", apiLoginWechat, null, null, data)
          .then(res => {
            console.log("new",res)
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
            wx.showToast({
              title: e.message,
              icon: "error",
              duration: 1500,
            })
          })
        } else {
          wx.showToast({
            title: '获取登录码失败',
            icon: "error",
            duration: 1500,
          })
        }
      },
      fail: () => {
        wx.showToast({
          title: '登录失败',
          icon: "error",
          duration: 1500,
        })
      },
    })
  },
})