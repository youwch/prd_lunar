// index.js
const {Solar, SolarWeek, SolarMonth, SolarYear, HolidayUtil, LunarMonth, Lunar, LunarYear} = require('lunar-javascript')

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

// 日历选择时对应的全局起始和终止阳历日期 阴历应据此进行计算
const TOTAL_START_DATE = Solar.fromYmd(1994, 1, 1)
const TOTAL_END_DATE = Solar.fromYmd(2124, 12, 31)
const TOTAL_START_DATE_LUNAR = TOTAL_START_DATE.getLunar()
const TOTAL_END_DATE_LUNAR = TOTAL_END_DATE.getLunar()

var NOW_DAY // 存储阳历天对象 用于计算 今天
var SELECT_DAY // 存储阳历天对象 用于计算 选择的一天
var TEMP_DAY // 存储阳历天对象 用于计算 日历弹框中临时选择的一天

const LUNAR_MONTH = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月", "闰正月", "闰二月", "闰三月", "闰四月", "闰五月", "闰六月", "闰七月", "闰八月", "闰九月", "闰十月", "闰冬月", "闰腊月"]
const LUNAR_DAY = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"]
// const LUNAR_MONTHS_TO_SELECT = []  // 根据选择的天实时更新
// const LUNAR_DAYS_TO_SELECT = []  // 根据选择的天实时更新
// const SOLAR_MONTHS_TO_SELECT = []  // 根据选择的天实时更新
// const SOLAR_DAYS_TO_SELECT = []  // 根据选择的天实时更新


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
    solarValue: [],  // 日期选择的索引
    lunarValue: [],  // 日期选择的索引
    solarYearIndex: 0,  // 年的索引 用于年变化时更新此年的月
    lunarYearIndex: 0,
    solarMonthIndex: 0,  // 月的索引 用于月变化时更新此月的天
    lunarMonthIndex: 0,
  },

  onLoad() {
    this.setData({
      weekHeader: this.setWeekHeader(CONFIG_firstDayOfWeek)
    })
    this.setSolarYearsToSelect()
    this.setLunarYearsToSelect()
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
    if(SELECT_DAY.getMonth() !== day.month) {
      SELECT_DAY = Solar.fromYmd(day.year, day.month, day.day)
      this.setSelectDay(SELECT_DAY)
    } else {
      SELECT_DAY = Solar.fromYmd(day.year, day.month, day.day)
    }
    this.setData({
      selectedDay: day
    })
  },

  // 获取今天
  today() {
    // 获取今日 初始化和今日功能
    NOW_DAY = Solar.fromDate(new Date())
    TEMP_DAY = NOW_DAY
    this.setSelectDay(NOW_DAY)
    this.setData({
      today: this.data.selectedDay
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

  // 更新可选择的列表 包括年月日
  updateDaysToSelect(day) {
    const select_lunar = day.getLunar()
    this.setSolarMonthsToSelect(day)
    this.setSolarDaysToSelect(day)
    this.setLunarMonthsToSelect(select_lunar)
    this.setLunarDaysToSelect(select_lunar)
  },

  // 是否显示日期选择
  showSelectDate() {
    // 先根据选中的天获取列表相关信息
    // 显示弹框根据选中的日期确定
    this.updateDaysToSelect(SELECT_DAY)

    this.setValue(SELECT_DAY)

    this.setData({
      showSelectDay: true,
    })
  },

  // 根据临时日期确定索引
  setValue(day) {
    let solarYearIndex = this.data.solarYearsToSelect.indexOf(day.getYear())
    let solarMonthIndex = this.data.solarMonthsToSelect.indexOf(day.getMonth() + "月")
    let solarDayIndex = this.data.solarDaysToSelect.indexOf(day.getDay() + "日")

    let lunar_date = day.getLunar()
    let year = this.numToChinese(lunar_date.getYear())
    let month = lunar_date.getMonth()
    let month_ = Math.abs(month)
    if(month < 0) {
      month_ = LUNAR_MONTH[month_ - 1 + 12]
    } else {
      month_ = LUNAR_MONTH[month_ - 1]
    }
    let lunarYearIndex = this.data.lunarYearsToSelect.indexOf(year)
    let lunarMonthIndex = this.data.lunarMonthsToSelect.indexOf(month_)
    let lunarDayIndex = this.data.lunarDaysToSelect.indexOf(lunar_date.getDayInChinese())

    let solarValue = [solarYearIndex, solarMonthIndex, solarDayIndex]
    let lunarValue = [lunarYearIndex, lunarMonthIndex, lunarDayIndex]

    // console.log("setvalue", solarYearIndex, solarMonthIndex, solarDayIndex)
    // console.log("setvalue", lunarYearIndex, lunarMonthIndex, lunarDayIndex)

    this.setData({
      solarValue: solarValue,
      lunarValue: lunarValue
    })
  },

  // 关闭日期选择框 还原相关数据
  closeSelectDate() {
    this.setData({
      showSelectDay: false,
      currentYearType: true
    })
    TEMP_DAY = SELECT_DAY
  },

  // 设置当前选择的天 重置视图
  setSelectDay(d) {
    SELECT_DAY = d
    const day = this.getDayInfo(SELECT_DAY)
    let month = SolarMonth.fromYm(day.year, day.month)
    const dayCollection = this.getDays(month)
    // 阳历转阴历
    const nowLunar = SELECT_DAY.getLunar()
    this.setData({
      selectedDay: day,
      dayCollection: dayCollection,
      isLeepYear: SELECT_DAY.isLeapYear(),
      currentSelectedSolarYear: day.year,
      currentSelectedSolarMonth: day.month,
      currentSelectedSolarDay: day.day,
      currentSelectedLunarYear: nowLunar.getYearInChinese(),
      currentSelectedLunarMonth: nowLunar.getMonthInChinese(),
      currentSelectedLunarDay: nowLunar.getDayInChinese(),
    })
  },

  comfirmSelect() {
    this.setSelectDay(TEMP_DAY)
    this.setData({
      showSelectDay: false,
      currentYearType: true
    })
  },

  // tab切换阳历
  toggleSolarYearType() {
    this.setData({
      currentYearType: true
    })
  },

  // tab切换农历
  toggleLunarYearType() {
    this.setData({
      currentYearType: false
    })
  },

  // 弹框选择日期 更新临时日期 同时根据日期进行列表的更新
  selectDate(e) {
    let datesIndex = e.detail.value
    let yearIndex = datesIndex[0]
    let monthIndex = datesIndex[1]
    let dayIndex = datesIndex[2]
    // 根据阳历或阴历对临时日期进行实例化
    let lunar_date
    if(this.data.currentYearType) {
      let year = this.data.solarYearsToSelect[yearIndex]
      let month = monthIndex + 1  // 利用索引数值得到月
      let day = dayIndex + 1 // 利用索引数值得到天
      TEMP_DAY = Solar.fromYmd(year, month, day)
      lunar_date = TEMP_DAY.getLunar()
    } else {
      let flag = 1
      let year = this.data.lunarYearsToSelect[yearIndex]
      year = this.chineseToNum(year)
      let month = this.data.lunarMonthsToSelect[monthIndex]
      if(month.includes("闰")) {
        flag = -1
        month.replace("闰", "")
      }
      month = LUNAR_MONTH.indexOf(month) + 1
      month = month * flag
      let day = this.data.lunarDaysToSelect[dayIndex]
      
      // console.log(dayIndex, year, month, day)

      day = LUNAR_DAY.indexOf(day) + 1
      lunar_date = Lunar.fromYmd(year, month, day)
      TEMP_DAY = lunar_date.getSolar()
    }

    // 更新列表和索引
    this.updateDaysToSelect(TEMP_DAY)
    this.setValue(TEMP_DAY)

    // 设置显示
    this.setData({
      currentSelectedSolarYear: TEMP_DAY.getYear(),
      currentSelectedSolarMonth: TEMP_DAY.getMonth(),
      currentSelectedSolarDay: TEMP_DAY.getDay(),
      currentSelectedLunarYear: lunar_date.getYearInChinese(),
      currentSelectedLunarMonth: lunar_date.getMonthInChinese(),
      currentSelectedLunarDay: lunar_date.getDayInChinese()
    })
  },

  // 根据全局起始和终止日期 获取开始和结束年份 阳历
  setSolarYearsToSelect() {
    let years = []
    for(let i=TOTAL_START_DATE.getYear();i<TOTAL_END_DATE.getYear()+1;i++) {
      years.push(i)
    }
    this.setData({
      solarYearsToSelect: years
    })
  },

  // 根据全局起始和终止日期 获取开始和结束年份 阴历
  setLunarYearsToSelect() {
    let years = []
    for(let i=TOTAL_START_DATE_LUNAR.getYear();i<TOTAL_END_DATE_LUNAR.getYear()+1;i++) {
      let y = this.numToChinese(i)
      years.push(y)
    }
    this.setData({
      lunarYearsToSelect: years
    })
  },

  // 阳历 根据日期对象获取当年的所有月
  setSolarMonthsToSelect(day) {
    let months = []
    let year = SolarYear.fromYear(day.getYear())
    for(let month of year.getMonths()) {
      months.push(month.getMonth() + "月")
    }
    this.setData({
      solarMonthsToSelect: months
    })
  },

  // 阴历 根据日期对象获取当年的所有月
  // 考虑全局起始日期 day为阴历日期
  setLunarMonthsToSelect(day) {
    let months = []
    let year = LunarYear.fromYear(day.getYear())
    let months_ = year.getMonthsInYear()
    if(day.getYear() === TOTAL_START_DATE_LUNAR.getYear()) {
      let start_month = TOTAL_START_DATE_LUNAR.getMonth()
      for(let i=months_.length-1;i>=0;i--) {
        let month_ = months_[i].getMonth()
        let month__ = Math.abs(month_)
        if(months_[i].getMonth() < 0) {
          month__ = LUNAR_MONTH[month__ - 1 + 12]
        } else {
          month__ = LUNAR_MONTH[month__ - 1]
        }
        months.push(month__)
        if(month_ === start_month) {
          break
        }
      }
      months.reverse()
    } else if(day.getYear() === TOTAL_END_DATE_LUNAR.getYear()) {
      let end_month = TOTAL_END_DATE_LUNAR.getMonth()
      for(let i=0;i<months_.length;i++) {
        let month_ = months_[i].getMonth()
        let month__ = Math.abs(month_)
        if(months_[i].getMonth() < 0) {
          month__ = LUNAR_MONTH[month__ - 1 + 12]
        } else {
          month__ = LUNAR_MONTH[month__ - 1]
        }
        months.push(month__)
        if(month_ === end_month) {
          break
        }
      }
    } else {
      for(let i=0;i<months_.length;i++) {
        let month_ = Math.abs(months_[i].getMonth())
        if(months_[i].getMonth() < 0) {
          month_ = LUNAR_MONTH[month_ - 1 + 12]
        } else {
          month_ = LUNAR_MONTH[month_ - 1]
        }
        months.push(month_)
      }
    }

    this.setData({
      lunarMonthsToSelect: months
    })
  },

  // 阳历 根据日期对象获取当月的所有天
  // 考虑全局起始日期 以阳历为参考
  setSolarDaysToSelect(day) {
    let days = []
    let month = SolarMonth.fromYm(day.getYear(), day.getMonth())
    let days_ = month.getDays()
    for(let i=0;i<days_.length;i++) {
      let day = days_[i].getDay() + "日"
      days.push(day)
    }
    this.setData({
      solarDaysToSelect: days
    })
  },

  // 阴历 根据日期对象获取当月的所有天
  //  day为阴历日期
  setLunarDaysToSelect(day) {
    let days = []
    let month = LunarMonth.fromYm(day.getYear(), day.getMonth())
    let count = month.getDayCount()
    if(day.getYear() === TOTAL_START_DATE_LUNAR.getYear()) {
      let start_day = TOTAL_START_DATE_LUNAR.getDay()
      for(let i=count-1;i>=0; i--) {
        days.push(LUNAR_DAY[i])
        if(i === start_day) {
          break
        }
      }
      days.reverse()
    } else if(day.getYear() === TOTAL_END_DATE_LUNAR.getYear()) {
      let end_day = TOTAL_START_DATE_LUNAR.getDay()
      for(let i=0;i<count; i++) {
        days.push(LUNAR_DAY[i])
        if(i === end_day) {
          break
        }
      }
    } else {
      for(let i=0;i<count; i++) {
        days.push(LUNAR_DAY[i])
      }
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
  },

  // 用于切换tab bar
  onShow() {
    const tabBar = this.getTabBar()
    tabBar.setData({
      selected: 0
    })
  },
})
