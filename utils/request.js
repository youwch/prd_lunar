import {
  RanStr,
  Sign
} from './sign'
import { SERVER, SERVER2 } from '../config/api'

const app = getApp()
const key = app.globalData.GISIFY_KEY
const secret = app.globalData.GISIFY_SECRET

const HttpHandler = (method, url, params, headers, data) => {
  let ts = (new Date()).getTime()
  let rd = RanStr(16)
  let sign = Sign(key, secret, ts, rd)
  let token = wx.getStorageSync('TOKEN')

  let _headers = {
    "X-Gisify-Sign": sign,
    "X-Gisify-Key": key,
    "X-Gisify-Timestamp": ts,
    "X-Gisify-Random": rd,
  }

  if(token) {
    _headers['Authorization'] = `Bearer ${token}`
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${SERVER}${url}`,
      data: data,
      header: Object.assign({}, _headers, headers),
      method: method.toUpperCase(),
      success(res) {
        console.log("请求响应 _httpHandler", res)
        console.log(res)
        if(res.data) {
          if(res.data.code === 2000) {
            resolve(res.data.data)
          } else {
            reject(new Error(res.data.message))
          }
        } else {
          reject(new Error("暂无数据"))
        }
      },
      fail(err) {
        console.log("请求失败 _httpHandler", err)
        reject(err)
      },
    })
  })
}

const HttpHandler2 = (method, url, params, headers, data) => {
  let ts = (new Date()).getTime()
  let rd = RanStr(16)
  let sign = Sign(key, secret, ts, rd)
  let token = wx.getStorageSync('TOKEN')

  let _headers = {
    "X-Gisify-Sign": sign,
    "X-Gisify-Key": key,
    "X-Gisify-Timestamp": ts,
    "X-Gisify-Random": rd,
  }

  if(token) {
    _headers['Authorization'] = `Bearer ${token}`
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${SERVER2}${url}`,
      data: data,
      header: Object.assign({}, _headers, headers),
      method: method.toUpperCase(),
      success(res) {
        console.log("请求响应 _httpHandler2", res)
        if(res.data) {
          if(res.data.code === 2000) {
            resolve(res.data.data)
          } else {
            reject(new Error(res.data.message))
          }
        } else {
          reject(new Error("暂无数据"))
        }
      },
      fail(err) {
        console.log("请求失败 _httpHandler2", err)
        reject(err)
      },
    })
  })
}

module.exports = {
  HttpHandler,
  HttpHandler2,
}