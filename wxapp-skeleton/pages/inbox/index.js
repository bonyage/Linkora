const { getStore } = require("../../utils/mock");

Page({
  data: {
    sessions: [],
    activeTab: "inbox"
  },

  onShow() {
    const store = getStore();
    this.setData({
      sessions: store.inbox
    });
  },

  openArchive(e) {
    const sessionId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/archive/index?sessionId=${sessionId}`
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
