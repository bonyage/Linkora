const { getStore } = require("../../utils/mock");

Page({
  data: {
    bound: false,
    code: ""
  },

  onShow() {
    const store = getStore();
    this.setData({
      bound: store.bind.bound,
      code: store.bind.code
    });
  },

  refresh() {
    wx.showToast({
      title: "演示：已刷新绑定状态",
      icon: "none"
    });
  }
});
