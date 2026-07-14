// pages/index/astroble.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    info: undefined,
    zodiacs: undefined,
    astrolabe: undefined,
    careerIndex: undefined,
    healthIndex: undefined,
    loveIndex: undefined,
    moneyIndex: undefined,
    luckyColor: undefined,
    luckyNumber: undefined,
    report: undefined,
    transitReport: undefined,
    showZodiasReport: false,
    showTransitReport: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    const eventChannel = this.getOpenerEventChannel()
    // 直接打开此页面则回到填写信息页面
    if(!eventChannel) {
      wx.redirectTo({
        url: '/pages/index/horoscope'
      })
    }

    eventChannel.on('astrolabeData', (data) => {
      // 对svg进行base64处理
      const svgString = data.astrolabe
      // 1. 核心清洗：将转义的 \" 替换为标准双引号 "
      let cleanSvg = svgString.replace(/\\"/g, '"')
      // 2. 清洗：移除微信不识别的 <?xml ... ?> 头部声明
      cleanSvg = cleanSvg.replace(/<\?xml[^>]*\?>/i, '').trim()
      // 3. 获取小程序原生的文件管理器
      const fs = wx.getFileSystemManager()
      // 4. 定义一个具有唯一性的本地临时文件路径
      const filePath = `${wx.env.USER_DATA_PATH}/astrolabe_${Date.now()}.svg`
      // 5. 将标准的文本字符串直接写成 utf8 文本格式文件
      fs.writeFileSync(filePath, cleanSvg, 'utf8')

      that.setData({
        info: data.info,
        zodiacs: data.zodiacs,
        astrolabe: filePath,
        careerIndex: data.careerIndex,
        healthIndex: data.healthIndex,
        loveIndex: data.loveIndex,
        moneyIndex: data.moneyIndex,
        luckyColor: data.luckyColor,
        luckyNumber: data.luckyNumber,
        report: data.report,
        transitReport: data.transitReport,
      })
    })
  },


  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    if (this.data.astrolabe) {
      try {
        wx.getFileSystemManager().unlinkSync(this.data.astrolabe)
      } catch (e) {
        console.log('清理临时文件失败', e)
      }
    }
  },

  // 展示本命格局报告
  showZodiasReport() {
    this.setData({
      showZodiasReport: true,
    })
  },

  closeZodiasReport() {
    this.setData({
      showZodiasReport: false,
    })
  },

  // 展示本命格局报告
  showTransitReport() {
    this.setData({
      showTransitReport: true,
    })
  },

  closeTransitReport() {
    this.setData({
      showTransitReport: false,
    })
  },
})