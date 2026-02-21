const { getStore } = require("../../utils/mock");

function parseRecentDays(label) {
  const text = String(label || "");
  const m = text.match(/(\d+)\s*天前/);
  if (m) return Number(m[1]);
  if (text.indexOf("昨天") >= 0) return 1;
  if (text.indexOf("今天") >= 0 || text.indexOf("刚刚") >= 0) return 0;
  return 0;
}

function levelClass(level) {
  if (level === "A") return "level-a";
  if (level === "B") return "level-b";
  return "level-c";
}

Page({
  data: {
    rows: []
  },

  onShow() {
    const store = getStore();
    const rows = store.contacts
      .map((c) => ({
        id: c.id,
        name: c.name,
        level: c.level,
        levelClass: levelClass(c.level),
        days: parseRecentDays(c.lastContactAtLabel)
      }))
      .sort((a, b) => b.days - a.days);

    this.setData({ rows });
  },

  openContact(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/contact/index?id=${id}` });
  }
});
