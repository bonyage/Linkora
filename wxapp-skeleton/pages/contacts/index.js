const { getStore } = require("../../utils/mock");

function levelClass(level) {
  if (level === "A") return "level-a";
  if (level === "B") return "level-b";
  return "level-c";
}

function enrichContact(contact) {
  return {
    ...contact,
    levelClass: levelClass(contact.level)
  };
}

Page({
  data: {
    q: "",
    contactsAll: [],
    contacts: [],
    activeTab: "contacts"
  },

  onShow() {
    const store = getStore();
    const all = store.contacts.map(enrichContact);
    this.setData({
      contactsAll: all,
      contacts: all
    });
  },

  onSearch(e) {
    const q = (e.detail.value || "").trim();
    const low = q.toLowerCase();
    const contacts = this.data.contactsAll.filter((c) => {
      const text = `${c.name}|${c.note}|${(c.tags || []).join("|")}`.toLowerCase();
      return !low || text.indexOf(low) >= 0;
    });

    this.setData({ q, contacts });
  },

  openContact(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/contact/index?id=${id}` });
  },

  goTags() {
    wx.navigateTo({ url: "/pages/tags/index" });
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
