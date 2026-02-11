// pages/index/nongli.js
const {Solar, SolarWeek, LunarYear } = require('lunar-javascript')

const { CONFIG_firstDayOfWeek, CONFIG_ganzhiYear, CONFIG_ganzhiMonth, CONFIG_zishi, CONFIG_sect} = require('../../utils/config')

const {NumToHan} = require('../../utils/lunar')

Page({

  /**
   * 页面的初始数据
   */
  data: {
    scrollHeight: 0,
    selectedDay: null,
    selectedTimes: [],
    selectedTime: {},  // 选中的时间
    nowTime: {},  // 当前时间
    timenow: "", // 用于实时显示
    showTaiyiGeyao: false,  // 用于显示太乙歌诀
    showSelectDay: false, // 用于显示选择日期
    ifQuery: true, // 是否提供查询功能 避免择日和农历页面无限嵌套
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 获取阳历信息
    let year = options.year
    let month = options.month
    let day = options.day
    let query = JSON.parse(options.query)
    let solarDay
    if(!year || !month || !day) {
      solarDay = Solar.fromDate(new Date())
    } else {
      solarDay = Solar.fromYmd(year, month, day)
    }

    // scroll高度
    let totalHeight = wx.getWindowInfo().windowHeight
    let totalWidth = wx.getWindowInfo().windowWidth
    let itemsHeight = 228 * totalWidth / 750
    let sh = totalHeight - itemsHeight

    // 是否显示查询 避免无限页面循环
    this.setData({
      ifQuery: query,
      scrollHeight: sh,
    })

    this.setDay(solarDay)
    
    // 实时更新时间信息
    this.updateNowtime()
  },

  setDay(solarDay) {
    let dayInfo = this.getLunarDayInfo(solarDay)
    let timesInfo = this.getLunarTimesInfo(solarDay)
    this.setData({
      selectedDay: dayInfo,
      selectedTimes: timesInfo
    })

    // 获取当前时辰
    let lunarDay = solarDay.getLunar()
    let shichen = lunarDay.getTime()
    let timeInfo = this.getLunarTimeInfo(shichen)
    this.setData({
      selectedTime: timeInfo
    })
  },

  // 切换上一天
  preDay() {
    let year = this.data.selectedDay.year
    let month = this.data.selectedDay.month
    let day = this.data.selectedDay.day
    let thisDay = Solar.fromYmd(year, month, day)
    let preDay = thisDay.next(-1)
    this.setDay(preDay)
  },

  // 切换下一天
  nextDay() {
    let year = this.data.selectedDay.year
    let month = this.data.selectedDay.month
    let day = this.data.selectedDay.day
    let thisDay = Solar.fromYmd(year, month, day)
    let nextDay = thisDay.next(1)
    this.setDay(nextDay)
  },

  // 间隔1s更新时辰处的时间
  updateNowtime() {
    let that = this
    setInterval( function() {
      let now = new Date()
      // let now = t.toLocaleTimeString('chinese', { hour12: false })  // 用于实时显示
      let tt = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`

      let solarDay = Solar.fromDate(now)
      let lunarDay = solarDay.getLunar()
      let shichen = lunarDay.getTime()
      let timeInfo = that.getLunarTimeInfo(shichen)
      that.setData({
        timenow: tt,
        nowTime: timeInfo
      })
    }, 1000)
  },

  // 是否显示日期选择
  showSelectDate() {
    // 先根据选中的天获取列表相关信息
    // 显示弹框根据选中的日期确定
    this.setData({
      showSelectDay: true,
    })
  },

  // 接受组件数据
  recieveSelectDate(e) {
    let selectedDay = e.detail
    let year = selectedDay.year
    let month = selectedDay.month
    let day = selectedDay.day
    let solarDay = Solar.fromYmd(year, month, day)
    this.setDay(solarDay)
  },

  // 根据阴历日期获取相关数据
  getLunarDayInfo(solarDay) {
    const day = this.newLunarDay()
    // 获取阳历信息
    day.year = solarDay.getYear()
    day.month = solarDay.getMonth()
    day.week = solarDay.getWeekInChinese()
    day.day = solarDay.getDay()
    // 获取一年中第几周
    const nowWeek = SolarWeek.fromYmd(day.year, day.month, day.day, CONFIG_firstDayOfWeek)
    const weekIndexOfYear = nowWeek.getIndexInYear()
    day.weekTotal = weekIndexOfYear
    // 获取农历信息
    let lunar = solarDay.getLunar()
    day.lunarYear = lunar.getYearInChinese()
    day.lunarMonth = lunar.getMonthInChinese()
    day.lunarDay = lunar.getDayInChinese()
    day.lunarYearshengxiao = lunar.getYearShengXiao()
    day.jieqi = lunar.getJieQi()

    // 月相 七政
    day.yuexiang = lunar.getYueXiang()
    day.qizheng = lunar.getZheng()
    // 物候
    day.wuhou = lunar.getHou()
    day.hou = lunar.getWuHou()
    // 六曜
    day.liuyao = lunar.getLiuYao()
    
    // 干支年
    if(CONFIG_ganzhiYear === 0) {
      // 国标 以正月初一起
      day.ganzhiYear = lunar.getYearInGanZhi()
    } else if(CONFIG_ganzhiYear === 1) { 
      // 以立春当天起
      day.ganzhiYear = lunar.getYearInGanZhiByLiChun()
    } else {
      // 以立春交接时刻起
      day.ganzhiYear = lunar.getYearInGanZhiExact()
    }
    // 干支月
    if(CONFIG_ganzhiMonth === 0) {
      // 新的一月以节交接当天零点起算
      day.ganzhiMonth = lunar.getMonthInGanZhi()
    } else {
      // 新的一月以节交接准确时刻起算
      day.ganzhiMonth = lunar.getMonthInGanZhiExact()
    }
    // 干支天
    if(CONFIG_zishi === 0) {
      // 早子时
      day.ganzhiDay = lunar.getDayInGanZhi()
    } else if(CONFIG_zishi === 1) {
      // 晚子时日柱算明天
      day.ganzhiDay = lunar.getDayInGanZhiExact()
    } else {
      // 晚子时日柱算当天
      day.ganzhiDay = lunar.getDayInGanZhiExact2()
    }

    // 宜忌
    day.yi = lunar.getDayYi(CONFIG_sect)
    for(let item of day.yi) {
      day.yiString += " " + item
    }
    day.yiString = day.yiString.slice(1)
    day.ji = lunar.getDayJi(CONFIG_sect)
    for(let item of day.ji) {
      day.jiString += " " + item
    }
    day.jiString = day.jiString.slice(1)

    // 冲煞
    day.dayChong = lunar.getDayChongDesc()
    day.daySha = lunar.getDaySha()
    // 纳音五行
    day.dayNayin = lunar.getDayNaYin()
    day.monthNayin = lunar.getMonthNaYin()
    day.yearNayin = lunar.getYearNaYin()
    // 值星
    day.dayZhixing = lunar.getZhiXing()
    // 吉神方位 诸神方位
    day.dayPositionCai = `${lunar.getDayPositionCaiDesc()}(${lunar.getDayPositionCai()})`
    day.dayPositionXi = `${lunar.getDayPositionXiDesc()}(${lunar.getDayPositionXi()})`
    day.dayPositionFu = `${lunar.getDayPositionFuDesc()}(${lunar.getDayPositionFu()})`
    day.dayPositionYanggui = `${lunar.getDayPositionYangGuiDesc()}(${lunar.getDayPositionYangGui()})`
    day.dayPostionYingui = `${lunar.getDayPositionYinGuiDesc()}(${lunar.getDayPositionYinGui()})`
    // 胎神
    day.dayTaishen = lunar.getDayPositionTai().split(" ")
    // 彭祖百忌
    day.dayPengzugan = lunar.getPengZuGan()
    day.dayPengzuzhi = lunar.getPengZuZhi()
    // 吉神 凶神
    day.dayJishen = lunar.getDayJiShen()
    day.dayXiongshen = lunar.getDayXiongSha()
    // 28 星宿
    day.dayXingxiu = lunar.getXiu() + " " + lunar.getAnimal()
    // 12天神
    day.dayTianshen = lunar.getDayTianShen()
    day.dayTianshenType = lunar.getDayTianShenType()
    // 太岁方位
    day.dayTaisui = `${lunar.getDayPositionTaiSuiDesc()}(${lunar.getDayPositionTaiSui()})`
    day.monthTaisui = `${lunar.getMonthPositionTaiSuiDesc()}(${lunar.getMonthPositionTaiSui()})`
    day.yearTaisui = `${lunar.getYearPositionTaiSuiDesc()}(${lunar.getYearPositionTaiSui()})`
    // 九星
    let jiuxing = lunar.getDayNineStar()
    day.jiuxing = jiuxing.toString()
    day.jiuxingTaiyi = jiuxing.getNameInTaiYi()
    day.jiuxingTaiyiJixiong = jiuxing.getTypeInTaiYi()
    day.jiuxingTaiyiGeyao = jiuxing.getSongInTaiYi()
    day.jiuxingQimen = jiuxing.getNameInQiMen()
    day.jiuxingQimenJixiong = jiuxing.getLuckInQiMen()
    day.jiuxingQimenYinyang = jiuxing.getYinYangInQiMen()
    day.jiuxingQimenBamen = jiuxing.getBaMenInQiMen()
    day.jiuxingXuankong = jiuxing.getNameInXuanKong()
    day.jiuxingXuankongJixiong = jiuxing.getLuckInXuanKong()

    // 阴历年
    let lunarYear = LunarYear.fromYear(lunar.getYear())
    // 黄帝纪元
    day.kaiyuan = NumToHan(day.year + 2697)
    // 三元九运
    day.yuan = lunarYear.getYuan()
    day.yun = lunarYear.getYun()
    // 灶马头
    day.Zaomatou = `${lunarYear.getTouLiang()},${lunarYear.getCaoZi()},${lunarYear.getHuaShou()},${lunarYear.getZhiShui()},${lunarYear.getTuoGu()},${lunarYear.getTuoGu()},${lunarYear.getKanCan()},${lunarYear.getGongZhu()},${lunarYear.getJiaTian()},${lunarYear.getFenBing()},${lunarYear.getDeJin()},${lunarYear.getRenBing()},${lunarYear.getRenChu()}`

    return day
  },

  // 获取一天的时辰信息
  getLunarTimeInfo(lunarTime) {
    let t_ = this.newLunarTime()
    t_.ganzhi = lunarTime.getGanZhi()
    t_.minMin = lunarTime.getMinHm()
    t_.maxMin = lunarTime.getMaxHm()
    t_.yi = lunarTime.getYi()
    for(let item of t_.yi) {
      t_.yiString += " " + item
    }
    t_.yiString = t_.yiString.slice(1)
    t_.ji = lunarTime.getJi()
    for(let item of t_.ji) {
      t_.jiString += " " + item
    }
    t_.jiString = t_.jiString.slice(1)
    t_.tianshen = lunarTime.getTianShen()
    t_.tianshenType = lunarTime.getTianShenType()
    t_.tianshenJixiong = lunarTime.getTianShenLuck()
    t_.wuxing = lunarTime.getNaYin()
    t_.sha = lunarTime.getSha()
    t_.chong = lunarTime.getChongDesc()
    // 时辰九星
    t_.jiuxing = lunarTime.getNineStar().toString()
    // 吉神方位
    t_.timePositionXi = `${lunarTime.getPositionXiDesc()}(${lunarTime.getPositionXi()})`
    t_.timePositionYanggui = `${lunarTime.getPositionYangGuiDesc()}(${lunarTime.getPositionYangGui()})`
    t_.timePostionYingui = `${lunarTime.getPositionYinGuiDesc()}(${lunarTime.getPositionYinGui()})`
    t_.timePositionFu = `${lunarTime.getPositionFuDesc()}(${lunarTime.getPositionFu()})`
    t_.timePositionCai = `${lunarTime.getPositionCaiDesc()}(${lunarTime.getPositionCai()})`

    return t_
  },

  // 获取当天各时辰信息
  getLunarTimesInfo(solarDay) {
    let times = []
    let lunar = solarDay.getLunar(solarDay)
    const times_ = lunar.getTimes()
    for(let i=0;i<times_.length;i++) {
      let t = times_[i]
      let t_ = this.getLunarTimeInfo(t)
      times.push(t_)
    }

    return times
  },

  // 切换时辰
  changeTime(e) {
    let timeInfo = e.currentTarget.dataset.item
    this.setData({
      selectedTime: timeInfo
    })
  },

  // 展示太乙歌诀框
  showTaiyiGeyao() {
    this.setData({
      showTaiyiGeyao: true
    })
  },

  closeTaiyiGeyao() {
    this.setData({
      showTaiyiGeyao: false
    })
  },

  // 转到择吉的页面
  toZeji() {
    let url = `/pages/index/zeji?year=${this.data.selectedDay.year}&month=${this.data.selectedDay.month}&day=${this.data.selectedDay.day}`
    wx.navigateTo({
      url: url,
    })
  },

  // 新建一个天对象
  newLunarDay() {
    return {
      // 阳历信息
      year: 0,  // 该天处于哪一年
      month: 0, // 该天处于哪一月
      week: "", // 该天是周几
      weekTotal: 0, // 该天处于一年中第几周
      day: 0, // 该天数值
      
      // 农历信息
      jieqi: "", // 该天的节气
      lunarYear: "", // 该天的阴历中文年
      lunarMonth: "", // 该天的阴历中文月
      lunarDay: "", // 该天的阴历中文天
      lunarYearshengxiao: "", // 年的生肖
      ganzhiYear: "", // 干支年
      ganzhiMonth: "", // 干支月
      ganzhiDay: "", // 干支天
      // 月相 七政
      yuexiang: "",
      qizheng: "",
      // 物候
      wuhou: "",
      hou: "",

      // 宜忌
      yi: [], // 宜
      yiString: "", // 宜字符串
      ji: [], // 忌
      jiString: "", // 忌字符串
      // 冲煞
      dayChong: "", // 日冲
      daySha: "", // 日煞
      dayNayin: "",  // 纳音五行
      monthNayin: "",
      yearNayin: "",
      liuyao: "",  // 六曜
      dayZhixing: "",  // 值星 值神
      // 吉神方位
      dayPositionXi: "",
      dayPositionYanggui: "",
      dayPostionYingui: "",
      dayPositionFu: "",
      dayPositionCai: "",
      // 胎神
      dayTaishen: "",
      // 彭祖百忌
      dayPengzugan: "",
      dayPengzuzhi: "",
      // 吉神 凶神
      dayJishen: "",
      dayXiongshen: "",
      // 28星宿
      dayXingxiu: "",
      // 12天神
      dayTianshen: "",
      dayTianshenType: "",  // 黑道还是荒岛
      // 太岁方位
      dayTaisui: "",
      yearTaisui: "",
      monthTaisui: "",
      // 九星
      jiuxing: "",
      jiuxingTaiyi: "",
      jiuxingTaiyiJixiong: "",
      jiuxingTaiyiGeyao: "",
      jiuxingQimen: "",
      jiuxingQimenJixiong: "",
      jiuxingQimenYinyang: "",
      jiuxingQimenBamen: "",
      jiuxingXuankong: "",
      jiuxingXuankongJixiong: ""
    }
  },

  newLunarTime() {
    return {
      // 时辰基本信息
      minMin: "",
      maxMin: "",
      ganzhi: "",
      // 时辰宜忌
      yi: [],
      yiString: "",
      ji: [],
      jiString: "",
      // 时辰天神
      tianshen: "",
      tianshenType: "",
      tianshenJixiong: "",
      // 时辰五行
      wuxing: "",
      // 时辰冲煞
      sha: "",
      chong: "",
      // 时辰九星
      jiuxing: "",
      // 吉神方位
      timePositionXi: "",
      timePositionYanggui: "",
      timePostionYingui: "",
      timePositionFu: "",
      timePositionCai: "",
    }
  },

  // 分享转发
  onShareAppMessage() {
    let title = `文辰日历-万年历 ${this.data.selectedDay.lunarMonth}月${this.data.selectedDay.lunarDay}`
    let url = `/pages/index/nongli?year=${this.data.selectedDay.year}&month=${this.data.selectedDay.month}&day=${this.data.selectedDay.day}&query=true`
    return {
      title: title,
      path: url
    }
  },
})