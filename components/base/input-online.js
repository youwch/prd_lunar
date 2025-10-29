// components/base/input-online.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    img: {
      type: String,
      value: "https://meigo.gisify.com/f/img/person.png"
    },
    theType: {
      type: String,
      value: "text"
    },
    showText: {
      type: String,
      value: "something"
    },
    ifPassword: {
      type: Boolean,
      value: false
    },
    noInput: {
      type: Boolean,
      value: false
    },
    value: {
      type: String,
      value: ""
    },
    tips: {
      type: String,
      value: ""
    }
  },

  /**
   * 组件的初始数据
   */
  data: {

  },

  /**
   * 组件的方法列表
   */
  methods: {
    send(e) {
      this.triggerEvent('send', e.detail.value)
    },
    clear() {
      this.setData({
        value: "",
        tips: ""
      })
    }
  }
})