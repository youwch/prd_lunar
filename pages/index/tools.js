// pages/index/tools.js
Page({

  /**
   * 页面的初始数据
   */
  data: {

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
    const tabBar = this.getTabBar()
    if (tabBar) {
      tabBar.setData({
        selected: 0
      })
    }
  },

  toHoroscope() {
    let url = `/packageAstro/pages/horoscope`
    wx.navigateTo({
      url: url,
    })
  },

  // 转到紫薇斗数选择页面
  toZiweiSelect() {
    let url = `/packageAstro/pages/ziweiSelect`
    wx.navigateTo({
      url: url,
    })
  },

  // 转到八字的页面
  toBaziSelect() {
    let url = `/packageAstro/pages/baziSelect`
    wx.navigateTo({
      url: url,
    })
  },

  // 转到择吉的页面
  toZeji() {
    let url = `/pages/index/zeji`
    wx.navigateTo({
      url: url,
    })
  },
})