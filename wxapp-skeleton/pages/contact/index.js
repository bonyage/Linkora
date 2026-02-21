const { findContact } = require("../../utils/mock");

function levelClass(level) {
  if (level === "A") return "level-a";
  if (level === "B") return "level-b";
  return "level-c";
}

Page({
  data: {
    id: "",
    contact: null,
    levelClass: "level-c"
  },

  onLoad(options) {
    this.setData({
      id: options.id || "c1"
    });
  },

  onShow() {
    const contact = findContact(this.data.id) || findContact("c1");
    this.setData({
      contact,
      levelClass: levelClass(contact.level)
    });
  },

  goChat() {
    if (!this.data.contact) return;
    wx.setClipboardData({
      data: this.data.contact.searchKey || this.data.contact.name,
      success: () => {
        wx.showToast({
          title: "已复制搜索关键词",
          icon: "none"
        });
      }
    });
  },

  goReminders() {
    const id = this.data.contact ? this.data.contact.id : "";
    wx.navigateTo({ url: `/pages/reminders/index?cid=${id}` });
  },

  markGift() {
    wx.showToast({
      title: "演示：将在二期接入礼物台账编辑",
      icon: "none"
    });
  },

  editBirthday() {
    wx.showToast({
      title: "演示：生日编辑弹窗",
      icon: "none"
    });
  }
});
