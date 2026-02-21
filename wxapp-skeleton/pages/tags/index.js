const { getStore } = require("../../utils/mock");

Page({
  data: {
    categories: []
  },

  onShow() {
    const store = getStore();
    this.setData({
      categories: store.tagCategories
    });
  },

  addCategory() {
    wx.showToast({
      title: "演示：新增分类弹窗",
      icon: "none"
    });
  },

  addOption(e) {
    const name = e.currentTarget.dataset.name || "当前分类";
    wx.showToast({
      title: `演示：给${name}新增枚举值`,
      icon: "none"
    });
  }
});
