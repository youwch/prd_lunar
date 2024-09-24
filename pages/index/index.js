// index.js
const {Solar, SolarWeek, SolarMonth, HolidayUtil, LunarMonth, Lunar} = require('lunar-javascript')

// 0 以周天作为一周的第一天
// 1 以周一作为一周的第一天
const CONFIG_firstDayOfWeek = 1

// sect 为每日宜和忌的流派设置
// 1 以节交接当天起算月
// 2 以节交接时刻起算月
const CONFIG_sect = 1

// 干支起算设置 年
// 0 国标 农历新年是以正月初一起算
// 1 民间 新年以立春零点起算 
// 2 八字 新年以立春节气交接的时刻起算
const CONFIG_ganzhiYear = 1

// 干支起算设置 月
// 0 新的一月以节交接当天零点起算
// 1 新的一月以节交接准确时刻起算
const CONFIG_ganzhiMonth = 0

// 干支起算设置 子时计算方法
// 0 早子时 00:00-00:59
// 1 晚子时 23:00-23:59 晚子时日柱算明天
// 2 晚子时 23:00-23:59 晚子时日柱算当天
const CONFIG_zishi = 0


Page({
  data: {
    today: null,  // 今日
    selectedDay: null, // 选中日
    dayCollection: [], // 一个月中全部的天 二维数组 以周为单位
    isLeepYear: false,  // 是否闰年
    weekHeader: [], // 日历表头
    showSelectDay: false,  // 是否显示日期选择
    showSelectHoliday: false,  // 是否显示假期选择
    showSelectYiJi: false,  // 是否显示吉日选择
    // 用于日期选择弹框
    solarYearsToSelect: [],
    solarMonthsToSelect: [],
    solarDaysToSelect: [],
    currentSelectedSolarYear: "",
    currentSelectedSolarMonth: "",
    currentSelectedSolarDay: "",
    lunarYearsToSelect: [],
    lunarMonthsToSelect: [],
    lunarDaysToSelect: [],
    currentSelectedLunarYear: "",
    currentSelectedLunarMonth: "",
    currentSelectedLunarDay: "",
    currentYearType: true,  // 当前的日期模式 0是公历 1是农历
    value: [0,0,0],  // 日期选择的索引
    solarYearIndex: 0,  // 年的索引 用于年变化时更新此年的月
    lunarYearIndex: 0,
    solarMonthIndex: 0,  // 月的索引 用于月变化时更新此月的天
    lunarMonthIndex: 0,
  },

  onLoad() {
    this.setData({
      weekHeader: this.setWeekHeader(CONFIG_firstDayOfWeek)
    })
    this.today()
  },

  setWeekHeader(firstDayOfWeek) {
    if(firstDayOfWeek === 0) {
      return ['日', '一', '二', '三', '四', '五', '六']
    } else {
      return ['一', '二', '三', '四', '五', '六', '日']
    }
  },

  // 根据传入的阳历天对象 获取天的信息
  getDayInfo(solarDay) {
    const day = this.newDay()
    day.year = solarDay.getYear()
    day.month = solarDay.getMonth()
    day.week = solarDay.getWeekInChinese()
    day.day = solarDay.getDay()
    // 获取一年中第几周
    const nowWeek = SolarWeek.fromYmd(day.year, day.month, day.day, CONFIG_firstDayOfWeek)
    const weekIndexOfYear = nowWeek.getIndexInYear()
    day.weekTotal = weekIndexOfYear
    // 儒略日
    day.julianDay = solarDay.getJulianDay()
    // 假期  不是假期则 holiday 是 null
    let holiday = HolidayUtil.getHoliday(day.year, day.month, day.day)
    if(holiday) {
      day.holiday = holiday.getName()
      if(holiday.isWork()) {
        day.isWork = "班"
      } else {
        day.isWork = "休"
      }
    }
    day.solarFestivals = solarDay.getFestivals()
    day.solarOtherFestivals = solarDay.getOtherFestivals()
    day.xingzuo = solarDay.getXingZuo()
    // 转阴历
    let lunar = solarDay.getLunar()
    day.lunarFestivals = lunar.getFestivals()
    day.lunarOtherFestivals = lunar.getOtherFestivals()
    day.jieqi = lunar.getJieQi()
    day.lunarYear = lunar.getYearInChinese()
    day.lunarMonth = lunar.getMonthInChinese()
    day.lunarDay = lunar.getDayInChinese()
    day.lunarYearshengxiao = lunar.getYearShengXiao()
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
    // 干支时
    day.ganzhiShi = lunar.getTimeInGanZhi() // 存疑 文档未提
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

    return day
  },

  // 根据传入的阳历天对象 获取所在月的所有天
  getDays(solarDay) {
    let daysOfMonth = []
    let weeks = solarDay.getWeeks(CONFIG_firstDayOfWeek)
    for(let i=0; i<weeks.length; i++) {
      let week = []
      let days = weeks[i].getDays()
      for(let j=0; j<days.length; j++) {
        let day = days[j]
        week.push(this.getDayInfo(day))
      }
      daysOfMonth.push(week)
    }
    return daysOfMonth
  },

  // 选择天
  selectDay(e) {
    let day = e.currentTarget.dataset.item
    this.setData({
      selectedDay: day
    })
  },

  // 获取今天
  today() {
    // 获取今日 初始化和今日功能
    const now = Solar.fromDate(new Date())
    const today = this.getDayInfo(now)
    let month = SolarMonth.fromYm(today.year, today.month)
    const dayCollection = this.getDays(month)
    // 阳历转阴历
    const nowLunar = now.getLunar()
    this.setData({
      today: today,
      selectedDay: today,
      dayCollection: dayCollection,
      isLeepYear: now.isLeapYear(),
      currentSelectedSolarYear: today.year,
      currentSelectedSolarMonth: today.month,
      currentSelectedSolarDay: today.day,
      currentSelectedLunarYear: nowLunar.getYearInChinese(),
      currentSelectedLunarMonth: nowLunar.getMonthInChinese(),
      currentSelectedLunarDay: nowLunar.getDayInChinese(),
    })
    
    this.setSolarYearsToSelect()
    this.setLunarYearsToSelect()
    this.setSolarMonthsToSelect()
    this.setLunarMonthsToSelect()
    this.setSolarDaysToSelect(today.year, today.month)
    this.setLunarDaysToSelect(nowLunar.getYear(), nowLunar.getMonth())
  },

  onShow() {
    const tabBar = this.getTabBar()
    tabBar.setData({
      selected: 0
    })
  },

  // 新建一个天对象
  newDay() {
    return {
      year: 0,  // 该天处于哪一年
      month: 0, // 该天处于哪一月
      week: "", // 该天是周几
      weekTotal: 0, // 该天处于一年中第几周
      day: 0, // 该天数值
      julianDay: 0,  // 该天对应的儒略日
      holiday: null, // 该天的法定假日 元旦节、春节、清明节、劳动节、端午节、中秋节、国庆节、国庆中秋和抗战胜利日
      solarFestivals: [], // 该天的节日  国内国际节日和其他纪念日  元旦节、国庆节等，也包括母亲节、父亲节、感恩节、圣诞节等  // 阳历节日和阴历节日区别？
      solarOtherFestivals: [],  // 该天的国际和纪念日 世界抗癌日、香港回归纪念日等
      lunarFestivals: [],
      lunarOtherFestivals: [],
      xingzuo: "", // 该天的星座
      jieqi: "", // 该天的节气
      isWork: null,  // 是否调休上班
      lunarYear: "", // 该天的阴历中文年
      lunarMonth: "", // 该天的阴历中文月
      lunarDay: "", // 该天的阴历中文天
      lunarYearshengxiao: "", // 年的生肖
      ganzhiYear: "", // 干支年
      ganzhiMonth: "", // 干支月
      ganzhiDay: "", // 干支天
      ganzhiShi: "", // 干支时
      yi: [], // 宜
      yiString: "", // 宜字符串
      ji: [], // 忌
      jiString: "", // 忌字符串
    }
  },

  // 是否显示日期选择
  showSelectDate() {
    if(this.data.currentYearType === true) {
      this.setSolarValue()
    } else {
      this.setLunarValue()
    }
    this.setData({
      showSelectDay: true,
    })
  },

  setSolarValue() {
    let solarYearIndex = this.data.solarYearsToSelect.indexOf(this.data.currentSelectedSolarYear)
    let solarMonthIndex = this.data.solarMonthsToSelect.indexOf(this.data.currentSelectedSolarMonth + "月")
    let solarDayIndex = this.data.solarDaysToSelect.indexOf(this.data.currentSelectedSolarDay + "日")
    this.setData({
      value: [solarYearIndex, solarMonthIndex, solarDayIndex],
      solarYearIndex: solarMonthIndex,
      solarMonthIndex: solarMonthIndex
    })
  },

  setLunarValue() {
    let lunarYearIndex = this.data.lunarYearsToSelect.indexOf(this.data.currentSelectedLunarYear)
    let lunarMonthIndex = this.data.lunarMonthsToSelect.indexOf(this.data.currentSelectedLunarMonth+"月")
    let lunarDayIndex = this.data.lunarDaysToSelect.indexOf(this.data.currentSelectedLunarDay)
    this.setData({
      value: [lunarYearIndex, lunarMonthIndex, lunarDayIndex],
      lunarYearIndex: lunarDayIndex,
      lunarMonthIndex: lunarMonthIndex
    })
  },

  closeSelectDate() {
    this.setData({
      showSelectDay: false
    })
  },

  // 获取可选择的年份
  toggleSolarYearType() {
    this.setSolarValue()
    this.setData({
      currentYearType: true
    })
  },

  toggleLunarYearType() {
    this.setLunarValue()
    this.setData({
      currentYearType: false
    })
  },

  selectDate(e) {
    // 农历存在润二月的情况 也需要再获取
    // 根据月的变化对天进行更新 需要注意阳历和阴历一个月中天数不对应 存在索引不一致的情况需要处理
    let solarDay
    let lunarDay
    let dates = e.detail.value
    let yearIndex = dates[0]
    let monthIndex = dates[1]
    let dayIndex = dates[2]
    if(this.data.currentYearType === true) {
      solarDay = Solar.fromYmd(this.data.solarYearsToSelect[yearIndex], monthIndex+1, dayIndex+1)
      lunarDay = solarDay.getLunar()
      // 更新月

    } else {
      let lunarYear = this.chineseToNum(this.data.lunarYearsToSelect[yearIndex])
      lunarDay = Lunar.fromYmd(lunarYear, monthIndex+1, dayIndex+1)
      solarDay = lunarDay.getSolar()
      // 更新月

    }
    this.setData({
      currentSelectedSolarYear: solarDay.getYear(),
      currentSelectedSolarMonth: solarDay.getMonth(),
      currentSelectedSolarDay: solarDay.getDay(),
      currentSelectedLunarYear: lunarDay.getYearInChinese(),
      currentSelectedLunarMonth: lunarDay.getMonthInChinese(),
      currentSelectedLunarDay: lunarDay.getDayInChinese()
    })
  },

  setSolarYearsToSelect() {
    let years = []
    for(let i=1921;i<2125;i++) {
      years.push(i)
    }
    this.setData({
      solarYearsToSelect: years
    })
  },

  setLunarYearsToSelect() {
    let years = []
    for(let i=1921;i<2125;i++) {
      let y = this.numToChinese(i)
      years.push(y)
    }
    this.setData({
      lunarYearsToSelect: years
    })
  },

  setSolarMonthsToSelect() {
    let months = []
    for(let i=1;i<13;i++) {
      months.push(i + "月")
    }
    this.setData({
      solarMonthsToSelect: months
    })
  },

  setLunarMonthsToSelect() {
    this.setData({
      lunarMonthsToSelect: ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月", ]
    })
  },

  setSolarDaysToSelect(year, month) {
    let days = []
    let d = SolarMonth.fromYm(year, month)
    let dd = d.getDays()
    for(let day of dd) {
      days.push(day.getDay() + "日")
    }
    this.setData({
      solarDaysToSelect: days
    })
  },

  setLunarDaysToSelect(year, month) {
    let _days = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"]
    let days = []
    let d = LunarMonth.fromYm(year, month)
    let count = d.getDayCount()
    for(let i=0;i< count; i++) {
      days.push(_days[i])
    }
    this.setData({
      lunarDaysToSelect: days
    })
  },

  // 数字转汉字 可用于年份
  numToChinese(ns) {
    let ss = ns.toString()
    let css = ""
    for(let i=0;i<ss.length;i++) {
      let s = ""
      switch(ss[i]) {
        case "0":
          s = "〇"
          break
        case "1":
          s = "一"
          break
        case "2":
          s = "二"
          break
        case "3":
          s = "三"
          break
        case "4":
          s = "四"
          break
        case "5":
          s = "五"
          break
        case "6":
          s = "六"
          break
        case "7":
          s = "七"
          break
        case "8":
          s = "八"
          break
        case "9":
          s = "九"
          break
        default:
          s = "〇"
      }
      css += s
    }
    return css
  },

  // 汉字转数字 可用于年份
  chineseToNum(ss) {
    let ns = 0
    for(let i=0;i<ss.length;i++) {
      let n = 0
      switch(ss[i]) {
        case "〇":
          n = 0
          break
        case "一":
          n = 1
          break
        case "二":
          n = 2
          break
        case "三":
          n = 3
          break
        case "四":
          n = 4
          break
        case "五":
          n = 5
          break
        case "六":
          n = 6
          break
        case "七":
          n = 7
          break
        case "八":
          n = 8
          break
        case "九":
          n = 9
          break
        default:
          n = 0
      }
      ns += n * Math.pow(10, ss.length-1-i)
    }
    return ns
  }
})
