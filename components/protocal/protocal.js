// components/protocal/protocal.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    protocolName: {
      type: String,
      value: "《隐私保护指引》"
    },
    show: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    show: {
      type: Boolean,
      value: true
    },
    agree: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    toProtocol() {
      wx.openPrivacyContract()
    },

    refuse() {
      this.setData({
        show: false
      })
      this.triggerEvent('send', false)
    },

    handleAgreePrivacyAuthorization() {
      this.setData({
        show: false
      })
      this.triggerEvent('send', true)
    },
  }
})