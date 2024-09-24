// pages/me/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {

  },

  onShow() {
    const tabBar = this.getTabBar()
    tabBar.setData({
      selected: 1
    })
  },
})