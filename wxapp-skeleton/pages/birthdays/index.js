const { getStore } = require("../../utils/mock");

function daysUntilBirthday(mmdd) {
  if (!mmdd) return null;
  const parts = mmdd.split("-");
  if (parts.length !== 2) return null;

  const month = Number(parts[0]);
  const day = Number(parts[1]);
  if (!month || !day) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let target = new Date(today.getFullYear(), month - 1, day);
  if (target < today) target = new Date(today.getFullYear() + 1, month - 1, day);

  return Math.ceil((target - today) / 86400000);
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
      .filter((c) => c.birthday)
      .map((c) => ({
        id: c.id,
        name: c.name,
        level: c.level,
        levelClass: levelClass(c.level),
        countdownDays: daysUntilBirthday(c.birthday)
      }))
      .filter((row) => row.countdownDays !== null)
      .sort((a, b) => b.countdownDays - a.countdownDays);

    this.setData({ rows });
  },

  openContact(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/contact/index?id=${id}` });
  }
});
