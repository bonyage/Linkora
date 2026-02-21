Page({
  exportData() {
    wx.showToast({
      title: "演示：开始导出",
      icon: "none"
    });
  },

  wipeData() {
    wx.showModal({
      title: "清空全部数据？",
      content: "将删除联系人、归档、提醒、礼物记录，且不可恢复。",
      confirmText: "确认清空",
      cancelText: "取消",
      success: (res) => {
        if (!res.confirm) return;
        wx.showToast({
          title: "演示：已清空",
          icon: "none"
        });
      }
    });
  }
});
