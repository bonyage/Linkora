const { getStore } = require("../../utils/mock");

function todayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function todayMDSlash() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return `${m}/${d}`;
}

function isTodayDue(dueText) {
  const due = String(dueText || "").trim();
  if (!due) return false;
  if (due.indexOf("今天") >= 0) return true;

  const ymd = todayYMD();
  if (due === ymd || due.startsWith(`${ymd} `)) return true;

  const md = todayMDSlash();
  if (due === md || due.startsWith(`${md} `)) return true;
  return false;
}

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

function parseRecentDays(label) {
  const text = String(label || "");
  const m = text.match(/(\\d+)\\s*天前/);
  if (m) return Number(m[1]);
  if (text.indexOf("昨天") >= 0) return 1;
  if (text.indexOf("今天") >= 0 || text.indexOf("刚刚") >= 0) return 0;
  return 0;
}

function moduleRows(store) {
  const birthdayCount = store.contacts.filter((c) => daysUntilBirthday(c.birthday) !== null).length;
  const staleCount = store.contacts.filter((c) => parseRecentDays(c.lastContactAtLabel) > 0).length;
  return [
    {
      key: "pending",
      title: "待归档",
      desc: "企微逐条转发后待确认",
      count: store.inbox.length,
      route: "/pages/inbox/index"
    },
    {
      key: "birthday",
      title: "即将生日",
      desc: "按倒计时查看",
      count: birthdayCount,
      route: "/pages/birthdays/index"
    },
    {
      key: "stale",
      title: "久未联系",
      desc: "按最近联系天数倒序",
      count: staleCount,
      route: "/pages/stale/index"
    },
    {
      key: "followup",
      title: "待跟进",
      desc: "待办/提醒",
      count: store.reminders.filter((r) => r.type === "followup").length,
      route: "/pages/reminders/index"
    },
    {
      key: "gift",
      title: "待回礼",
      desc: "礼物往来提醒",
      count: store.reminders.filter((r) => r.type === "gift_return").length,
      route: "/pages/reminders/index"
    }
  ];
}

Page({
  data: {
    modules: [],
    todayReminders: [],
    activeTab: "home"
  },

  onShow() {
    const store = getStore();
    const todayReminders = store.reminders.filter((r) => isTodayDue(r.due));
    this.setData({
      modules: moduleRows(store),
      todayReminders
    });
  },

  goModule(e) {
    const route = e.currentTarget.dataset.route;
    if (!route) return;
    wx.navigateTo({ url: route });
  },

  openReminder(e) {
    const contactId = e.currentTarget.dataset.cid;
    if (!contactId) return;
    wx.navigateTo({ url: `/pages/contact/index?id=${contactId}` });
  },

  holdVoice() {
    wx.showToast({
      title: "演示：将打开语音速记",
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
