const CryptoJS = require("crypto-js")

const RanStr = (len) => {
  let charts = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
  let cl = charts.length
  let l = len || 16
  let s = ""

  for (let i = 0; i < l; i++) {
    s += charts.charAt(Math.floor(Math.random() * cl))
  }

  return s
}

const Sign = (key, secret, timestamp, random) => {
  let ss = `key:${key}+random:${random}+timestamp:${timestamp}+key:${key}`

  ss = ss.toUpperCase()

  let encrypted = CryptoJS.HmacSHA256(ss, secret)
  let s = CryptoJS.enc.Base64.stringify(encrypted)
  return s
}

module.exports = {
  Sign,
  RanStr,
}