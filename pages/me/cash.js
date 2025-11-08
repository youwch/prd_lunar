// pages/me/cash.js
import { IsInt } from '../../utils/util';
import { HttpHandler2 } from '../../utils/request';
import { API } from '../../config/api'

const apiCash = API.CASH_MY_SOCRE

Page({

  /**
   * 页面的初始数据
   */
  data: {
    scoreAvailable: 1,
    scoreToCash: undefined,
    canCash: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 获取积分
    this.handleQueryScoreSum()
  },

  // 输入积分值
  handleInputScore(e) {
    let _scoreToCash = e.detail
    let _canCash = undefined
    
    if(0 < _scoreToCash
      && _scoreToCash <= this.data.scoreAvailable
      && IsInt(_scoreToCash)
      ) {
      _canCash = true
    } else {
      _canCash = false
    }

    this.setData({
      scoreToCash: e.detail,
      canCash: _canCash,
    })
  },

  // 全部提取积分设置
  handleSetAllScore() {
    this.setData({
      scoreToCash: this.data.scoreAvailable,
      canCash: true,
    })
  },

  // 提取积分
  handleCash() {
    // 校验 大于零 小于可用积分 为整数
    let _scoreToCash = this.data.scoreToCash
    if(0 >= _scoreToCash 
      || _scoreToCash > _scoreToCash
      || !IsInt(_scoreToCash)
    ) {
      wx.showToast({
        title: '数值错误',
        icon: "error",
        duration: 1500,
      })
    } else {
      let value = parseInt(_scoreToCash)
      let data = {
        score: value,
      }
      HttpHandler2('post', apiCash, null, null, data)
      .then(res => {
        console.log(res)
        // 跳转成功界面
      })
      .catch(e => {
        wx.showToast({
          title: e.message,
          icon: "error",
          duration: 1500,
        })
      })
    }
  },

  // 获取积分统计
  handleQueryScoreSum() {
    HttpHandler2("get", API.GET_MY_SOCRE_SUM, null, null, null)
    .then(res => {
      this.setData({
        scoreAvailable: res.available || 0,
      })
    })
    .catch(e => {
      wx.showToast({
        title: e.message,
        icon: "error",
        duration: 1500,
      })
    })
  },
})