// components/calendar-picker/calendar-picker.js
const { Solar, SolarYear, SolarMonth, SolarWeek, Lunar, LunarYear, LunarMonth, HolidayUtil } = require('lunar-javascript')


Component({

  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    currentYearType: {
      type: Boolean,
      value: false
    },
    currentSelectedSolarYear: {
      type: Number,
      value: 0
    },
    currentSelectedSolarMonth: {
      type: Number,
      value: 0
    },
    currentSelectedSolarDay: {
      type: Number,
      value: 0
    },
    currentSelectedLunarYear: {
      type: String,
      value: ""
    },
    currentSelectedLunarMonth: {
      type: String,
      value: ""
    },
    currentSelectedLunarDay: {
      type: String,
      value: ""
    },
    startDate: {
      type: String,
      value: "1920-01-01"
    },
    endDate: {
      type: String,
      value: "2124-12-31"
    },
    CONFIG_firstDayOfWeek: {
      type: Number,
      value: 1
    },
    CONFIG_ganzhiYear: {
      type: Number,
      value: 1
    },
    CONFIG_ganzhiMonth: {
      type: Number,
      value: 0
    },
    CONFIG_zishi: {
      type: Number,
      value: 0
    },
    CONFIG_sect: {
      type: Number,
      value: 0
    },
    swiperStyle: {
      type: String,
      value: ""
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    solarYearsToSelect: [],
    lunarYearsToSelect: [],
    SELECT_DAY: null,
    solarValue: [],  // 日期选择的索引
    lunarValue: [],  // 日期选择的索引
    TEMP_DAY: null,
    TOTAL_START_DATE: null,
    TOTAL_END_DATE: null,
    TOTAL_START_DATE_LUNAR: null,
    TOTAL_END_DATE_LUNAR: null,
    LUNAR_MONTH: ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月", "闰正月", "闰二月", "闰三月", "闰四月", "闰五月", "闰六月", "闰七月", "闰八月", "闰九月", "闰十月", "闰冬月", "闰腊月"],
    LUNAR_DAY: ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"]
  },

  lifetimes: {
    ready: function() {
      let solarDay
      if(this.data.currentSelectedSolarYear === 0 && this.data.currentSelectedSolarMonth === 0 && this.data.currentSelectedSolarDay === 0) {
        let now = new Date()
        solarDay = Solar.fromDate(now)
      } else {
        solarDay = Solar.fromYmd(this.data.currentSelectedSolarYear, this.data.currentSelectedSolarMonth, this.data.currentSelectedSolarDay)
      }
      let lunarDay = solarDay.getLunar()

      let start_date = new Date(this.data.startDate)
      let end_date = new Date(this.data.endDate)
      
      const _TOTAL_START_DATE = Solar.fromDate(start_date)
      const _TOTAL_END_DATE = Solar.fromDate(end_date)
      const _TOTAL_START_DATE_LUNAR = _TOTAL_START_DATE.getLunar()
      const _TOTAL_END_DATE_LUNAR = _TOTAL_END_DATE.getLunar()

      this.setData({
        SELECT_DAY: solarDay,
        TOTAL_START_DATE: _TOTAL_START_DATE,
        TOTAL_END_DATE: _TOTAL_END_DATE,
        TOTAL_START_DATE_LUNAR: _TOTAL_START_DATE_LUNAR,
        TOTAL_END_DATE_LUNAR: _TOTAL_END_DATE_LUNAR,
        currentSelectedSolarYear: solarDay.getYear(),
        currentSelectedSolarMonth: solarDay.getMonth(),
        currentSelectedSolarDay: solarDay.getDay(),
        currentSelectedLunarYear: lunarDay.getYearInChinese(),
        currentSelectedLunarMonth: lunarDay.getMonthInChinese(),
        currentSelectedLunarDay: lunarDay.getDayInChinese(),
      })
      this.setSolarYearsToSelect()
      this.setLunarYearsToSelect()
      this.updateDaysToSelect(solarDay)
      this.setValue(solarDay)
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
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

    comfirmSelect() {
      this.triggerEvent('send', "hello")
    },

    // 根据全局起始和终止日期 获取开始和结束年份 阳历
    setSolarYearsToSelect() {
      let years = []
      for(let i=this.data.TOTAL_START_DATE.getYear();i<this.data.TOTAL_END_DATE.getYear()+1;i++) {
        years.push(i)
      }
      this.setData({
        solarYearsToSelect: years
      })
    },

    // 根据全局起始和终止日期 获取开始和结束年份 阴历
    setLunarYearsToSelect() {
      let years = []
      for(let i=this.data.TOTAL_START_DATE_LUNAR.getYear();i<this.data.TOTAL_END_DATE_LUNAR.getYear()+1;i++) {
        let y = this.numToChinese(i)
        years.push(y)
      }
      this.setData({
        lunarYearsToSelect: years
      })
    },

    // 弹框选择日期 更新临时日期 同时根据日期进行列表的更新
    selectDate(e) {
      let TEMP_DAY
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
        let year = this.data.lunarYearsToSelect[yearIndex]
        year = this.chineseToNum(year)
        let month = this.data.lunarMonthsToSelect[monthIndex]
        if(month.includes("闰")) {
          month = month.replace("闰", "")
          month = this.data.LUNAR_MONTH.indexOf(month) + 1
          month = -month
        } else {
          month = this.data.LUNAR_MONTH.indexOf(month) + 1
        }
        
        let day = this.data.lunarDaysToSelect[dayIndex]
        
        // console.log(dayIndex, year, month, day)

        day = this.data.LUNAR_DAY.indexOf(day) + 1
        lunar_date = Lunar.fromYmd(year, month, day)
        TEMP_DAY = lunar_date.getSolar()
      }

      this.setData({
        TEMP_DAY: TEMP_DAY
      })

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

    // 更新可选择的列表 包括年月日
    updateDaysToSelect(day) {
      const select_lunar = day.getLunar()
      this.setSolarMonthsToSelect(day)
      this.setSolarDaysToSelect(day)
      this.setLunarMonthsToSelect(select_lunar)
      this.setLunarDaysToSelect(select_lunar)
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

      if(day.getYear() === this.data.TOTAL_START_DATE_LUNAR.getYear()) {
        let start_month = this.data.TOTAL_START_DATE_LUNAR.getMonth()
        for(let i=months_.length-1;i>=0;i--) {
          let month_ = months_[i].getMonth()
          let month__ = Math.abs(month_)
          if(months_[i].getMonth() < 0) {
            month__ = this.data.LUNAR_MONTH[month__ - 1 + 12]
          } else {
            month__ = this.data.LUNAR_MONTH[month__ - 1]
          }
          months.push(month__)
          if(month_ === start_month) {
            break
          }
        }
        months.reverse()
      } else if(day.getYear() === this.data.TOTAL_END_DATE_LUNAR.getYear()) {
        let end_month = this.data.TOTAL_END_DATE_LUNAR.getMonth()
        for(let i=0;i<months_.length;i++) {
          let month_ = months_[i].getMonth()
          let month__ = Math.abs(month_)
          if(months_[i].getMonth() < 0) {
            month__ = this.data.LUNAR_MONTH[month__ - 1 + 12]
          } else {
            month__ = this.data.LUNAR_MONTH[month__ - 1]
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
            month_ = this.data.LUNAR_MONTH[month_ - 1 + 12]
          } else {
            month_ = this.data.LUNAR_MONTH[month_ - 1]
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
      if(day.getYear() === this.data.TOTAL_START_DATE_LUNAR.getYear()) {
        let start_day = this.data.TOTAL_START_DATE_LUNAR.getDay()
        for(let i=count-1;i>=0; i--) {
          days.push(this.data.LUNAR_DAY[i])
          if(i === start_day) {
            break
          }
        }
        days.reverse()
      } else if(day.getYear() === this.data.TOTAL_END_DATE_LUNAR.getYear()) {
        let end_day = this.data.TOTAL_START_DATE_LUNAR.getDay()
        for(let i=0;i<count; i++) {
          days.push(this.data.LUNAR_DAY[i])
          if(i === end_day) {
            break
          }
        }
      } else {
        for(let i=0;i<count; i++) {
          days.push(this.data.LUNAR_DAY[i])
        }
      }
      this.setData({
        lunarDaysToSelect: days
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
        month_ = this.data.LUNAR_MONTH[month_ - 1 + 12]
      } else {
        month_ = this.data.LUNAR_MONTH[month_ - 1]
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
        show: false,
        currentYearType: true,
        TEMP_DAY: this.data.SELECT_DAY
      })
    },

    comfirmSelect() {
      this.setSelectDay(this.data.TEMP_DAY)
      this.setData({
        show: false,
        currentYearType: true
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
      const nowWeek = SolarWeek.fromYmd(day.year, day.month, day.day, this.data.CONFIG_firstDayOfWeek)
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
      if(this.data.CONFIG_ganzhiYear === 0) {
        // 国标 以正月初一起
        day.ganzhiYear = lunar.getYearInGanZhi()
      } else if(this.data.CONFIG_ganzhiYear === 1) { 
        // 以立春当天起
        day.ganzhiYear = lunar.getYearInGanZhiByLiChun()
      } else {
        // 以立春交接时刻起
        day.ganzhiYear = lunar.getYearInGanZhiExact()
      }
      // 干支月
      if(this.data.CONFIG_ganzhiMonth === 0) {
        // 新的一月以节交接当天零点起算
        day.ganzhiMonth = lunar.getMonthInGanZhi()
      } else {
        // 新的一月以节交接准确时刻起算
        day.ganzhiMonth = lunar.getMonthInGanZhiExact()
      }
      // 干支天
      if(this.data.CONFIG_zishi === 0) {
        // 早子时
        day.ganzhiDay = lunar.getDayInGanZhi()
      } else if(this.data.CONFIG_zishi === 1) {
        // 晚子时日柱算明天
        day.ganzhiDay = lunar.getDayInGanZhiExact()
      } else {
        // 晚子时日柱算当天
        day.ganzhiDay = lunar.getDayInGanZhiExact2()
      }
      // 干支时
      day.ganzhiShi = lunar.getTimeInGanZhi() // 存疑 文档未提
      // 宜忌
      day.yi = lunar.getDayYi(this.data.CONFIG_sect)
      for(let item of day.yi) {
        day.yiString += " " + item
      }
      day.yiString = day.yiString.slice(1)
      day.ji = lunar.getDayJi(this.data.CONFIG_sect)
      for(let item of day.ji) {
        day.jiString += " " + item
      }
      day.jiString = day.jiString.slice(1)

      return day
    },

    // 根据传入的阳历天对象 获取所在月的所有天
    getDays(solarMonth) {
      let daysOfMonth = []
      let weeks = solarMonth.getWeeks(this.data.CONFIG_firstDayOfWeek)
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

    // 设置的日历界面的高度
    setSwiperHeight(dayCollection) {
      let swiperStyle = `height: ${dayCollection.length * 138}rpx`
      this.setData({
        swiperStyle: swiperStyle
      })
    },

    // 常规前后3个月 5个月效果可能更好
    setSelectDay(d) {
      this.setData({
        SELECT_DAY: d
      })
      const nowLunar = d.getLunar()
      const day = this.getDayInfo(d)
    
      // 获取选中月份的天 重置swiper高度
      let month = SolarMonth.fromYm(day.year, day.month)
      const dayCollection = this.getDays(month)
      this.setSwiperHeight(dayCollection)

      // 判断是否是全局第一个月和全局最后一个月 考虑预判的情况 进行循环 目前禁用不好实现
      // 需+-1
      let preMonth
      let nextMonth
      if(day.year === this.data.TOTAL_START_DATE.getYear() && day.month === this.data.TOTAL_START_DATE.getMonth()) {
        // 最初一个月 
        preMonth = SolarMonth.fromYm(this.data.TOTAL_END_DATE.getYear(), this.data.TOTAL_END_DATE.getMonth())
        nextMonth = month.next(1)
      } else if(day.year === this.data.TOTAL_END_DATE.getYear() && day.month === this.data.TOTAL_END_DATE.getMonth()) {
        // 最后一个月
        preMonth = month.next(-1)
        nextMonth = SolarMonth.fromYm(this.data.TOTAL_START_DATE.getYear(), this.data.TOTAL_START_DATE.getMonth())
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
        
      // console.log("month: ", preMonth.toString(), month.toString(), nextMonth.toString())
      // console.log("swiperCurrent", this.data.swiperCurrent)
      // console.log("index", preMonthIndex, monthIndex, nextMonthIndex)
      // console.log("SELECT_DAY", SELECT_DAY.getYear(), SELECT_DAY.getMonth(), SELECT_DAY.getDay())
      
      daysCollection[preMonthIndex] = preDayCollection
      daysCollection[monthIndex] = dayCollection
      daysCollection[nextMonthIndex] = nextDayCollection

      this.setData({
        selectedDay: day,
        dayCollection: dayCollection,
        daysCollection: daysCollection,
        isLeepYear: d.isLeapYear(),
        currentSelectedSolarYear: day.year,
        currentSelectedSolarMonth: day.month,
        currentSelectedSolarDay: day.day,
        currentSelectedLunarYear: nowLunar.getYearInChinese(),
        currentSelectedLunarMonth: nowLunar.getMonthInChinese(),
        currentSelectedLunarDay: nowLunar.getDayInChinese(),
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
  }
})