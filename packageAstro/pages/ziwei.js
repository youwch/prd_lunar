// packageAstro/pages/ziwei.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    info: {}, // 基本出生信息
    pattern: {}, // 格局
    cards: [], // 不同的宫及内容
    showReport: false, // 显示分析报告
    showPattern: false,  // 显示格局分析
    showMing: false,  // 显示本命盘分析
    popupScrollTop: 0, // 控制滚动高度的核心变量
    currentGongIndex: 0,  // 当前宫的索引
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
        url: '/packageAstro/pages/ziweiSelect'
      })
    }

    eventChannel.on('astrolabeData', (data) => {
      const info = data.info
      const pattern = data.fatePattern
      const cards = data.placeCards

      // 对中国日期的表示进行解析处理
      let chineseDate = info.ChineseDate
      if (chineseDate) {
        let formattedChineseDate = ""
        const parts = chineseDate.replace(/ +/g, " ").trim().split(" ")
        if (parts.length >= 3) {
          const year = parts[0].replace("年", "");
          const month = parts[1].replace("月", "");
          const day = parts[2].replace("日", "");

          // 重新组装为符合国潮 UI 规范的带年月日空格字符串
          formattedChineseDate = `${year}年 ${month}月 ${day}日`
        } else {
          formattedChineseDate = chineseDate
        }

        info.ChineseDate = formattedChineseDate
      }

      // 对svg进行base64处理
      if (cards && cards.length > 0) {
        // 获取小程序原生的文件管理器
        const fs = wx.getFileSystemManager()

        cards.forEach((element, index) => {
          const svgString = element.svgString
          let cleanSvg = svgString.replace(/\\"/g, '"')
          // 清洗：移除微信不识别的 <?xml ... ?> 头部声明
          cleanSvg = cleanSvg.replace(/<\?xml[^>]*\?>/i, '').trim()
          const filePath = `${wx.env.USER_DATA_PATH}/astrolabe_ziwei_${element.index}.svg`
          // 将标准的文本字符串直接写成 utf8 文本格式文件
          fs.writeFileSync(filePath, cleanSvg, 'utf8')

          cards[index].svgString = filePath
        })
      }

      this.setData({
        info: info,
        pattern: pattern,
        cards: cards,
      })
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    if (this.data.cards && this.data.cards.length > 0) {
      try {
        this.data.cards.forEach(element => {
          const filePath = element.svgString
          if (filePath) {
            wx.getFileSystemManager().unlinkSync(filePath)
          }
        })
      } catch (e) {
        // console.log('清理临时文件失败', e)
      }
    }
  },

  // 打开格局分析
  openPattern() {
    this.setData({
      showReport: true,
      showPattern: true,
      showMing:false,
      popupScrollTop: 0,
    })
  },

  closeReport() {
    this.setData({
      showReport: false,
      showPattern: false,
      showMing:false,
    })
  },

  // 显示宫分析
  openMing(e) {
    console.log(this.data.currentGongIndex)
    this.setData({
      showReport: true,
      showPattern: false,
      showMing:true,
      popupScrollTop: 0,
    })
  },

  // swiper 滑动时同步当前宫的索引
  updateGongIndex(e) {
    console.log(e.detail.current)
    if(e && e.detail && (e.detail.current || e.detail.current === 0) ) {
      this.setData({
        currentGongIndex: e.detail.current,
      }, () => {
        console.log(this.data.currentGongIndex)
      })
    }
  },

  onPopupEnter() {
    // 每次组件被重新唤醒拉出时，强行将绑定的 scrollTop 先设为 0，实现完美归位
    this.setData({
      popupScrollTop: 0,
    });
  },
})