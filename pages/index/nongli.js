// pages/index/nongli.js
const {Solar, SolarWeek, Lunar} = require('lunar-javascript')

const { CONFIG_firstDayOfWeek, CONFIG_ganzhiYear, CONFIG_ganzhiMonth, CONFIG_zishi, CONFIG_sect} = require('../../utils/config')

Page({

  /**
   * 页面的初始数据
   */
  data: {
    selectedDay: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 获取阳历信息
    let year = options.year
    let month = options.month
    let day = options.day
    let solarDay
    if(!year || !month || !day) {
      solarDay = Solar.fromDate(new Date())
    } else {
      solarDay = Solar.fromYmd(year, month, day)
    }

    let dayInfo = this.getLunarDayInfo(solarDay)
    this.setData({
      selectedDay: dayInfo
    })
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


    return day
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

      // 宜忌
      yi: [], // 宜
      yiString: "", // 宜字符串
      ji: [], // 忌
      jiString: "", // 忌字符串
      // 冲煞
      dayChong: "", // 日冲
      daySha: "", // 日煞
      dayNayin: "",  // 纳音五行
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
    }
  },
})