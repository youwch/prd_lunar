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
    showReport: false, // 控制显示还是隐藏整体
    popupScrollTop: 0, // 控制滚动高度的核心变量
    showZodiasReport: false, // 控制显示谁
    showTransitReport: false, // 控制显示谁
    showLengend: false, // 控制显示谁
    zodias: [{
        id: 0,
        name: '白羊',
        ename: 'Aries(Ari)',
        symbol: '♈︎',
      },
      {
        id: 1,
        name: '金牛',
        ename: 'Taurus(Tau)',
        symbol: '♉︎',
      },
      {
        id: 2,
        name: '双子',
        ename: 'Gemini(Gem)',
        symbol: '♊︎',
      },
      {
        id: 3,
        name: '巨蟹',
        ename: 'Cancer(Can)',
        symbol: '♋︎',
      },
      {
        id: 4,
        name: '狮子',
        ename: 'Leo(Leo)',
        symbol: '♌︎',
      },
      {
        id: 5,
        name: '处女',
        ename: 'Virgo(Vir)',
        symbol: '♍︎',
      },
      {
        id: 6,
        name: '天秤',
        ename: 'Libra(Lib)',
        symbol: '♎︎',
      },
      {
        id: 7,
        name: '天蝎',
        ename: 'Scorpio(Sco)',
        symbol: '♏︎',
      },
      {
        id: 8,
        name: '射手',
        ename: 'Sagittarius(Sgr)',
        symbol: '♐︎',
      },
      {
        id: 9,
        name: '摩羯',
        ename: 'Capricorn(Cap)',
        symbol: '♑︎',
      },
      {
        id: 10,
        name: '水瓶',
        ename: 'Aquarius(Aqr)',
        symbol: '♒︎',
      },
      {
        id: 11,
        name: '双鱼',
        ename: 'Pisces(Psc)',
        symbol: '♓︎',
      }
    ],
    planets: [
      // 1. 古典内行星
      {
        id: 0,
        name: '太阳',
        ename: 'Sun(Sun)',
        symbol: '☉',
        memo: '主宰外在显现的核心性格、理智追求。属于古典内行星。'
      },
      {
        id: 1,
        name: '月亮',
        ename: 'Moon(Mon)',
        symbol: '☽',
        memo: '主宰最脆弱的防线、底层潜意识安全感。属于古典内行星。'
      },
      {
        id: 2,
        name: '水星',
        ename: 'Mercury(Mer)',
        symbol: '☿',
        memo: '驱动心智思维逻辑、语言传递才能。属于古典内行星。'
      },
      {
        id: 3,
        name: '金星',
        ename: 'Venus(Ven)',
        symbol: '♀',
        memo: '吸引情感桃花、世俗财富的正财磁场。属于古典内行星。'
      },
      {
        id: 4,
        name: '火星',
        ename: 'Mars(Mar)',
        symbol: '♂',
        memo: '激发日常执行行动力、身体体能。属于古典内行星。'
      },
      // 2. 古典外行星
      {
        id: 5,
        name: '木星',
        ename: 'Jupiter(Jup)',
        symbol: '♃',
        memo: '承载先天的幸运福报、隐藏提携贵人运。属于古典外行星。'
      },
      {
        id: 6,
        name: '土星',
        ename: 'Saturn(Sat)',
        symbol: '♄',
        memo: '打磨后天抗压坚韧度、严肃责任课题。属于古典外行星。'
      },
      // 3. 现代三王星
      {
        id: 7,
        name: '天王星',
        ename: 'Uranus(Ura)',
        symbol: '♅',
        memo: '激发特立独行边界、颠覆性数字化创意。属于现代三王星。'
      },
      {
        id: 8,
        name: '海王星',
        ename: 'Neptune(Nep)',
        symbol: '♆',
        memo: '流淌博大同理心、右脑唯美想象力。属于现代三王星。'
      },
      {
        id: 9,
        name: '冥王星',
        ename: 'Pluto(Plu)',
        symbol: '♇',
        memo: '赋予绝地求生反弹力、非黑即白掌控欲。属于现代三王星。'
      },
      // 4. 现代核心小行星与南北交点虚点
      {
        id: 15,
        name: '凯龙星',
        ename: 'Chiron(Chi)',
        symbol: '⚷',
        memo: '标记灵魂深处最敏感的成长痛点与开悟智慧。属于灵魂疗愈核心小行星。'
      },
      {
        id: 10,
        name: '北交点',
        ename: 'Mean Node(Nod)',
        symbol: '☊',
        memo: '锁定今生大运需要高调开拓的破圈进化通道。属于天文学计算核心虚点。'
      }, // 真实交点可用 TrueNode
      {
        id: 12,
        name: '莉莉丝',
        ename: 'Lilith(Lil)',
        symbol: '⚸',
        memo: '映射内心最执着、最隐秘的野性欲望与极致情感黑洞。属于天文学计算核心虚点。'
      }
    ],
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
        url: '/packageAstro/pages/horoscope'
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
        // console.log('清理临时文件失败', e)
      }
    }
  },

  onPopupEnter() {
    // 每次组件被重新唤醒拉出时，强行将绑定的 scrollTop 先设为 0，实现完美归位
    this.setData({
      popupScrollTop: 0
    });
  },

  // 展示本命格局报告
  showZodiasReport() {
    this.setData({
      showReport: true,
      showZodiasReport: true,
      showTransitReport: false,
      showLengend: false,
      popupScrollTop: 0,
    })
  },

  closeReport() {
    this.setData({
      showReport: false,
      showZodiasReport: false,
      showTransitReport: false,
      showLengend: false,
    })
  },

  // 展示流年运势报告
  showTransitReport() {
    this.setData({
      showReport: true,
      showZodiasReport: false,
      showTransitReport: true,
      showLengend: false,
      popupScrollTop: 0,
    })
  },

  showLengend() {
    this.setData({
      showReport: true,
      showZodiasReport: false,
      showTransitReport: false,
      showLengend: true,
      popupScrollTop: 0,
    })
  },
})