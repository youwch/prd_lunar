// components/yiji-picker/yiji-picker.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    yiOrji: {
      type: String,
      value: "宜"
    },
    content: {
      type: String,
      value: "嫁娶"
    },
  },

  /**
   * 组件的初始数据
   */
  data: {
    currentYijiType: true,   // 选择是宜还是忌
    tabIndex: 0,  // 左侧内容标签的序号
    contents: [
      {
        group: "人生成长大事",
        content: [
          {name: "嫁娶", desc: ""},
          {name: "订婚", desc: ""},
          {name: "纳采", desc: ""},
          {name: "问名", desc: ""},
          {name: "纳婿", desc: ""},
          {name: "归宁", desc: ""},
          {name: "冠笄", desc: ""},
          {name: "订盟", desc: ""},
          {name: "裁衣", desc: ""},
          {name: "挽面", desc: ""},
          {name: "开容", desc: ""},
          {name: "习艺", desc: ""},
          {name: "入学", desc: ""},
          {name: "赴任", desc: ""},
          {name: "归岫", desc: ""},
          {name: "进人口", desc: ""}
        ]
      },
      {
        group: "心愿祈福祭祀",
        content: [
          {name: "祈福", desc: ""},
          {name: "求财", desc: ""},
          {name: "求嗣", desc: ""},
          {name: "开光", desc: ""},
          {name: "祭祀", desc: ""},
          {name: "酬神", desc: ""},
          {name: "焚香", desc: ""},
          {name: "塑绘", desc: ""},
          {name: "齐醮", desc: ""},
          {name: "斋醮", desc: ""},
          {name: "沐浴", desc: ""},
          {name: "祀灶", desc: ""},
          {name: "出火", desc: ""},
          {name: "雕刻", desc: ""}
        ]
      },
      {
        group: "生活起居出行",
        content: [
          {name: "入宅", desc: ""},
          {name: "安香", desc: ""},
          {name: "安床", desc: ""},
          {name: "合帐", desc: ""},
          {name: "解除", desc: ""},
          {name: "扫舍", desc: ""},
          {name: "理发", desc: ""},
          {name: "探病", desc: ""},
          {name: "见贵", desc: ""},
          {name: "会友", desc: ""},
          {name: "会亲友", desc: ""},
          {name: "乘船", desc: ""},
          {name: "渡水", desc: ""},
          {name: "出行", desc: ""},
          {name: "移徙", desc: ""},
          {name: "分居", desc: ""},
          {name: "剃头", desc: ""},
          {name: "整手足甲", desc: ""},
          {name: "断蚁", desc: ""}
        ]
      },
      {
        group: "经商交易置产",
        content: [
          {name: "开市", desc: ""},
          {name: "挂匾", desc: ""},
          {name: "纳财", desc: ""},
          {name: "开仓", desc: ""},
          {name: "买车", desc: ""},
          {name: "置产", desc: ""},
          {name: "雇庸", desc: ""},
          {name: "出货财", desc: ""},
          {name: "订盟", desc: ""},
          {name: "立券交易", desc: ""},
          {name: "交易", desc: ""},
          {name: "立券", desc: ""},
          {name: "词讼", desc: ""}
        ]
      },
      {
        group: "生老求医病终",
        content: [
          {name: "求医疗病", desc: ""},
          {name: "求医", desc: ""},
          {name: "治病", desc: ""},
          {name: "针灸", desc: ""},
          {name: "安葬", desc: ""},
          {name: "立碑", desc: ""},
          {name: "成服", desc: ""},
          {name: "除服", desc: ""},
          {name: "开生坟", desc: ""},
          {name: "合寿木", desc: ""},
          {name: "入殓", desc: ""},
          {name: "移柩", desc: ""},
          {name: "普渡", desc: ""},
          {name: "修坟", desc: ""},
          {name: "行丧", desc: ""},
          {name: "启钻", desc: ""},
          {name: "破土", desc: ""}
        ]
      },
      {
        group: "建筑施工装修",
        content: [
          {name: "架马", desc: ""},
          {name: "谢土", desc: ""},
          {name: "起基动土", desc: ""},
          {name: "破屋坏垣", desc: ""},
          {name: "盖屋", desc: ""},
          {name: "造仓库", desc: ""},
          {name: "修造", desc: ""},
          {name: "起基", desc: ""},
          {name: "动土", desc: ""},
          {name: "上梁", desc: ""},
          {name: "竖柱", desc: ""},
          {name: "开井开池", desc: ""},
          {name: "作陂放水", desc: ""},
          {name: "拆卸", desc: ""},
          {name: "破屋", desc: ""},
          {name: "坏垣", desc: ""},
          {name: "补垣", desc: ""},
          {name: "伐木做梁", desc: ""},
          {name: "作灶", desc: ""},
          {name: "开柱眼", desc: ""},
          {name: "穿屏扇架", desc: ""},
          {name: "盖屋合脊", desc: ""},
          {name: "开厕", desc: ""},
          {name: "塞穴", desc: ""},
          {name: "平治道涂", desc: ""},
          {name: "造桥", desc: ""},
          {name: "作厕", desc: ""},
          {name: "筑堤", desc: ""},
          {name: "开池", desc: ""},
          {name: "伐木", desc: ""},
          {name: "开渠", desc: ""},
          {name: "掘井", desc: ""},
          {name: "放水", desc: ""},
          {name: "合脊", desc: ""},
          {name: "造畜稠", desc: ""},
          {name: "修门", desc: ""},
          {name: "定磉", desc: ""},
          {name: "作梁", desc: ""},
          {name: "修饰垣墙", desc: ""},
          {name: "安门", desc: ""}
        ]
      },
      {
        group: "农事生产建造",
        content: [
          {name: "安机", desc: ""},
          {name: "安机械", desc: ""},
          {name: "安碓磑", desc: ""},
          {name: "经络", desc: ""},
          {name: "造车器", desc: ""},
          {name: "造船", desc: ""},
          {name: "造庙", desc: ""},
          {name: "造屋", desc: ""},
          {name: "造仓", desc: ""},
          {name: "酝酿", desc: ""},
          {name: "作染", desc: ""},
          {name: "鼓铸", desc: ""},
          {name: "割蜜", desc: ""},
          {name: "栽种", desc: ""},
          {name: "取渔", desc: ""},
          {name: "结网", desc: ""},
          {name: "牧养", desc: ""},
          {name: "纳畜", desc: ""},
          {name: "捕捉", desc: ""},
          {name: "畋猎", desc: ""},
          {name: "教牛马", desc: ""}
        ]
      },
    ]
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // tab切换宜
    toggleYiType() {
      this.setData({
        currentYijiType: true,
        yiOrji: "宜"
      })
    },
    // tab切换忌
    toggleJiType() {
      this.setData({
        currentYijiType: false,
        yiOrji: "忌"
      })
    },

    // 关闭日期选择框 还原相关数据
    closeSelectDate() {
      this.setData({
        show: false,
        yiOrji: "宜",
        content: "嫁娶",
        currentYijiType: true,
        tabIndex: 0
      })
    },

    comfirmSelect() {
      let sendData = {
        type: this.data.yiOrji,
        content: this.data.content
      }
      this.triggerEvent('send', sendData)
      
      this.setData({
        show: false,
        yiOrji: "宜",
        content: "嫁娶",
        currentYijiType: true,
        tabIndex: 0
      })
    },

    // 设置宜忌的标签
    setTab(e) {
      let idx = e.currentTarget.dataset.idx
      this.setData({
        tabIndex: idx
      })
    },

    // 设置选中的事项
    setYiji(e) {
      let tag = e.currentTarget.dataset.tag
      this.setData({
        content: tag
      })
    },
  }
})