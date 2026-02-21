const {
  getStore,
  getArchiveDraft,
  findSession,
  commitArchive,
  upsertTagOption,
  deepClone
} = require("../../utils/mock");

const METHOD_OPTIONS = [
  { id: "wechat_chat", label: "微信聊天" },
  { id: "meet", label: "当面" },
  { id: "call", label: "电话" },
  { id: "other", label: "其他" }
];

const OWNER_OPTIONS = ["我", "对方", "双方"];

function parseDateTime(raw) {
  if (!raw || raw.indexOf("T") < 0) {
    return { date: "2026-02-20", time: "09:12" };
  }
  const split = raw.split("T");
  return {
    date: split[0],
    time: split[1]
  };
}

function ownerIndex(owner) {
  if (owner === "them") return 1;
  if (owner === "both") return 2;
  return 0;
}

function ownerKey(index) {
  if (index === 1) return "them";
  if (index === 2) return "both";
  return "me";
}

function buildTagRows(tagsSuggested, selectedTagKeys) {
  const selected = new Set(selectedTagKeys || []);
  return (tagsSuggested || []).map((tag) => {
    const key = `${tag.cat}:${tag.val}`;
    return {
      key,
      label: `${tag.cat}=${tag.val}`,
      selected: selected.has(key),
      suggested: true
    };
  });
}

Page({
  data: {
    sessionId: "",
    session: null,
    contacts: [],
    contactNames: [],
    contactIndex: 0,
    methodOptions: METHOD_OPTIONS,
    method: "wechat_chat",
    occurredDate: "",
    occurredTime: "",
    location: "",
    summary: "",
    events: [],
    commitments: [],
    ownerOptions: OWNER_OPTIONS,
    showTodoSheet: false,
    todoRows: [],
    tags: [],
    newTagCategoryNames: [],
    newTagCategoryIndex: 0,
    newTagValue: ""
  },

  onLoad(options) {
    const sessionId = options.sessionId || "s1";
    this.bootstrap(sessionId);
  },

  bootstrap(sessionId) {
    const store = getStore();
    const session = findSession(sessionId) || store.inbox[0];
    const draft = getArchiveDraft(sessionId);
    const dt = parseDateTime(draft.occurredAt);

    const contactNames = store.contacts.map((c) => c.name);
    const contactIndex = Math.max(
      store.contacts.findIndex((c) => c.id === draft.contactId),
      0
    );

    this.setData({
      sessionId,
      session,
      contacts: store.contacts,
      contactNames,
      contactIndex,
      method: draft.method,
      occurredDate: dt.date,
      occurredTime: dt.time,
      location: draft.location,
      summary: draft.summary,
      events: draft.events,
      commitments: draft.commitments,
      tags: buildTagRows(draft.tagsSuggested, draft.selectedTagKeys),
      newTagCategoryNames: store.tagCategories.map((cat) => cat.name)
    });
  },

  onContactChange(e) {
    this.setData({
      contactIndex: Number(e.detail.value || 0)
    });
  },

  onDateChange(e) {
    this.setData({ occurredDate: e.detail.value });
  },

  onTimeChange(e) {
    this.setData({ occurredTime: e.detail.value });
  },

  onLocationInput(e) {
    this.setData({ location: e.detail.value });
  },

  onSummaryInput(e) {
    this.setData({ summary: e.detail.value });
  },

  pickMethod(e) {
    this.setData({ method: e.currentTarget.dataset.id });
  },

  toggleTag(e) {
    const key = e.currentTarget.dataset.key;
    const tags = this.data.tags.map((tag) => {
      if (tag.key !== key) return tag;
      return { ...tag, selected: !tag.selected };
    });
    this.setData({ tags });
  },

  onTagCategoryChange(e) {
    this.setData({ newTagCategoryIndex: Number(e.detail.value || 0) });
  },

  onTagValueInput(e) {
    this.setData({ newTagValue: e.detail.value });
  },

  addCustomTag() {
    const cat = this.data.newTagCategoryNames[this.data.newTagCategoryIndex];
    const val = (this.data.newTagValue || "").trim();
    if (!cat) {
      wx.showToast({ title: "请选择分类", icon: "none" });
      return;
    }
    if (!val) {
      wx.showToast({ title: "请输入标签值", icon: "none" });
      return;
    }

    upsertTagOption(cat, val);

    const key = `${cat}:${val}`;
    const exists = this.data.tags.some((tag) => tag.key === key);
    const tags = exists
      ? this.data.tags.map((tag) => (tag.key === key ? { ...tag, selected: true } : tag))
      : this.data.tags.concat({
          key,
          label: `${cat}=${val}`,
          selected: true,
          suggested: false
        });

    this.setData({
      tags,
      newTagValue: ""
    });

    wx.showToast({ title: "已新增标签", icon: "none" });
  },

  openTodoSheet() {
    const rows = (this.data.commitments || []).length
      ? this.data.commitments.map((cm) => ({
          ownerIndex: ownerIndex(cm.owner),
          dueAt: cm.dueAt || "",
          item: cm.item || ""
        }))
      : [
          {
            ownerIndex: 0,
            dueAt: "",
            item: ""
          }
        ];

    this.setData({
      showTodoSheet: true,
      todoRows: rows
    });
  },

  closeTodoSheet() {
    this.setData({ showTodoSheet: false });
  },

  stopTap() {},

  addTodoRow() {
    const rows = this.data.todoRows.concat({ ownerIndex: 0, dueAt: "", item: "" });
    this.setData({ todoRows: rows });
  },

  removeTodoRow(e) {
    const idx = Number(e.currentTarget.dataset.idx || -1);
    if (idx < 0) return;
    const rows = deepClone(this.data.todoRows);
    rows.splice(idx, 1);
    this.setData({
      todoRows: rows.length
        ? rows
        : [
            {
              ownerIndex: 0,
              dueAt: "",
              item: ""
            }
          ]
    });
  },

  onTodoItemInput(e) {
    const idx = Number(e.currentTarget.dataset.idx || -1);
    if (idx < 0) return;
    const rows = deepClone(this.data.todoRows);
    rows[idx].item = e.detail.value;
    this.setData({ todoRows: rows });
  },

  onTodoDateChange(e) {
    const idx = Number(e.currentTarget.dataset.idx || -1);
    if (idx < 0) return;
    const rows = deepClone(this.data.todoRows);
    rows[idx].dueAt = e.detail.value;
    this.setData({ todoRows: rows });
  },

  onTodoOwnerChange(e) {
    const idx = Number(e.currentTarget.dataset.idx || -1);
    if (idx < 0) return;
    const rows = deepClone(this.data.todoRows);
    rows[idx].ownerIndex = Number(e.detail.value || 0);
    this.setData({ todoRows: rows });
  },

  saveTodos() {
    const commitments = (this.data.todoRows || [])
      .map((row) => ({
        owner: ownerKey(row.ownerIndex),
        dueAt: row.dueAt || "",
        item: (row.item || "").trim()
      }))
      .filter((row) => row.item);

    this.setData({
      commitments,
      showTodoSheet: false
    });

    wx.showToast({ title: "已更新待办", icon: "none" });
  },

  voiceSupplement() {
    const summaryAddon = "补充：当面沟通后，对方更在意交付节奏；希望本周内看到里程碑计划。";
    const nextSummary = this.data.summary ? `${this.data.summary}\n\n${summaryAddon}` : summaryAddon;

    const events = deepClone(this.data.events);
    const hasMeetEvent = events.some((ev) => ev.title.indexOf("当面") >= 0);
    if (!hasMeetEvent) {
      events.unshift({
        at: "2026-02-20",
        location: "国贸",
        title: "当面沟通"
      });
    }

    const commitments = deepClone(this.data.commitments);
    const hasMilestone = commitments.some((cm) => cm.item.indexOf("里程碑") >= 0);
    if (!hasMilestone) {
      commitments.push({
        owner: "me",
        dueAt: "2026-02-23",
        item: "发送里程碑计划"
      });
    }

    const tags = deepClone(this.data.tags);
    if (!tags.some((tag) => tag.key === "认识场合:工作合作")) {
      tags.push({
        key: "认识场合:工作合作",
        label: "认识场合=工作合作",
        selected: false,
        suggested: true
      });
    }

    this.setData({
      summary: nextSummary,
      events,
      commitments,
      tags
    });

    wx.showToast({ title: "已补充摘要与识别结果", icon: "none" });
  },

  confirmArchive() {
    const selectedContact = this.data.contacts[this.data.contactIndex];
    if (!selectedContact) {
      wx.showToast({ title: "请选择联系人", icon: "none" });
      return;
    }

    const ok = commitArchive({
      sessionId: this.data.sessionId,
      contactId: selectedContact.id,
      occurredDate: this.data.occurredDate,
      occurredTime: this.data.occurredTime,
      method: this.data.method,
      location: this.data.location,
      summary: this.data.summary,
      commitments: this.data.commitments,
      selectedTagKeys: this.data.tags.filter((tag) => tag.selected).map((tag) => tag.key)
    });

    if (!ok) {
      wx.showToast({ title: "归档失败", icon: "none" });
      return;
    }

    wx.showToast({ title: "已归档", icon: "none" });
    setTimeout(() => {
      wx.redirectTo({ url: `/pages/contact/index?id=${selectedContact.id}` });
    }, 260);
  },

  backInbox() {
    wx.navigateBack({ delta: 1 });
  }
});
