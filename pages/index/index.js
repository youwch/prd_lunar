// index.js
const {
  Solar,
  SolarMonth,
  HolidayUtil
} = require('lunar-javascript')

const {
  CONFIG_firstDayOfWeek,
  CONFIG_ganzhiYear,
  CONFIG_ganzhiMonth,
  CONFIG_zishi,
  TOTAL_START_DATE,
  TOTAL_END_DATE,
  HOLIDAY_API
} = require('../../utils/config')

const {
  GetDayInfo,
  GetDaysOfMonth,
  GetWeekHeader,
  GetHolidays
} = require('../../utils/lunar')

let start_date = new Date(TOTAL_START_DATE)
let end_date = new Date(TOTAL_END_DATE)
const _TOTAL_START_DATE = Solar.fromDate(start_date)
const _TOTAL_END_DATE = Solar.fromDate(end_date)

var NOW_DAY // 存储阳历天对象 用于计算 今天
var SELECT_DAY // 存储阳历天对象 用于计算 选择的一天
var TEMP_DAY // 存储阳历天对象 用于计算 日历弹框中临时选择的一天

Page({
  data: {
    today: null, // 今日
    selectedDay: null, // 选中日
    dayCollection: [], // 一个月中全部的天 二维数组 以周为单位
    daysCollection: [], // 临近几个月的 dayCollection
    isLeepYear: false, // 是否闰年
    weekHeader: [], // 日历表头
    splitStart: 0, // 开始滑动的值 由 splitStart 和 splitEnd 计算滑动方向
    splitEnd: 0, // 结束滑动的值
    startSplit: true, // 是否开始滑动
    swiperStyle: "", // swiper的样式 根据内容动态变动
    swiperEnable: true, // swiper 是否可滑动 在上次事件结束前不可滑动
    swiperCurrent: 1, // swiper显示的索引
    // 用于日期选择弹框
    showSelectDay: false, // 是否显示日期选择
    currentYearType: true, // 当前的日期模式 0是公历 1是农历
    solarValue: [], // 日期选择的索引
    lunarValue: [], // 日期选择的索引
    solarYearIndex: 0, // 年的索引 用于年变化时更新此年的月
    lunarYearIndex: 0,
    solarMonthIndex: 0, // 月的索引 用于月变化时更新此月的天
    lunarMonthIndex: 0,
    // 用于放假安排
    showSelectHoliday: false, // 是否显示假期选择
    holidayPapers: null, // 假期标题
    holidayValue: 0, // 弹出框列表的选中索引
    holidays: [], // 获取的假期 包括name用于显示 和date 是solar对象用于日期选择
    // 用于显示宜忌
    showSelectYiJi: false, // 是否显示吉日选择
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
    let that = this
    let url = `${HOLIDAY_API}`
    wx.request({
      method: "GET",
      url: url,
      success(res) {
        if (res.statusCode === 200 && res.data && res.data.data) {
          let names = res.data.data.names
          let data = res.data.data.data
          let docs = res.data.data.docs
          if (names || data) {
            HolidayUtil.fix(names, data)
          }
          if (docs) {
            that.setData({
              holidayPapers: docs
            })
          }
        } else {
          wx.showToast({
            title: '获取放假安排失败',
            icon: "error",
            duration: 1500,
          })
        }
      },
      fail(e) {
        wx.showToast({
          title: '获取放假安排失败',
          icon: "error",
          duration: 1500,
        })
      },
      complete() {
        that.init()
      }
    })
  },

  init() {
    this.setStartYear()
    this.setData({
      weekHeader: GetWeekHeader(),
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

  setHolidays(year) {
    let holidays = GetHolidays(year)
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
    let index_ = -1
    let index = e.detail.value
    if (index && index.length > 0) {
      index_ = index[0]
    }
    
    let day = this.data.holidays[index_].date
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

    if (absDx < 20) {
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
    if (direction > 0) {
      if (currentMonth.getYear() === _TOTAL_START_DATE.getYear() && currentMonth.getMonth() === _TOTAL_START_DATE.getMonth()) {
        selectedDay = _TOTAL_END_DATE
      } else {
        let preMonth
        preMonth = currentMonth.next(-1)
        selectedDay = Solar.fromYmd(preMonth.getYear(), preMonth.getMonth(), 1)
      }
    } else if (direction < 0) {
      if (currentMonth.getYear() === _TOTAL_END_DATE.getYear() && currentMonth.getMonth() === _TOTAL_END_DATE.getMonth()) {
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
    if (dx !== 0) {
      if (this.data.startSplit) {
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
    if (SELECT_DAY.getMonth() !== day.month) {
      // 需加入超出全局第一个月和全局最后一个月天的选择 只选择 不翻页
      if ((day.year <= _TOTAL_START_DATE.getYear() && day.month === 1) || day.year >= _TOTAL_END_DATE.getYear() && day.month === 12) {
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
    const day = GetDayInfo(SELECT_DAY)

    // 获取选中月份的天 重置swiper高度
    let month = SolarMonth.fromYm(day.year, day.month)
    const dayCollection = GetDaysOfMonth(month)
    this.setSwiperHeight(dayCollection)

    // 判断是否是全局第一个月和全局最后一个月 考虑预判的情况 进行循环 目前禁用不好实现
    // 需+-1
    let preMonth
    let nextMonth
    if (day.year === _TOTAL_START_DATE.getYear() && day.month === _TOTAL_START_DATE.getMonth()) {
      // 最初一个月 
      preMonth = SolarMonth.fromYm(_TOTAL_END_DATE.getYear(), _TOTAL_END_DATE.getMonth())
      nextMonth = month.next(1)
    } else if (day.year === _TOTAL_END_DATE.getYear() && day.month === _TOTAL_END_DATE.getMonth()) {
      // 最后一个月
      preMonth = month.next(-1)
      nextMonth = SolarMonth.fromYm(_TOTAL_START_DATE.getYear(), _TOTAL_START_DATE.getMonth())
    } else {
      // 有效区间
      preMonth = month.next(-1)
      nextMonth = month.next(1)
    }

    let preDayCollection = GetDaysOfMonth(preMonth)
    let nextDayCollection = GetDaysOfMonth(nextMonth)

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

    // 根据选择天的年份判断是否更新 放假安排的列表
    if (this.data.selectedDay && (day.year != this.data.selectedDay.year)) {
      console.log(day.year)
      this.setHolidays(day.year)
    }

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
    if (year !== this.data.selectedDay.year || month !== this.data.selectedDay.month || day !== this.data.selectedDay.day) {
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
    let url = `/pages/index/nongli?year=${year}&month=${month}&day=${day}&query=true`
    wx.navigateTo({
      url: url,
    })
  },

  // 分享转发
  onShareAppMessage() {
    return {
      title: "文辰日历",
      path: '/pages/index/index'
    }
  },

  toHoroscope() {
    let url = `/packageAstro/pages/horoscope`
    wx.navigateTo({
      url: url,
    })
  },

  // 转到择吉的页面
  toZeji() {
    let url = `/pages/index/zeji`
    wx.navigateTo({
      url: url,
    })
  },
})