const { getStore } = require("../../utils/mock");

Page({
  data: {
    cid: "",
    reminders: []
  },

  onLoad(options) {
    this.setData({ cid: options.cid || "" });
  },

  onShow() {
    const store = getStore();
    const cid = this.data.cid;
    const reminders = cid
      ? store.reminders.filter((r) => r.whoId === cid)
      : store.reminders;

    this.setData({ reminders });
  },

  openContact(e) {
    const cid = e.currentTarget.dataset.cid;
    wx.navigateTo({ url: `/pages/contact/index?id=${cid}` });
  }
});
