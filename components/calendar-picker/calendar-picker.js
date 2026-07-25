// components/calendar-picker/calendar-picker.js
const { Solar, SolarYear, SolarMonth, Lunar, LunarYear, LunarMonth } = require('lunar-javascript')


Component({

  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    // currentYearType true 是公历 false 是农历
    currentYearType: {
      type: Boolean,
      value: false
    },
    selectedDay: {
      type: Object,
      value: {}
    },
  },

  /**
   * 组件的初始数据
   */
  data: {
    currentSelectedDay: "",
    _startDate: "1920-01-01",
    _endDate: "2124-12-31",
    solarYearsToSelect: [],
    lunarYearsToSelect: [],
    SELECT_DAY: null,
    solarValue: [],  // 日期选择的索引
    lunarValue: [],  // 日期选择的索引
    TOTAL_START_DATE: null,
    TOTAL_END_DATE: null,
    TOTAL_START_DATE_LUNAR: null,
    TOTAL_END_DATE_LUNAR: null,
    LUNAR_MONTH: ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月", "闰正月", "闰二月", "闰三月", "闰四月", "闰五月", "闰六月", "闰七月", "闰八月", "闰九月", "闰十月", "闰冬月", "闰腊月"],
    LUNAR_DAY: ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"]
  },

  // 监测选择数据的变动 更新组件的数据选中
  observers: {
    'selectedDay': function (value) {
      // console.log(this.data.currentSelectedDay)
      // // this.updateSelect(value)
      if(value && this.data.currentSelectedDay && (value.year !== this.data.currentSelectedDay.year || value.month !== this.data.currentSelectedDay.month || value.day !== this.data.currentSelectedDay.day)) {
        this.updateSelect(value)
      }
    },
  },

  lifetimes: {
    // attached 阶段可读取data 不能读取properties
    // 在 pageLifetimes 的 show 中可读写 data 和properties
    attached: function() {
      let solarDay
      if(this.data.currentSelectedDay) {
        solarDay = Solar.fromYmd(this.data.currentSelectedDay.year, this.data.currentSelectedDay.month, this.data.currentSelectedDay.day)
      } else {
        let now = new Date()
        solarDay = Solar.fromDate(now)
      }

      let lunarDay = solarDay.getLunar()
      
      let startDate = this.data._startDate
      let start_date = new Date(startDate)
      let endDate = this.data._endDate
      let end_date = new Date(endDate)
      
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
        currentSelectedDay: {
          "year": solarDay.getYear(),
          "month": solarDay.getMonth(),
          "day": solarDay.getDay(),
        },
        currentSelectedLunarDay: {
          "year": lunarDay.getYearInChinese(),
          "month": lunarDay.getMonthInChinese(),
          "day": lunarDay.getDayInChinese()
        },
      })
      this.setSolarYearsToSelect()
      this.setLunarYearsToSelect()
      this.updateDaysToSelect(solarDay)
      this.setValue(solarDay)
    },
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 选中今天
    today() {
      let now = new Date()
      let changeDay = {
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate()
      }
      this.updateSelect(changeDay)
    },

    // 根据监测的选择天 更新本组件的选择天
    updateSelect(changeDay) {
      if(changeDay) {
        let year = changeDay.year
        let month = changeDay.month
        let day = changeDay.day
        let solarDay = Solar.fromYmd(year, month, day)
        this.setData({
          SELECT_DAY: solarDay
        })
        
        // 更新列表和索引
        this.updateDaysToSelect(solarDay)
        this.setValue(solarDay)
    
        let lunarDay = solarDay.getLunar()
    
        // 设置显示
        // console.log(year, month, day)

        this.setData({
          currentSelectedDay: {
            "year": year,
            "month": month,
            "day": day
          },
          currentSelectedLunarDay: {
            "year": lunarDay.getYearInChinese(),
            "month": lunarDay.getMonthInChinese(),
            "day": lunarDay.getDayInChinese()
          },
        })
      }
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

      // 防止滑动太快的关闭获取不到数据的情况
      if (datesIndex.length < 1) {
        return
      }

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
        SELECT_DAY: TEMP_DAY
      })

      // 更新列表和索引
      this.updateDaysToSelect(TEMP_DAY)
      this.setValue(TEMP_DAY)

      let lunarDay = TEMP_DAY.getLunar()

      // 设置显示
      this.setData({
        currentSelectedDay: {
          "year": TEMP_DAY.getYear(),
          "month": TEMP_DAY.getMonth(),
          "day": TEMP_DAY.getDay()
        },
        currentSelectedLunarDay: {
          "year": lunarDay.getYearInChinese(),
          "month": lunarDay.getMonthInChinese(),
          "day": lunarDay.getDayInChinese()
        },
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
  
      this.setData({
        solarValue: solarValue,
        lunarValue: lunarValue
      })
    },

    // 关闭日期选择框 还原相关数据
    closeSelectDate() {
      this.setData({
        show: false,
        currentYearType: true
      })
    },

    comfirmSelect() {
      this.setData({
        show: false,
        currentYearType: true
      })
      let sendData = {
        year: this.data.SELECT_DAY.getYear(),
        month: this.data.SELECT_DAY.getMonth(),
        day: this.data.SELECT_DAY.getDay()
      }
      this.triggerEvent('send', sendData)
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