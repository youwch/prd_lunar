import { Origin, Horoscope } from 'circular-natal-horoscope-js';

// 获取星盘信息 
// dayInfo 是年、月 0-11、日 1-31、时 0-23、分 0-59 组成的日期时间 
// location 是经度和纬度
function _getHoroscopeInfo(datetime, location) {
  let origin = new Origin({
    year: datetime.year,
    month: datetime.month,
    date: datetime.day,
    hour: datetime.hour,
    minute: datetime.minute,
    latitude: location.lat,
    longitude: location.lon,
  })

  console.log("origin ", origin)
  return 1
}

module.exports = {
  GetHoroscopeInfo: _getHoroscopeInfo,
}