// pages/me/index.js
import { HttpHandler } from '../../utils/request';
import { JWTPayload } from '../../utils/token'
import { API } from '../../config/api'

Page({

  /**
   * 页面的初始数据
   */
  data: {

  },

  onLoad() {
    
  },

  onShow() {
    const tabBar = this.getTabBar()
    tabBar.setData({
      selected: 1
    })

    let token = wx.getStorageSync('TOKEN')
    if(token) {
      let t = new JWTPayload(token)
      if(!t.isValid) {
        // 如果 token 非法或过期
        wx.showToast({
          title: '登录已过期',
          icon: "error",
          duration: 1500
        })
        wx.removeStorageSync('TOKEN')
      } else {
        // 查询绑定的应用
        HttpHandler("get", API.GET_THIRD_ACCOUNT, null, null, null)
        .then(res => {
          console.log("thirdapps ", res)
        })
        .catch(e => {
          wx.showToast({
            title: e.message,
            icon: "error",
            duration: 1500,
          })
        })
      }
    }
  },

  handleNavLogin() {
    wx.navigateTo({
      url: '/pages/login/login',
    })
  },

  // 绑定微信
  handleBindWechat() {
    wx.login({
      success: (res) => {
        if(res.code) {
          let data = {
            code: res.code
          }
          HttpHandler("post", API.BIND_WECHAT, null, null, data)
          .then(res => {
            wx.showToast({
              title: "绑定成功",
              icon: "success",
              duration: 1500,
            })
            HttpHandler("get", API.GET_THIRD_ACCOUNT, null, null, null)
            .then(res => {
              console.log("thirdapps ", res)
            })
          })
          .catch(e => {
            wx.showToast({
              title: e.message,
              icon: "error",
              duration: 1500,
            })
          })
        }
      },
    })
  },

  // 解绑微信
  handleUnbindWechat() {
    HttpHandler("delete", API.BIND_WECHAT, null, null, null)
    .then(res => {
      wx.showToast({
        title: "解绑成功",
        icon: "success",
        duration: 1500,
      })
      HttpHandler("get", API.GET_THIRD_ACCOUNT, null, null, null)
      .then(res => {
        console.log("thirdapps ", res)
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

  // 退出登录
  handleLogout() {
    HttpHandler("post", API.LOGOUT, null, null, null)
    .then(res => {
      console.log("logout id ", res)
      wx.showToast({
        title: "已退出登录",
        icon: "success",
        duration: 1500,
      })
      wx.removeStorageSync('TOKEN')
    })
    .catch(e => {
      wx.showToast({
        title: e.message,
        icon: "error",
        duration: 1500,
      })
    })
  },
})