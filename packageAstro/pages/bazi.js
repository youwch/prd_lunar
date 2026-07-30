// packageAstro/pages/bazi.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    info: undefined,
    eightChar: undefined,
    dayun: undefined,
    report: undefined,
    currentDayunIndex: 0,
    currentYearIndex: 0,
    currentMonthIndex: 0,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    const eventChannel = this.getOpenerEventChannel()
    // 直接打开此页面则回到填写信息页面
    if (!eventChannel) {
      wx.redirectTo({
        url: '/packageAstro/pages/baziSelect'
      })
    }

    eventChannel.on('astrolabeData', (data) => {
      that.setData({
        info: data.info,
        eightChar: data.eightChar,
        dayun: data.dayunLiunian,
        report: data.report,
      })
    })
  },

  // 显示神煞的解释
  showYearShensha(e) {
    if(e && e.currentTarget && e.currentTarget.id) {
      const key = e.currentTarget.id
      if(this.data.eightChar && this.data.eightChar.year && this.data.eightChar.year.shensha) {
        const text = this.data.eightChar.year.shensha[key]
        if (text) {
          wx.showModal({
            title: key,
            content: text,
            showCancel: false,
            confirmColor: "#F53F3F",
          })
        }
      }
    }
  },

  // 显示神煞的解释
  showMonthShensha(e) {
    if(e && e.currentTarget && e.currentTarget.id) {
      const key = e.currentTarget.id
      if(this.data.eightChar && this.data.eightChar.month && this.data.eightChar.month.shensha) {
        const text = this.data.eightChar.month.shensha[key]
        if (text) {
          wx.showModal({
            title: key,
            content: text,
            showCancel: false,
            confirmColor: "#F53F3F",
          })
        }
      }
    }
  },

  // 显示神煞的解释
  showDayShensha(e) {
    if(e && e.currentTarget && e.currentTarget.id) {
      const key = e.currentTarget.id
      if(this.data.eightChar && this.data.eightChar.day && this.data.eightChar.day.shensha) {
        const text = this.data.eightChar.day.shensha[key]
        if (text) {
          wx.showModal({
            title: key,
            content: text,
            showCancel: false,
            confirmColor: "#F53F3F",
          })
        }
      }
    }
  },

  // 显示神煞的解释
  showTimeShensha(e) {
    if(e && e.currentTarget && e.currentTarget.id) {
      const key = e.currentTarget.id
      if(this.data.eightChar && this.data.eightChar.time && this.data.eightChar.time.shensha) {
        const text = this.data.eightChar.time.shensha[key]
        if (text) {
          wx.showModal({
            title: key,
            content: text,
            showCancel: false,
            confirmColor: "#F53F3F",
          })
        }
      }
    }
  },
})