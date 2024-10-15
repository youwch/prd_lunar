// 新建一个天对象
const { Solar, SolarWeek, HolidayUtil } = require('lunar-javascript')

const { CONFIG_firstDayOfWeek, CONFIG_sect, CONFIG_ganzhiYear, CONFIG_ganzhiMonth, CONFIG_zishi } = require('./config')

function _newDay() {
  return {
    year: 0,  // 该天处于哪一年
    month: 0, // 该天处于哪一月
    week: "", // 该天是周几
    weekTotal: 0, // 该天处于一年中第几周
    day: 0, // 该天数值
    julianDay: 0,  // 该天对应的儒略日
    holiday: null, // 该天的法定假日 元旦节、春节、清明节、劳动节、端午节、中秋节、国庆节、国庆中秋和抗战胜利日
    jiari: null,  // 法定假日当天 holiday是对应的节日 此字段需自行解析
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
}

// 根据传入的阳历天对象 获取天的信息
function _getDayInfo(solarDay) {
  const day = _newDay()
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

  // 根据放假安排计算法定假日当天
  let holidays = _getHolidays(day.year)
  for(let i=0;i<holidays.length;i++) {
    let h = holidays[i]
    if(day.year === h.date.getYear() && day.month === h.date.getMonth() && day.day === h.date.getDay()) {
      day.jiari = h.name
    }
  }
  // 三伏与数九 一般不会同时出现
  let fujiu = lunar.getFu()
  if(fujiu) {
    day.fujiu = `${fujiu.getName()}第${fujiu.getIndex()}天`
  } else {
    fujiu = lunar.getShuJiu()
    if(fujiu) {
      day.fujiu = `${fujiu.getName()}第${fujiu.getIndex()}天`
    }
  }


  // 根据放假安排计算法定假日当天
  // if(day.month === 1 && day.day === 1) {
  //   day.jiari = "元旦"
  // } else if(day.month === 5 && day.day === 1) {
  //   day.jiari = "劳动节"
  // } else if(day.month === 10 && day.day === 1) {
  //   day.jiari = "国庆节"
  // } else if(day.lunarMonth === "正" && day.lunarDay === "初一") {
  //   day.jiari = "春节"
  // } else if(day.jieqi === "清明") {
  //   day.jiari = "清明节"
  // } else if(day.lunarMonth === "五" && day.lunarDay === "初五") {
  //   day.jiari = "端午节"
  // } else if(day.lunarMonth === "八" && day.lunarDay === "十五") {
  //   day.jiari = "中秋节"
  // }

  return day
}

// 根据传入的阳历天对象 获取所在月的所有天
function _getDaysOfMonth(solarMonth) {
  let daysOfMonth = []
  let weeks = solarMonth.getWeeks(CONFIG_firstDayOfWeek)
  for(let i=0; i<weeks.length; i++) {
    let week = []
    let days = weeks[i].getDays()
    for(let j=0; j<days.length; j++) {
      let day = days[j]
      week.push(_getDayInfo(day))
    }
    daysOfMonth.push(week)
  }
  return daysOfMonth
}

// 根据传入阳历年对象获取每一天 以周为单位 存在跨年的情况
function _getDaysOfYear(solarYear) {
  let daysOfYear = []
  // 得到第一周 并通过最后一周获取该年度有多少周 通过周推移得到每周的对象
  let firstWeek = SolarWeek.fromYmd(solarYear.getYear(), 1, 1, CONFIG_firstDayOfWeek)
  let lastWeek = SolarWeek.fromYmd(solarYear.getYear(), 12, 31, CONFIG_firstDayOfWeek)
  let lastIndex = lastWeek.getIndexInYear()
  
  for(let i=0;i<lastIndex;i++) {
    let daysOfWeek = []
    let solarWeek = firstWeek.next(i, false)
    let days = solarWeek.getDays()
    for(let j=0; j<days.length; j++) {
      let day = days[j]
      daysOfWeek.push(_getDayInfo(day))
    }
    daysOfYear.push(daysOfWeek)
  }

  return daysOfYear
}

// 根据传入阳历年对象获取每一天 以月为单位/周为单位 不存在跨越跨年情况
function _getDaysPerMonthOfYear(solarYear) {
  let daysOfYear = []
  let solarMonths = solarYear.getMonths()
  for(let i=0;i<solarMonths.length;i++) {
    let month = solarMonths[i]
    let daysOfMonth = {
      month: month.getMonth(),
      days: []
    }

    let weeks = month.getWeeks(CONFIG_firstDayOfWeek)
    for(let j=0;j<weeks.length;j++) {
      let daysOfWeek = []
      let week = weeks[j]
      let days = week.getDays()
      for(let k=0;k<days.length;k++) {
        let day = days[k]
        daysOfWeek.push(_getDayInfo(day))
      }
      daysOfMonth.days.push(daysOfWeek)
    }
    daysOfYear.push(daysOfMonth)
  }

  return daysOfYear
}

// 获取周的头部
function _getWeekHeader() {
  if(CONFIG_firstDayOfWeek === 0) {
    return ['日', '一', '二', '三', '四', '五', '六']
  } else {
    return ['一', '二', '三', '四', '五', '六', '日']
  }
}

// 根据年份 获取法定假日 当天
function _getHolidays(year) {
  // 去重假期
  let holidays = []
  let holidays_ = HolidayUtil.getHolidays(year)
  // 若当年无节日安排 则去上年度
  for(let i=0;i<holidays_.length;i++) {
    let s = holidays_[i].toString()
    let [date, name, target] = s.split(" ")
    if(date === target) {
      let date = Solar.fromDate(new Date(target))
      let year = (date.getYear() + "").padStart(4, "0")
      let month = (date.getMonth() + "").padStart(2, "0") 
      let day = (date.getDay() + "").padStart(2, "0") 
      holidays.push({
        title: `${year}年${month}月${day}日 ${name}`,
        name: name,
        date: date,
        year: year,
        month: month,
        day: day
      })
    }
  }

  return holidays
}

// 数字转汉字 局限性在于长度
function _numToHan(num) {
  let units = ["万", "千", "百", "十"]
  let hans = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"]
  let str = ""

  let len = units.length
  for(let i=0;i<len;i++) {
    let n = Math.floor(num / Math.pow(10, len - i))
    console.log(n)
    if(n !== 0) {
      str = str + hans[n] + units[i]
      num = num - n * Math.pow(10, len - i)
    } else {
      if(i !== len - 1) {
        str = str + "零"
      }
    }
  }

  if(num !== 0) {
    str = str + hans[num]
  }

  for(let j=2;j<len;j++) {
    str.replace("零" * j, "零")
  }
  if(str.startsWith("零")) {
    str = str.substring(1)
  }
  
  return str
}

module.exports = {
  NewDay: _newDay,
  GetDayInfo: _getDayInfo,
  GetDaysOfMonth: _getDaysOfMonth,
  GetDaysOfYear: _getDaysOfYear,
  GetWeekHeader: _getWeekHeader,
  GetDaysPerMonthOfYear: _getDaysPerMonthOfYear,
  GetHolidays: _getHolidays,
  NumToHan: _numToHan,
}