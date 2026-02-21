const store = {
  bind: {
    bound: true,
    code: "RM-7K2P"
  },
  wechatTagSyncEnabled: false,
  tagCategories: [
    {
      id: "scene",
      name: "认识场合",
      multi: true,
      options: ["峰会活动", "工作合作", "校友同学", "朋友介绍", "社群线上", "同城邻里", "其他"]
    },
    {
      id: "relationship",
      name: "关系",
      multi: true,
      options: ["家人", "亲友", "同事", "同学", "客户", "合伙人", "供应商", "投资人", "社群", "其他"]
    },
    {
      id: "engage",
      name: "互动状态",
      multi: false,
      options: ["同频", "点赞", "过客", "不打扰"]
    },
    {
      id: "level",
      name: "重要级别",
      multi: false,
      options: ["A", "B", "C"]
    },
    {
      id: "hobby",
      name: "兴趣爱好",
      multi: true,
      options: ["运动", "阅读", "旅行", "音乐", "电影", "美食", "科技", "投资", "创业", "摄影", "其他"]
    }
  ],
  inbox: [
    {
      id: "s1",
      n: 7,
      from: "企微助手 · xx",
      time: "今天 09:12",
      preview: "预算 50 万… 2/20 前发报价"
    },
    {
      id: "s2",
      n: 3,
      from: "企微助手 · xx",
      time: "昨天 20:41",
      preview: "3/5 上海峰会… 介绍资源"
    }
  ],
  contacts: [
    {
      id: "c1",
      name: "张三",
      note: "峰会认识｜BD",
      searchKey: "张三",
      birthday: "03-12",
      level: "A",
      lastContactAtLabel: "2 天前",
      tags: ["关系:同事", "认识场合:峰会活动", "互动状态:同频", "兴趣爱好:投资"],
      timeline: [
        {
          id: "t1",
          at: "今天 09:12",
          method: "微信聊天",
          text: "预算约 50 万；我承诺 2/20 前发报价。"
        },
        {
          id: "t2",
          at: "昨天 21:30",
          method: "语音速记",
          text: "更偏好周末沟通；需要本周五回礼。"
        }
      ]
    },
    {
      id: "c2",
      name: "王总",
      note: "客户｜偏好周末沟通",
      searchKey: "王总",
      birthday: "",
      level: "B",
      lastContactAtLabel: "12 天前",
      tags: ["关系:客户", "互动状态:点赞", "兴趣爱好:旅行"],
      timeline: [
        {
          id: "t3",
          at: "2/17",
          method: "礼物",
          text: "收到：茶叶（备注：年后拜访）"
        }
      ]
    },
    {
      id: "c3",
      name: "小李",
      note: "朋友介绍｜上海",
      searchKey: "小李",
      birthday: "02-28",
      level: "C",
      lastContactAtLabel: "48 天前",
      tags: ["关系:亲友", "认识场合:朋友介绍", "互动状态:过客"],
      timeline: []
    }
  ],
  reminders: [
    {
      id: "r1",
      type: "followup",
      whoId: "c1",
      who: "张三",
      due: "今天 18:00",
      title: "发报价单"
    },
    {
      id: "r2",
      type: "gift_return",
      whoId: "c2",
      who: "王总",
      due: "本周五",
      title: "回礼：红酒"
    },
    {
      id: "r3",
      type: "birthday",
      whoId: "c3",
      who: "小李",
      due: "2/28",
      title: "生日提醒"
    }
  ]
};

const archiveTemplates = {
  s1: {
    sessionId: "s1",
    contactId: "c1",
    occurredAt: "2026-02-20T09:12",
    method: "wechat_chat",
    location: "",
    summary: "对方预算约 50 万，想在 3/5 上海峰会前敲定合作；我承诺 2/20 前发报价。",
    events: [
      {
        at: "2026-03-05",
        location: "上海",
        title: "xx 峰会"
      }
    ],
    commitments: [
      {
        owner: "me",
        dueAt: "2026-02-20",
        item: "发报价单"
      },
      {
        owner: "them",
        dueAt: "2026-03-01",
        item: "给反馈"
      }
    ],
    tagsSuggested: [
      { cat: "关系", val: "同事" },
      { cat: "认识场合", val: "峰会活动" },
      { cat: "互动状态", val: "同频" },
      { cat: "重要级别", val: "A" },
      { cat: "兴趣爱好", val: "投资" }
    ],
    selectedTagKeys: ["关系:同事", "认识场合:峰会活动", "互动状态:同频", "重要级别:A"]
  },
  s2: {
    sessionId: "s2",
    contactId: "c2",
    occurredAt: "2026-02-19T20:41",
    method: "wechat_chat",
    location: "线上",
    summary: "沟通峰会安排与资源对接，约定后续补充资料。",
    events: [
      {
        at: "2026-03-05",
        location: "上海",
        title: "峰会对接"
      }
    ],
    commitments: [
      {
        owner: "me",
        dueAt: "2026-02-21",
        item: "整理峰会资料包"
      }
    ],
    tagsSuggested: [
      { cat: "关系", val: "客户" },
      { cat: "认识场合", val: "峰会活动" },
      { cat: "互动状态", val: "点赞" }
    ],
    selectedTagKeys: ["关系:客户", "互动状态:点赞"]
  }
};

function deepClone(data) {
  return JSON.parse(JSON.stringify(data));
}

function rid(prefix) {
  return `${prefix}_${Math.random().toString(16).slice(2, 10)}`;
}

function getStore() {
  return store;
}

function findContact(contactId) {
  return store.contacts.find((c) => c.id === contactId) || null;
}

function findSession(sessionId) {
  return store.inbox.find((s) => s.id === sessionId) || null;
}

function getArchiveDraft(sessionId) {
  const tpl = archiveTemplates[sessionId] || archiveTemplates.s1;
  return deepClone(tpl);
}

function methodLabel(id) {
  if (id === "wechat_chat") return "微信聊天";
  if (id === "meet") return "当面";
  if (id === "call") return "电话";
  return "其他";
}

function mergeContactTags(contact, selectedTagKeys) {
  const existing = new Set(contact.tags || []);
  (selectedTagKeys || []).forEach((key) => {
    const splitIndex = key.indexOf(":");
    if (splitIndex <= 0) return;
    const cat = key.slice(0, splitIndex);
    const val = key.slice(splitIndex + 1);
    if (!cat || !val) return;

    const schema = store.tagCategories.find((x) => x.name === cat);
    if (schema && !schema.multi) {
      Array.from(existing).forEach((tag) => {
        if (tag.startsWith(`${cat}:`)) existing.delete(tag);
      });
    }

    existing.add(key);
  });
  contact.tags = Array.from(existing);
}

function addReminderFromCommitment(contact, commitment) {
  if (!commitment || !commitment.dueAt || !commitment.item) return;
  const owner = commitment.owner === "them" ? "对方" : commitment.owner === "both" ? "双方" : "我";
  const title = owner === "我" ? commitment.item : `${owner}：${commitment.item}`;

  store.reminders.unshift({
    id: rid("rem"),
    type: "followup",
    whoId: contact.id,
    who: contact.name,
    due: commitment.dueAt,
    title
  });
}

function commitArchive(payload) {
  const sessionId = payload.sessionId;
  const contact = findContact(payload.contactId);
  if (!contact) return false;

  const dt = `${payload.occurredDate || ""} ${payload.occurredTime || ""}`.trim();
  contact.timeline = contact.timeline || [];
  contact.timeline.unshift({
    id: rid("timeline"),
    at: dt || "刚刚",
    method: methodLabel(payload.method),
    text: payload.summary || ""
  });
  contact.lastContactAtLabel = "刚刚";

  mergeContactTags(contact, payload.selectedTagKeys || []);

  (payload.commitments || []).forEach((cm) => addReminderFromCommitment(contact, cm));

  store.inbox = store.inbox.filter((s) => s.id !== sessionId);
  return true;
}

function upsertTagOption(categoryName, optionValue) {
  const cat = store.tagCategories.find((x) => x.name === categoryName);
  if (!cat) return false;
  if (!cat.options.includes(optionValue)) cat.options.push(optionValue);
  return true;
}

module.exports = {
  getStore,
  findContact,
  findSession,
  getArchiveDraft,
  commitArchive,
  upsertTagOption,
  deepClone
};
