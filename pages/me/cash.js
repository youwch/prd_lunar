// pages/me/cash.js
import { IsInt } from '../../utils/util';
import { HttpHandler2 } from '../../utils/request';
import { API } from '../../config/api'

const app = getApp()
const key = app.globalData.GISIFY_KEY
const apiCash = API.CASH_MY_SOCRE

Page({

  /**
   * 页面的初始数据
   */
  data: {
    scoreAvailable: 1,
    scoreToCash: undefined,
    canCash: false,
    getPackageInfoTimes: 0,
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
    
    if(IsInt(_scoreToCash)
      && 10 <= _scoreToCash
      && _scoreToCash <= this.data.scoreAvailable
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
    } else if(_scoreToCash < 10) {
      wx.showToast({
        title: '最少提取10积分',
        icon: "error",
        duration: 1500,
      })
    } else {
      let value = parseInt(_scoreToCash)
      let data = {
        score: value,
        key: key,
      }

      wx.showLoading({
        title: "正在提取积分",
      })

      // 获取 package_info
      HttpHandler2('post', apiCash, null, null, data)
      .then(res => {
        // appid: "wx68af7d8a7490fa2f"
        // bill_id: "1330006484505542511200041921146513"
        // created_at: "2025-11-20T14:50:44.736828+08:00"
        // id: "z5ldbxkj7ht6v8bn9hrcfr97"
        // mch_id: "1675946630"
        // openid: "ottSA7VAFjrZaAE_4cCUSOnRG8ok"
        // package_info: "ABBQO+oYAAABAAAAAAACCfOQmObzpy31RboeaRAAAADnGpepZahT9IkJjn90+1qgbtdafjKjvI3bZzNn7O1Slxg6s/6MmBN4Wk4VeVzmvY3E7b04XyGgeEfxUSvt5aaaYUh0wyGNr9OKRoyy/KcT77w/EIg="
        // status: "WAIT_USER_CONFIRM"
        // transfer_amount: 10
        // transfer_remark: "积分提取"
        // transfer_scene_id: "1000"
        // transfer_scene_report_infos: (2) [{…}, {…}]
        // updated_at: "2025-11-20T14:50:45.656166+08:00"
        // user_id: "wpkjqqaq002h80zk4ikzqw2i"
        // user_recv_perception: "现金奖励"

        if(res) {
          // 发起收款
          wx.requestMerchantTransfer({
            mchId: res.mch_id,
            appId: res.appid,
            package: res.package_info,
            openId: res.openid,
            success(res) {
              // res => errMsg: "requestMerchantTransfer:ok" errno:0 result:""success
              wx.hideLoading()

              let url = `/pages/me/cashResult?amount=${res.transfer_amount}&bill_id=${res.bill_id}&time=${res.updated_at}`
              wx.redirectTo({
                url: url,
              })
            },
            fail(e) {
              // e => errMsg:"requestMerchantTransfer:fail:internao err" errno:4 result:"cancel"
              // console.log(e)
              wx.hideLoading()

              // 取消付款
              // 取消失败则由服务端订单过期自行处理
              wx.showLoading({
                title: "正在取消",
              })
              let url = `${apiCash}/${res.id}`
              HttpHandler2('delete', url, null, null, null)
              .then(res => {
                wx.hideLoading()
              })
            }
          })
        } else {
          wx.showToast({
            title: "创建订单失败",
            icon: "error",
            duration: 1500,
          })
        }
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