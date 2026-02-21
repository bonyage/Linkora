const { getStore } = require("../../utils/mock");

Page({
  data: {
    activeTab: "settings",
    syncEnabled: false
  },

  onShow() {
    const store = getStore();
    this.setData({
      syncEnabled: Boolean(store.wechatTagSyncEnabled)
    });
  },

  goBind() {
    wx.navigateTo({ url: "/pages/bind/index" });
  },

  goTags() {
    wx.navigateTo({ url: "/pages/tags/index" });
  },

  goPrivacy() {
    wx.navigateTo({ url: "/pages/privacy/index" });
  },

  onToggleSync(e) {
    const enabled = Boolean(e.detail.value);
    const store = getStore();
    store.wechatTagSyncEnabled = enabled;
    this.setData({ syncEnabled: enabled });

    wx.showToast({
      title: enabled ? "已开启（实验）" : "已关闭",
      icon: "none"
    });
  },

  goTab(e) {
    const tab = e.currentTarget.dataset.tab;
    const map = {
      home: "/pages/home/index",
      inbox: "/pages/inbox/index",
      contacts: "/pages/contacts/index",
      settings: "/pages/settings/index"
    };

    const to = map[tab];
    if (!to || tab === this.data.activeTab) return;
    wx.redirectTo({ url: to });
  }
});
