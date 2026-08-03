// 日历选择时对应的全局起始和终止阳历日期 阴历应据此进行计算
const _TOTAL_START_YEAR = 1920
const _TOTAL_END_YEAR = 2124
const _TOTAL_START_DATE = "1920-01-01"
const _TOTAL_END_DATE = "2124-12-31"

const _LUNAR_MONTH = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月", "闰正月", "闰二月", "闰三月", "闰四月", "闰五月", "闰六月", "闰七月", "闰八月", "闰九月", "闰十月", "闰冬月", "闰腊月"]
const _LUNAR_DAY = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"]


// const _server = "http://127.0.0.1:7005"   // test
// const _holiday_api = _server + "/date/holiday"
// const _astroble_api = _server + "/astro/astrolabe"
// const _ziwei_astroble_api = _server + "/ziwei/astrolabe"
// const _bazi_astroble_api = _server + "/bazi/astrolabe"

const _server = "https://meigo.gisify.com"
const _holiday_api = _server + "/api/v1/calendar/date/holiday"
const _astroble_api = _server + "/api/v1/calendar/astro/astrolabe"
const _ziwei_astroble_api = _server + "/api/v1/calendar/ziwei/astrolabe"
const _bazi_astroble_api = _server + "/api/v1/calendar/bazi/astrolabe"

const _tianditu_tk = "024b7cae3df2e9a7c7438d53771a7239"
// const _tianditu_server = "https://api.tianditu.gov.cn"
const _geocoder_api = `${_server}/tianditu/geocoder`


module.exports = {
    // 0 以周天作为一周的第一天
  // 1 以周一作为一周的第一天
  CONFIG_firstDayOfWeek: 1,

  // sect 为每日宜和忌的流派设置
  // 1 以节交接当天起算月
  // 2 以节交接时刻起算月
  CONFIG_sect: 1,

  // 干支起算设置 年
  // 0 国标 农历新年是以正月初一起算
  // 1 民间 新年以立春零点起算 
  // 2 八字 新年以立春节气交接的时刻起算
  CONFIG_ganzhiYear: 1,

  // 干支起算设置 月
  // 0 新的一月以节交接当天零点起算
  // 1 新的一月以节交接准确时刻起算
  CONFIG_ganzhiMonth: 0,

  // 干支起算设置 子时计算方法
  // 0 早子时 00:00-00:59
  // 1 晚子时 23:00-23:59 晚子时日柱算明天
  // 2 晚子时 23:00-23:59 晚子时日柱算当天
  CONFIG_zishi: 0,

  // 日历选择时对应的全局起始和终止阳历日期 阴历应据此进行计算
  TOTAL_START_DATE: _TOTAL_START_DATE,
  TOTAL_END_DATE: _TOTAL_END_DATE,
  TOTAL_START_YEAR: _TOTAL_START_YEAR,
  TOTAL_END_YEAR: _TOTAL_END_YEAR,

  LUNAR_MONTH: _LUNAR_MONTH,
  LUNAR_DAY: _LUNAR_DAY,

  // 用于更新假期 服务接口
  HOLIDAY_API: _holiday_api,
  ASTROBLE_API: _astroble_api,
  ZIWEI_ASTROBLE_API: _ziwei_astroble_api,
  BAZI_ASTROBLE_API: _bazi_astroble_api,
  GEOCODER_API: _geocoder_api,
  TIANDITU_TK: _tianditu_tk,
}