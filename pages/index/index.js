// index.js
const {Solar, SolarWeek, SolarMonth, SolarYear, HolidayUtil, LunarMonth, Lunar, LunarYear} = require('lunar-javascript')

const { CONFIG_firstDayOfWeek, CONFIG_sect, CONFIG_ganzhiYear, CONFIG_ganzhiMonth, CONFIG_zishi, TOTAL_START_DATE, TOTAL_END_DATE } = require('../../utils/config')

let start_date = new Date(TOTAL_START_DATE)
let end_date = new Date(TOTAL_END_DATE)
const _TOTAL_START_DATE = Solar.fromDate(start_date)
const _TOTAL_END_DATE = Solar.fromDate(end_date)

var NOW_DAY // 存储阳历天对象 用于计算 今天
var SELECT_DAY // 存储阳历天对象 用于计算 选择的一天
var TEMP_DAY // 存储阳历天对象 用于计算 日历弹框中临时选择的一天

Page({
  data: {
    today: null,  // 今日
    selectedDay: null, // 选中日
    dayCollection: [], // 一个月中全部的天 二维数组 以周为单位
    daysCollection: [],  // 临近几个月的 dayCollection
    isLeepYear: false,  // 是否闰年
    weekHeader: [], // 日历表头
    splitStart: 0,  // 开始滑动的值 由 splitStart 和 splitEnd 计算滑动方向
    splitEnd: 0,  // 结束滑动的值
    startSplit: true, // 是否开始滑动
    swiperStyle: "",  // swiper的样式 根据内容动态变动
    swiperEnable: true, // swiper 是否可滑动 在上次事件结束前不可滑动
    swiperCurrent: 1, // swiper显示的索引
    // 用于日期选择弹框
    showSelectDay: false,  // 是否显示日期选择
    currentYearType: true,  // 当前的日期模式 0是公历 1是农历
    solarValue: [],  // 日期选择的索引
    lunarValue: [],  // 日期选择的索引
    solarYearIndex: 0,  // 年的索引 用于年变化时更新此年的月
    lunarYearIndex: 0,
    solarMonthIndex: 0,  // 月的索引 用于月变化时更新此月的天
    lunarMonthIndex: 0,
    // 用于放假安排
    showSelectHoliday: false,  // 是否显示假期选择
    holidayPaper: "国务院办公厅关于2024年部分节假日安排的通知（国办发明电〔2023〕7号）",  // 假期标题
    holidayValue: 0, // 弹出框列表的选中索引
    holidays: [],  // 获取的假期 包括name用于显示 和date 是solar对象用于日期选择
    // 用于显示宜忌
    showSelectYiJi: false,  // 是否显示吉日选择
    yijiType: 0, // 0是不显示 1是宜 -1是忌
    yijiName: "", // 宜忌的名称

    total_start_date: "",
    total_end_date: "",
    CONFIG_firstDayOfWeek: CONFIG_firstDayOfWeek,
    CONFIG_ganzhiYear: CONFIG_ganzhiYear,
    CONFIG_ganzhiMonth: CONFIG_ganzhiMonth,
    CONFIG_zishi: CONFIG_zishi,
    CONFIG_sect: CONFIG_zishi,
  },

  onLoad() {
    this.setStartYear()
    this.setData({
      weekHeader: this.setWeekHeader(CONFIG_firstDayOfWeek),
      
      CONFIG_firstDayOfWeek: 1,
      CONFIG_ganzhiYear: 1,
      CONFIG_ganzhiMonth: 0,
      CONFIG_zishi: 0,
      CONFIG_sect: 0,
    })
    this.today()
    this.setHolidays(new Date().getFullYear())
  },

  // 设置起始年份 用于传入组件
  setStartYear() {
    let startYear = TOTAL_START_DATE
    let endYear = TOTAL_END_DATE
    this.setData({
      total_start_date: startYear,
      total_end_date: endYear,
    })
  },

  setWeekHeader(firstDayOfWeek) {
    if(firstDayOfWeek === 0) {
      return ['日', '一', '二', '三', '四', '五', '六']
    } else {
      return ['一', '二', '三', '四', '五', '六', '日']
    }
  },

  setHolidays(year) {
    // 通过网络请求最新的节日安排
    // todo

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
          name: `${year}年${month}月${day}日 ${name}`,
          date: date
        })
      }
    }
    this.setData({
      holidays: holidays
    })
  },

  showSelectHoliday() {
    let index = 0
    let day = this.data.holidays[index].date
    TEMP_DAY = day

    this.setData({
      showSelectHoliday: true
    })
  },

  selectHoliday(e) {
    let index = e.detail.value
    let day = this.data.holidays[index].date
    TEMP_DAY = day
  },

  comfirmHoliday() {
    this.setSelectDay(TEMP_DAY)
    this.setData({
      holidayValue: 0,
      showSelectHoliday: false
    })
  },

  closeSelectHoliday() {
    this.setData({
      showSelectHoliday: false,
      holidayValue: 0
    })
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
  getDays(solarMonth) {
    let daysOfMonth = []
    let weeks = solarMonth.getWeeks(CONFIG_firstDayOfWeek)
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

  // swiper 不可滑动
  slipFobbiden() {
    return false
  },

  updateSwiperCurrent(e) {
    this.setData({
      swiperCurrent: e.detail.current
    })
  },

  // swiper滑动结束后根据方向更新数据
  slipMonth(e) {
    let dx = this.data.splitStart - this.data.splitEnd
    let absDx = Math.abs(dx)

    if(absDx < 20) {
      this.setData({
        swiperEnable: true,
        startSplit: true
      })
      return false
    }
    let direction = dx / Math.abs(dx)
    // 选中一天为当月第一天
    let selectedDay
    let currentMonth = SolarMonth.fromYm(SELECT_DAY.getYear(), SELECT_DAY.getMonth())
    // 需在此判断 是否超出全局
    if(direction > 0) {
      if(currentMonth.getYear() === _TOTAL_START_DATE.getYear() && currentMonth.getMonth() === _TOTAL_START_DATE.getMonth()) {
        selectedDay = _TOTAL_END_DATE
      } else {
        let preMonth
        preMonth = currentMonth.next(-1)
        selectedDay = Solar.fromYmd(preMonth.getYear(), preMonth.getMonth(), 1)
      }
    } else if(direction < 0) {
      if(currentMonth.getYear() === _TOTAL_END_DATE.getYear() && currentMonth.getMonth() === _TOTAL_END_DATE.getMonth()) {
        selectedDay = _TOTAL_START_DATE
      } else {
        let preMonth = currentMonth.next(1)
        selectedDay = Solar.fromYmd(preMonth.getYear(), preMonth.getMonth(), 1)
      }
    } else {
      return
    }
    // 重置daysCollection
    this.setSelectDay(selectedDay)

    this.setData({
      swiperEnable: true,
      startSplit: true
    })
  },

  // 根据swiper的动作判断左右滑动方向
  // swiper加载后第一次滑动正负有问题 到上一页应该是负值 但实际是正直
  // dx 滑到上一页越来越小 下一页越来越大 dx小于17则不翻页
  slipMonthDirection(e) {
    let dx = e.detail.dx
    if(dx !== 0) {
      if(this.data.startSplit) {
        this.setData({
          splitStart: dx,
          startSplit: false,
          swiperEnable: false
        })
      } else {
        this.setData({
          splitEnd: dx,
          swiperEnable: false
        })
      }
    }
  },

  // 选择天
  selectDay(e) {
    let day = e.currentTarget.dataset.item
    if(SELECT_DAY.getMonth() !== day.month) {
      // 需加入超出全局第一个月和全局最后一个月天的选择 只选择 不翻页
      if((day.year <= _TOTAL_START_DATE.getYear() && day.month === 1) || day.year >= _TOTAL_END_DATE.getYear() && day.month === 12) {
        SELECT_DAY = Solar.fromYmd(day.year, day.month, day.day)
        this.setData({
          selectedDay: day,
        })
      } else {
        SELECT_DAY = Solar.fromYmd(day.year, day.month, day.day)
        this.setSelectDay(SELECT_DAY)
      }
    } else {
      SELECT_DAY = Solar.fromYmd(day.year, day.month, day.day)
      this.setData({
        selectedDay: day,
      })
    }
  },

  // 获取今天
  today() {
    // 获取今日 初始化和今日功能
    NOW_DAY = Solar.fromDate(new Date())
    SELECT_DAY = NOW_DAY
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

  // 是否显示日期选择
  showSelectDate() {
    // 先根据选中的天获取列表相关信息
    // 显示弹框根据选中的日期确定
    this.setData({
      showSelectDay: true,
    })
  },

  setSwiperHeight(dayCollection) {
    let swiperStyle = `height: ${dayCollection.length * 138}rpx`
    this.setData({
      swiperStyle: swiperStyle
    })
  },

  // 设置当前选择的天 重置视图
  // 常规前后3个月 5个月效果可能更好
  setSelectDay(d) {
    SELECT_DAY = d
    const day = this.getDayInfo(SELECT_DAY)
  
    // 获取选中月份的天 重置swiper高度
    let month = SolarMonth.fromYm(day.year, day.month)
    const dayCollection = this.getDays(month)
    this.setSwiperHeight(dayCollection)

    // 判断是否是全局第一个月和全局最后一个月 考虑预判的情况 进行循环 目前禁用不好实现
    // 需+-1
    let preMonth
    let nextMonth
    if(day.year === _TOTAL_START_DATE.getYear() && day.month === _TOTAL_START_DATE.getMonth()) {
      // 最初一个月 
      preMonth = SolarMonth.fromYm(_TOTAL_END_DATE.getYear(), _TOTAL_END_DATE.getMonth())
      nextMonth = month.next(1)
    } else if(day.year === _TOTAL_END_DATE.getYear() && day.month === _TOTAL_END_DATE.getMonth()) {
      // 最后一个月
      preMonth = month.next(-1)
      nextMonth = SolarMonth.fromYm(_TOTAL_START_DATE.getYear(), _TOTAL_START_DATE.getMonth())
    } else {
      // 有效区间
      preMonth = month.next(-1)
      nextMonth = month.next(1)
    }
    
    let preDayCollection = this.getDays(preMonth)
    let nextDayCollection = this.getDays(nextMonth)
    
    // 根据 swiper的current来设置数组 swiperCurrent
    // 根据 swiper的左右滑动来设置数组 splipDirection
    // current 012012循环
    let daysCollection = []
    let preMonthIndex = 0
    let nextMonthIndex = 2
    let monthIndex = this.data.swiperCurrent
    
    preMonthIndex = (this.data.swiperCurrent + 3 - 1) % 3
    nextMonthIndex = (this.data.swiperCurrent + 3 + 1) % 3
    
    daysCollection[preMonthIndex] = preDayCollection
    daysCollection[monthIndex] = dayCollection
    daysCollection[nextMonthIndex] = nextDayCollection

    this.setData({
      selectedDay: day,
      dayCollection: dayCollection,
      daysCollection: daysCollection,
      isLeepYear: SELECT_DAY.isLeapYear(),
    })
  },

  // 接受组件数据
  recieveSelectDate(e) {
    let selectedDay = e.detail
    let year = selectedDay.year
    let month = selectedDay.month
    let day = selectedDay.day
    let solarDay = Solar.fromYmd(year, month, day)
    if(year !== this.data.selectedDay.year || month !== this.data.selectedDay.month || day !== this.data.selectedDay.day) {
      this.setSelectDay(solarDay)
    }
  },

  // 用于切换tab bar
  onShow() {
    const tabBar = this.getTabBar()
    tabBar.setData({
      selected: 0
    })
  },

  toNongli() {
    let year = SELECT_DAY.getYear()
    let month = SELECT_DAY.getMonth()
    let day = SELECT_DAY.getDay()
    let url = `/pages/index/nongli?year=${year}&month=${month}&day=${day}`
    wx.navigateTo({
      url: url,
    })
  },
})
