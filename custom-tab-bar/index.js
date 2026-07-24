Component({
  data: {
    selected: 0,
    color: "#000000",
    selectedColor: "#FE264D",
    list: [
      {
        pagePath: "/pages/index/index",
        iconPath: "https://meigo.gisify.com/f/img/icon-index-unselected.png",
        selectedIconPath: "https://meigo.gisify.com/f/img/icon-index-selected.png",
        text: "日历"
      },
      {
        pagePath: "/pages/index/tools",
        iconPath: "https://meigo.gisify.com/f/img/icon-bills-unselected.png",
        selectedIconPath: "https://meigo.gisify.com/f/img/icon-bills-selected.png",
        text: "工具"
      },
      {
        pagePath: "/pages/me/index",
        iconPath: "https://meigo.gisify.com/f/img/icon-me-unselected.png",
        selectedIconPath: "https://meigo.gisify.com/f/img/icon-me-selected.png",
        text: "我"
      }
    ]
  },
  attached() {
  },
  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset
      const url = data.path
      wx.switchTab({url})
      this.setData({
        selected: data.index
      })
    }
  }
})