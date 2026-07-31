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
    showReport: false,  // 显示弹出框
    popupScrollTop: 0, // 控制滚动高度的核心变量
    showWuxingReport: false, // 显示五行分析
    showPatternReport: false, // 显示命格分析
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

  // 选择大运
  selectDayun(e) {
    if(e && e.currentTarget) {
      const index = e.currentTarget.id
      if(index || index === 0)
      this.setData({
        currentDayunIndex: index,
        currentYearIndex: 0,
        currentMonthIndex: 0,
      })
    }
  },

  // 选择流年
  selectLiunian(e) {
    if(e && e.currentTarget) {
      const index = e.currentTarget.id
      if(index || index === 0)
      this.setData({
        currentYearIndex: index,
        currentMonthIndex: 0,
      })
    }
  },

  // 选择流月
  selectLiuyue(e) {
    if(e && e.currentTarget) {
      const index = e.currentTarget.id
      if(index || index === 0)
      this.setData({
        currentMonthIndex: index,
      })
    }
  },

  // 显示五行分析
  showWuxing() {
    this.setData({
      showReport: true,
      showWuxingReport: true,
      showPatternReport: false,
      popupScrollTop: 0,
    })
  },

  // 显示命格分析
  showPattern() {
    this.setData({
      showReport: true,
      showWuxingReport: false,
      showPatternReport: true,
      popupScrollTop: 0,
    })
  },

  closeReport() {
    this.setData({
      showReport: false,
      showWuxingReport: false,
      showPatternReport: false,
    })
  },

  onPopupEnter() {
    // 每次组件被重新唤醒拉出时，强行将绑定的 scrollTop 先设为 0，实现完美归位
    this.setData({
      popupScrollTop: 0,
    });
  },
})