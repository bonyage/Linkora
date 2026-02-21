/* 人脉助手 UI 预览（Web）
   - 目标：尽量贴近最终产品文案与操作节奏
   - 说明：这是静态演示，不代表小程序工程结构 */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function htmlesc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function hashRoute() {
  const raw = location.hash.replace(/^#/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  return { path: path || "home", params };
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toDatetimeLocalValue(date) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function todayAt(h, m) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

function rid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2, 10)}`;
}

const TAG_PREFIX = "RM";

const state = {
  bound: true,
  bindCode: "RM-7K2P",

  // 实验功能：微信标签同步（电脑端）
  wechatTagSyncEnabled: false,

  tags: {
    categories: [
      {
        id: "scene",
        name: "认识场合",
        multi: true,
        options: ["峰会活动", "工作合作", "校友同学", "朋友介绍", "社群线上", "同城邻里", "其他"],
      },
      {
        id: "rel",
        name: "关系",
        multi: true,
        options: ["家人", "亲友", "同事", "同学", "客户", "合伙人", "供应商", "投资人", "社群", "其他"],
      },
      { id: "state", name: "互动状态", multi: false, options: ["同频", "点赞", "过客", "不打扰"] },
      { id: "lvl", name: "重要级别", multi: false, options: ["A", "B", "C"] },
      {
        id: "hobby",
        name: "兴趣爱好",
        multi: true,
        options: ["运动", "阅读", "旅行", "音乐", "电影", "美食", "科技", "投资", "创业", "摄影", "其他"],
      },
    ],
  },

  contacts: [
    {
      id: "c1",
      name: "张三",
      note: "峰会认识｜BD",
      lastContactAtLabel: "2 天前",
      level: "A",
      tags: ["关系:同事", "认识场合:峰会活动", "互动状态:同频", "兴趣爱好:投资"],
      searchKey: "张三",
      birthday: "03-12",
      timeline: [
        { id: "t1", at: "今天 09:12", method: "微信聊天", text: "预算约 50 万；我承诺 2/20 前发报价。", kind: "chat" },
        { id: "t2", at: "昨天 21:30", method: "语音速记", text: "更偏好周末沟通；需要本周五回礼。", kind: "voice" },
      ],
    },
    {
      id: "c2",
      name: "王总",
      note: "客户｜偏好周末沟通",
      lastContactAtLabel: "12 天前",
      level: "B",
      tags: ["关系:客户", "互动状态:点赞", "兴趣爱好:旅行"],
      searchKey: "王总",
      birthday: "",
      timeline: [{ id: "t3", at: "2/17", method: "礼物", text: "收到：茶叶（备注：年后拜访）", kind: "gift" }],
    },
    {
      id: "c3",
      name: "小李",
      note: "朋友介绍｜上海",
      lastContactAtLabel: "48 天前",
      level: "C",
      tags: ["关系:亲友", "认识场合:朋友介绍", "互动状态:过客"],
      searchKey: "小李",
      birthday: "02-28",
      timeline: [],
    },
  ],

  inbox: [
    { id: "s1", n: 7, from: "企微助手 · xx", time: "今天 09:12", status: "ready", preview: "预算 50 万… 2/20 前发报价" },
    { id: "s2", n: 3, from: "企微助手 · xx", time: "昨天 20:41", status: "parsing", preview: "3/5 上海峰会… 介绍资源" },
  ],

  reminders: [
    { id: "r1", type: "followup", whoId: "c1", who: "张三", due: "今天 18:00", title: "发报价单" },
    { id: "r2", type: "gift_return", whoId: "c2", who: "王总", due: "本周五", title: "回礼：红酒" },
    { id: "r3", type: "birthday", whoId: "c3", who: "小李", due: "2/28", title: "生日提醒" },
  ],

  ui: {
    archiveDraft: {}, // sessionId -> draft
    pickerTarget: null, // { kind: "archive"|"reminder"|"voice"|"birthday", sessionId?, reminderId?, contactId? }
    voiceHolding: false,
    voiceDraft: null,
  },
};

function getContact(contactId) {
  return state.contacts.find((c) => c.id === contactId) || null;
}

function ensureArchiveDraft(sessionId) {
  if (state.ui.archiveDraft[sessionId]) return state.ui.archiveDraft[sessionId];
  const session = state.inbox.find((s) => s.id === sessionId) || state.inbox[0];
  const draft = {
    sessionId,
    contactId: state.contacts[0]?.id || null,
    occurredAt: toDatetimeLocalValue(todayAt(9, 12)),
    method: "wechat_chat",
    location: "",
    summary:
      sessionId === "s1"
        ? "对方预算约 50 万，想在 3/5 上海峰会前敲定合作；我承诺 2/20 前发报价。"
        : "沟通峰会安排与资源对接，约定后续补充资料。",
    events: [{ title: "上海 · xx 峰会", at: "2026-03-05", location: "上海" }],
    commitments: [
      { dueAt: "2026-02-20", owner: "me", item: "发报价单" },
      { dueAt: "2026-03-01", owner: "them", item: "给反馈" },
    ],
    // tagsSelected: Map categoryName -> Set(values)
    tagsSelected: {
      关系: new Set(["同事"]),
      认识场合: new Set(["峰会活动"]),
      互动状态: new Set(["同频"]),
      重要级别: new Set(["A"]),
    },
    tagsSuggested: [
      { cat: "关系", val: "同事" },
      { cat: "认识场合", val: "峰会活动" },
      { cat: "互动状态", val: "同频" },
      { cat: "重要级别", val: "A" },
      { cat: "兴趣爱好", val: "投资" },
    ],
  };
  state.ui.archiveDraft[sessionId] = draft;
  return draft;
}

function setHeader(route) {
  $("#pageTitle").textContent = route.title;
  $("#pageSub").textContent = route.sub;
  const backBtn = $('[data-action="back"]');
  backBtn.style.visibility = route.root ? "hidden" : "visible";
}

function setTabActive(tabKey) {
  const tabbar = $("#tabbar");
  if (!tabKey) {
    tabbar.style.display = "none";
    return;
  }
  tabbar.style.display = "grid";
  $$(".tab").forEach((a) => {
    const isActive = a.dataset.tab === tabKey;
    a.setAttribute("aria-current", isActive ? "page" : "false");
  });
  const index = ["home", "inbox", "contacts", "settings"].indexOf(tabKey);
  tabbar.style.setProperty("--tab-i", String(Math.max(index, 0)));
}

function nav(to) {
  location.hash = to.startsWith("#") ? to : `#${to}`;
}

function badge(text) {
  return `<span class="badge">${htmlesc(text)}</span>`;
}

function stamp({ cat, val, mode = "off", rot = -1.4 }) {
  const cls = mode === "on" ? "stamp stamp--on" : mode === "sugg" ? "stamp stamp--sugg" : "stamp";
  return `<span class="${cls}" style="--r:${rot}deg" data-action="toggleTag" data-cat="${htmlesc(cat)}" data-val="${htmlesc(val)}">${htmlesc(cat)}=${htmlesc(val)}</span>`;
}

function moduleCard({ title, count, meta, color, to, d }) {
  return `
    <div class="card" style="--d:${d}ms" role="button" tabindex="0" data-action="goto" data-to="${htmlesc(to)}">
      <span class="tabstrip" style="background:${htmlesc(color)}"></span>
      <div class="card__row">
        <div class="card__title">${htmlesc(title)}</div>
        <div class="count">${htmlesc(count)}</div>
      </div>
      <div class="card__meta" style="margin-top:6px">${htmlesc(meta)}</div>
    </div>
  `;
}

function toggleHtml(checked, action, label) {
  return `
    <button class="toggle" role="switch" aria-checked="${checked ? "true" : "false"}" data-action="${htmlesc(action)}" aria-label="${htmlesc(label)}">
      <span class="toggle__knob" aria-hidden="true"></span>
    </button>
  `;
}

const ROUTES = {
  bind: { title: "绑定收件箱", sub: "把聊天转发给 xx", tab: null, root: false, render: renderBind },
  home: { title: "首页", sub: "今日板", tab: "home", root: true, render: renderHome },
  inbox: { title: "收件箱", sub: "待归档会话", tab: "inbox", root: true, render: renderInbox },
  archive: { title: "确认归档", sub: "结构化入库", tab: null, root: false, render: renderArchive },
  contacts: { title: "联系人", sub: "档案夹", tab: "contacts", root: true, render: renderContacts },
  contact: { title: "联系人详情", sub: "档案与时间轴", tab: null, root: false, render: renderContact },
  "contact-edit": { title: "编辑联系人", sub: "基础信息与标签", tab: null, root: false, render: renderContactEdit },
  tags: { title: "标签设置", sub: "分类与枚举值", tab: null, root: false, render: renderTags },
  "tag-edit": { title: "编辑分类", sub: "枚举值", tab: null, root: false, render: renderTagEdit },
  reminders: { title: "提醒", sub: "跟进 / 回礼 / 生日", tab: null, root: false, render: renderReminders },
  "reminder-edit": { title: "编辑提醒", sub: "时间与关联人", tab: null, root: false, render: renderReminderEdit },
  "gift-edit": { title: "礼物往来", sub: "记录与回礼", tab: null, root: false, render: renderGiftEdit },
  settings: { title: "设置", sub: "隐私与功能", tab: "settings", root: true, render: renderSettings },
  privacy: { title: "隐私与数据", sub: "导出 / 删除", tab: null, root: false, render: renderPrivacy },
};

function render() {
  const { path, params } = hashRoute();
  const route = ROUTES[path] || ROUTES.home;
  setHeader(route);
  setTabActive(route.tab);
  $("#content").innerHTML = route.render(params);
  $("#content").focus({ preventScroll: true });
}

function renderBind() {
  const boundBadge = state.bound ? `<span class="stamp stamp--on" style="--r:-1.6deg">已绑定</span>` : `<span class="stamp stamp--sugg" style="--r:1.2deg">未绑定</span>`;
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <div class="tabstrip" style="background: var(--sky)"></div>
        <div class="card__row">
          <div>
            <div class="card__title">绑定码</div>
            <div class="card__meta">在企业微信好友“xx”对话框里发送</div>
          </div>
          ${boundBadge}
        </div>
        <div style="display:flex;gap:10px;align-items:center;margin-top:12px">
          <div class="count" style="letter-spacing:.08em">${htmlesc(state.bindCode)}</div>
          <button class="btn" data-action="copy" data-copy="${htmlesc(state.bindCode)}">复制</button>
        </div>
        <div class="hintline"><b>使用方式：</b>多选聊天消息 → 转发 → 选择“xx” → 逐条转发 → 回到收件箱确认归档。</div>
      </div>

      <div class="card" style="--d:90ms">
        <div class="tabstrip" style="background: var(--brass)"></div>
        <div class="card__title">三步完成</div>
        <div class="list" style="margin-top:10px">
          <div class="row">
            <div class="row__main">
              <div class="row__title">1) 添加“xx”</div>
              <div class="row__sub">扫码/名片添加企业微信好友。</div>
            </div>
            <div class="row__right">一次即可</div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">2) 发送绑定码</div>
              <div class="row__sub">发送后，xx 会回复绑定结果。</div>
            </div>
            <div class="row__right">更安全</div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">3) 开始归档</div>
              <div class="row__sub">转发完，去收件箱确认入库。</div>
            </div>
            <div class="row__right">可批量</div>
          </div>
        </div>
      </div>

      <div class="btnrow">
        <button class="btn btn--primary" data-action="refreshBind">刷新绑定状态</button>
        <button class="btn" data-action="goto" data-to="inbox">打开收件箱</button>
      </div>
    </div>
  `;
}

function renderHome() {
  const inboxCount = state.inbox.length;
  const bdayCount = state.contacts.filter((c) => c.birthday).length;
  const longNoContactCount = state.contacts.filter((c) => (c.lastContactAtLabel || "").includes("天前") && Number.parseInt(c.lastContactAtLabel, 10) >= 30).length;
  const followCount = state.reminders.filter((r) => r.type === "followup").length;
  const giftCount = state.reminders.filter((r) => r.type === "gift_return").length;

  return `
    <div class="grid">
      ${!state.bound ? `
        <div class="card" style="--d:20ms">
          <span class="tabstrip" style="background: var(--stamp)"></span>
          <div class="card__row">
            <div>
              <div class="card__title">先绑定归档收件箱</div>
              <div class="card__meta">绑定后才能接收“待归档会话”。</div>
            </div>
            <button class="btn btn--danger" data-action="goto" data-to="bind">去绑定</button>
          </div>
        </div>
      ` : ""}

      ${moduleCard({ title: "待归档", count: String(inboxCount), meta: "来自企微助手 xx 的转发会话", color: "var(--sky)", to: "inbox", d: 40 })}
      ${moduleCard({ title: "即将生日", count: String(bdayCount), meta: "按生日字段提前提醒", color: "var(--brass)", to: "contacts", d: 80 })}
      ${moduleCard({ title: "久未联系", count: String(longNoContactCount), meta: "基于最近互动时间计算", color: "rgba(16,42,36,.72)", to: "contacts?q=天前", d: 120 })}
      ${moduleCard({ title: "待跟进", count: String(followCount), meta: "来自承诺与待办", color: "var(--good)", to: "reminders", d: 160 })}
      ${moduleCard({ title: "待回礼", count: String(giftCount), meta: "来自礼物记录与回礼提醒", color: "var(--stamp)", to: "reminders", d: 200 })}

      <div class="voiceDock">
        <div class="holdbtn" data-action="holdVoice" role="button" tabindex="0" aria-label="按住语音速记">
          <span class="holdbtn__dot" aria-hidden="true"></span>
          <span>按住说，自动整理成记录</span>
        </div>
      </div>
    </div>
  `;
}

function renderInbox() {
  if (!state.bound) {
    return `
      <div class="grid">
        <div class="card" style="--d:40ms">
          <div class="card__title">收件箱未绑定</div>
          <div class="card__meta" style="margin-top:6px">绑定后，把聊天逐条转发给企业微信好友“xx”，这里就会出现待归档会话。</div>
          <div class="btnrow" style="margin-top:12px">
            <button class="btn btn--primary" data-action="goto" data-to="bind">去绑定</button>
            <button class="btn" data-action="goto" data-to="home">返回首页</button>
          </div>
        </div>
      </div>
    `;
  }

  const items = state.inbox
    .map((s, i) => {
      const badgeHtml =
        s.status === "ready"
          ? `<span class="stamp stamp--on" style="--r:-1.2deg">已解析</span>`
          : `<span class="stamp stamp--sugg" style="--r:1.5deg">解析中</span>`;
      return `
        <div class="card" style="--d:${40 + i * 60}ms" data-action="goto" data-to="archive?id=${htmlesc(s.id)}" role="button" tabindex="0">
          <span class="tabstrip" style="background: var(--sky)"></span>
          <div class="row">
            <div class="row__main">
              <div class="row__title">${htmlesc(s.n)} 条转发</div>
              <div class="row__sub">${htmlesc(s.preview)}</div>
            </div>
            <div class="row__right">
              ${badgeHtml}
              <div style="margin-top:8px">${htmlesc(s.time)}</div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="grid">
      <div class="hintline"><b>小技巧：</b>你可以在与 xx 的对话中发送 <b>@联系人</b> + <b>#标签</b>，用来减少确认页操作。</div>
      <div class="list">${items}</div>
    </div>
  `;
}

function renderArchive(params) {
  const sessionId = params.get("id") || "s1";
  const session = state.inbox.find((s) => s.id === sessionId) || state.inbox[0];
  const draft = ensureArchiveDraft(sessionId);
  const contact = draft.contactId ? getContact(draft.contactId) : null;

  const methodPills = [
    { id: "wechat_chat", label: "微信聊天" },
    { id: "meet", label: "当面" },
    { id: "call", label: "电话" },
    { id: "other", label: "其他" },
  ]
    .map((m) => `<span class="pill" role="button" tabindex="0" aria-pressed="${m.id === draft.method}" data-action="setMethod" data-method="${m.id}">${htmlesc(m.label)}</span>`)
    .join("");

  const tagStamps = draft.tagsSuggested
    .map((t, idx) => {
      const selected = draft.tagsSelected[t.cat]?.has(t.val);
      const mode = selected ? "on" : "sugg";
      return stamp({ cat: t.cat, val: t.val, mode, rot: idx % 2 ? 1.8 : -1.4 });
    })
    .join("");

  const eventsPreviewHtml = (draft.events || [])
    .filter((ev) => ev && (ev.title || ev.at || ev.location))
    .slice(0, 4)
    .map((ev) => {
      const at = (ev.at || "").trim();
      const rest = [ev.location, ev.title].filter(Boolean).join(" · ");
      return `<div class="hintline"><b>${htmlesc(at || "—")}</b>${rest ? ` · ${htmlesc(rest)}` : ""}</div>`;
    })
    .join("");

  const commitmentsPreviewHtml = (draft.commitments || [])
    .filter((c) => c && c.item)
    .slice(0, 4)
    .map((c) => {
      const who = c.owner === "me" ? "我" : c.owner === "them" ? "对方" : "双方";
      const due = (c.dueAt || "").trim();
      const tail = due ? `${due} · ${c.item}` : c.item;
      return `<div class="hintline"><b>${htmlesc(who)}</b> ${htmlesc(tail)}</div>`;
    })
    .join("");

  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--sky)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">待归档 · ${htmlesc(String(session.n))} 条转发</div>
            <div class="card__meta">${htmlesc(session.time)} · ${htmlesc(session.from)}</div>
          </div>
          <button class="btn" data-action="openContactPicker" data-target="archive" data-session="${htmlesc(sessionId)}">选择联系人</button>
        </div>
        <div class="hintline" style="margin-top:12px"><b>联系人：</b>${contact ? htmlesc(contact.name) : "未选择"}${contact ? ` <span style="color:rgba(16,42,36,.62)">(候选 0.86)</span>` : ""}</div>
      </div>

      <div class="card" style="--d:90ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__title">发生时间与方式</div>
        <div class="field">
          <div class="label">发生时间</div>
          <input class="input" type="datetime-local" value="${htmlesc(draft.occurredAt)}" data-action="setOccurredAt" data-session="${htmlesc(sessionId)}"/>
        </div>
        <div class="field">
          <div class="label">沟通方式</div>
          <div class="seg" role="group" aria-label="沟通方式">${methodPills}</div>
        </div>
        <div class="field">
          <div class="label">地点（可选）</div>
          <input class="input" value="${htmlesc(draft.location)}" placeholder="例如：国贸 / 线上会议" data-action="setLocation" data-session="${htmlesc(sessionId)}"/>
        </div>
      </div>

      <div class="card" style="--d:140ms">
        <span class="tabstrip" style="background: rgba(16,42,36,.72)"></span>
        <div class="card__title">沟通内容</div>
        <div class="field">
          <div class="label">摘要</div>
          <textarea class="textarea" data-action="setSummary" data-session="${htmlesc(sessionId)}">${htmlesc(draft.summary)}</textarea>
        </div>

        <div class="field">
          <div class="label">关键事件（时间地点明确）</div>
          <div class="list" style="margin-top:10px">${eventsPreviewHtml || `<div class="hintline">暂无事件</div>`}</div>
        </div>

        <div class="field">
          <div class="label">待办（日期 + 事项）</div>
          <div class="list" style="margin-top:10px">${commitmentsPreviewHtml || `<div class="hintline">暂无待办。点击<b>+ 待办</b>生成。</div>`}</div>
        </div>

        <div class="btnrow" style="margin-top:12px">
          <button class="btn" data-action="openTodos" data-session="${htmlesc(sessionId)}">+ 待办</button>
          <button class="btn" data-action="openVoiceSupplement" data-session="${htmlesc(sessionId)}">从语音补充</button>
        </div>
      </div>

      <div class="card" style="--d:190ms">
        <span class="tabstrip" style="background: var(--stamp)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">标签</div>
            <div class="card__meta">建议会显示为蓝边印章；点一下即可应用到联系人。</div>
          </div>
          <button class="btn" data-action="openAddTag" data-session="${htmlesc(sessionId)}">新增标签</button>
        </div>
        <div class="stampwall" style="margin-top:10px">${tagStamps}</div>
        <div class="hintline" style="margin-top:12px"><b>提示：</b>新增标签会自动归入对应分类，并用于后续筛选。</div>
      </div>

      <div class="btnrow">
        <button class="btn btn--primary" data-action="confirmArchive" data-session="${htmlesc(sessionId)}">确认入库</button>
        <button class="btn" data-action="goto" data-to="inbox">稍后</button>
      </div>
    </div>
  `;
}

function renderContacts(params) {
  const q = (params.get("q") || "").trim();
  const list = state.contacts.filter((c) => !q || c.name.includes(q) || c.note.includes(q) || c.tags.join(",").includes(q));

  const items = list
    .map((c, i) => {
      const lvlColor = c.level === "A" ? "var(--stamp)" : c.level === "B" ? "var(--brass)" : "rgba(16,42,36,.72)";
      return `
        <div class="card" style="--d:${40 + i * 50}ms" data-action="goto" data-to="contact?id=${htmlesc(c.id)}" role="button" tabindex="0">
          <span class="tabstrip" style="background:${lvlColor}"></span>
          <div class="row">
            <div class="row__main">
              <div class="row__title">${htmlesc(c.name)} <span class="stamp" style="--r:1.4deg;margin-left:6px">${htmlesc(c.level)}</span></div>
              <div class="row__sub">${htmlesc(c.note)}</div>
            </div>
            <div class="row__right">最近：${htmlesc(c.lastContactAtLabel)}</div>
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="grid">
      <div class="card" style="--d:20ms">
        <div class="card__row">
          <div class="card__title">搜索联系人</div>
          <button class="btn" data-action="goto" data-to="tags">标签设置</button>
        </div>
        <div class="field">
          <div class="label">姓名 / 备注 / 标签</div>
          <input class="input" value="${htmlesc(q)}" placeholder="例如：张三 / 客户 / 峰会" data-role="contactSearch"/>
        </div>
      </div>

      <div class="list">${items || `<div class="hintline">没有匹配结果。</div>`}</div>

      <button class="fab" data-action="goto" data-to="contact-edit" aria-label="新建联系人">+</button>
    </div>
  `;
}

function renderContact(params) {
  const id = params.get("id") || state.contacts[0]?.id || "c1";
  const c = getContact(id) || state.contacts[0];
  const stampsHtml = (c.tags || [])
    .slice(0, 10)
    .map((t, i) => {
      const [cat, val] = t.split(":");
      const cls = cat === "互动状态" ? "stamp stamp--on" : "stamp";
      return `<span class="${cls}" style="--r:${i % 2 ? 1.8 : -1.4}deg">${htmlesc(cat)}=${htmlesc(val)}</span>`;
    })
    .join("");

  const timelineHtml = (c.timeline || [])
    .slice(0, 6)
    .map((t) => `<div class="hintline"><b>${htmlesc(t.at)}</b> · ${htmlesc(t.method)}<br/>${htmlesc(t.text)}</div>`)
    .join("");

  return `
    <div class="grid">
      <div class="card" style="--d:30ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__row">
          <div>
            <div class="card__title" style="font-size:18px">${htmlesc(c.name)}</div>
            <div class="card__meta">${htmlesc(c.note)} · 最近联系：${htmlesc(c.lastContactAtLabel)}</div>
          </div>
          <button class="btn" data-action="goto" data-to="contact-edit?id=${htmlesc(c.id)}">编辑</button>
        </div>
        <div class="stampwall" style="margin-top:12px">${stampsHtml}</div>
      </div>

      <div class="card" style="--d:90ms">
        <span class="tabstrip" style="background: var(--good)"></span>
        <div class="card__title">快捷</div>
        <div class="list" style="margin-top:10px">
          <div class="row">
            <div class="row__main">
              <div class="row__title">生日</div>
              <div class="row__sub">${c.birthday ? `公历 ${htmlesc(c.birthday)}` : "未填写"}</div>
            </div>
            <div class="row__right"><button class="btn" data-action="openBirthday" data-id="${htmlesc(c.id)}">编辑</button></div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">提醒</div>
              <div class="row__sub">跟进 / 回礼 / 生日</div>
            </div>
            <div class="row__right"><button class="btn" data-action="goto" data-to="reminders">查看</button></div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">礼物往来</div>
              <div class="row__sub">记录并可设置回礼提醒</div>
            </div>
            <div class="row__right"><button class="btn" data-action="goto" data-to="gift-edit?cid=${htmlesc(c.id)}">新增</button></div>
          </div>
        </div>
      </div>

      <div class="card" style="--d:140ms">
        <span class="tabstrip" style="background: rgba(16,42,36,.72)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">时间轴</div>
            <div class="card__meta">聊天归档 / 语音速记 / 礼物记录</div>
          </div>
          <button class="btn" data-action="goto" data-to="home">+ 语音速记</button>
        </div>
        ${timelineHtml || `<div class="hintline" style="margin-top:12px">还没有记录。你可以先从“收件箱”归档聊天，或用语音速记补充线下沟通。</div>`}
      </div>

      <div class="btnrow">
        <button class="btn btn--primary" data-action="wechatGuide" data-key="${htmlesc(c.searchKey)}">去微信联系</button>
        <button class="btn" data-action="copy" data-copy="${htmlesc(c.searchKey)}">复制关键词</button>
      </div>
    </div>
  `;
}

function renderContactEdit(params) {
  const id = params.get("id");
  const c = (id && getContact(id)) || { id: null, name: "", note: "", searchKey: "", level: "B", tags: [], birthday: "" };
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__title">${id ? "编辑联系人" : "新建联系人"}</div>
        <div class="field">
          <div class="label">显示名</div>
          <input class="input" value="${htmlesc(c.name)}" placeholder="例如：张三 / 王总" data-role="editName"/>
        </div>
        <div class="field">
          <div class="label">备注</div>
          <input class="input" value="${htmlesc(c.note)}" placeholder="例如：峰会认识｜BD" data-role="editNote"/>
        </div>
        <div class="field">
          <div class="label">微信搜索关键词</div>
          <input class="input" value="${htmlesc(c.searchKey)}" placeholder="用于“去微信联系”引导" data-role="editSearchKey"/>
        </div>
        <div class="field">
          <div class="label">生日（可选）</div>
          <input class="input" type="date" value="${c.birthday ? `2000-${htmlesc(c.birthday)}` : ""}" data-role="editBirthday"/>
        </div>
        <div class="field">
          <div class="label">重要级别</div>
          <div class="seg">
            ${["A", "B", "C"].map((x) => `<span class="pill" role="button" tabindex="0" aria-pressed="${x === c.level}" data-action="setLevel" data-level="${x}">${x}</span>`).join("")}
          </div>
        </div>
        <div class="field">
          <div class="label">标签</div>
          <div class="selectlike" data-action="openTagPicker" data-id="${htmlesc(id || "")}">
            <span>${(c.tags && c.tags.length) ? `已选 ${c.tags.length} 个` : "选择标签"}</span>
            <span class="selectlike__hint">编辑 ›</span>
          </div>
        </div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="saveContact" data-id="${htmlesc(id || "")}">保存</button>
        <button class="btn" data-action="back">取消</button>
      </div>
    </div>
  `;
}

function renderTags() {
  const rows = state.tags.categories
    .map((cat, i) => {
      return `
        <div class="card" style="--d:${40 + i * 60}ms" data-action="goto" data-to="tag-edit?id=${htmlesc(cat.id)}" role="button" tabindex="0">
          <span class="tabstrip" style="background: var(--brass)"></span>
          <div class="row">
            <div class="row__main">
              <div class="row__title">${htmlesc(cat.name)}</div>
              <div class="row__sub">${cat.multi ? "多选" : "单选"} · ${cat.options.length} 个值</div>
            </div>
            <div class="row__right">编辑 ›</div>
          </div>
        </div>
      `;
    })
    .join("");
  return `
    <div class="grid">
      <div class="hintline"><b>建议：</b>分类保持少而精；如果想停用某个枚举值，建议先从“联系人选择”中下架，再考虑删除。</div>
      <div class="list">${rows}</div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="addCategory">新增分类</button>
        <button class="btn" data-action="goto" data-to="settings">返回设置</button>
      </div>
    </div>
  `;
}

function renderTagEdit(params) {
  const id = params.get("id") || "scene";
  const cat = state.tags.categories.find((x) => x.id === id) || state.tags.categories[0];
  const opts = cat.options.map((o, i) => `<span class="stamp stamp--on" style="--r:${i % 2 ? 1.8 : -1.4}deg">${htmlesc(o)}</span>`).join("");
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">${htmlesc(cat.name)}</div>
            <div class="card__meta">${cat.multi ? "多选枚举" : "单选枚举"}</div>
          </div>
          <button class="btn" data-action="addOption" data-id="${htmlesc(cat.id)}">+ 枚举值</button>
        </div>
        <div class="stampwall" style="margin-top:12px">${opts}</div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="goto" data-to="tags">完成</button>
        <button class="btn" data-action="goto" data-to="settings">返回设置</button>
      </div>
    </div>
  `;
}

function renderReminders() {
  const rows = state.reminders
    .map((r, i) => {
      const color = r.type === "gift_return" ? "var(--stamp)" : r.type === "birthday" ? "var(--brass)" : "var(--good)";
      return `
        <div class="card" style="--d:${40 + i * 60}ms" data-action="goto" data-to="reminder-edit?id=${htmlesc(r.id)}" role="button" tabindex="0">
          <span class="tabstrip" style="background:${color}"></span>
          <div class="row">
            <div class="row__main">
              <div class="row__title">${htmlesc(r.title)}</div>
              <div class="row__sub">关联：${htmlesc(r.who)}</div>
            </div>
            <div class="row__right">${htmlesc(r.due)}</div>
          </div>
        </div>
      `;
    })
    .join("");
  return `
    <div class="grid">
      <div class="hintline"><b>说明：</b>你可以从“确认归档”一键生成提醒，也可以在这里手动新增。</div>
      <div class="list">${rows}</div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="goto" data-to="reminder-edit">新增提醒</button>
        <button class="btn" data-action="goto" data-to="home">返回首页</button>
      </div>
    </div>
  `;
}

function renderReminderEdit(params) {
  const id = params.get("id");
  const r = state.reminders.find((x) => x.id === id) || {
    id: null,
    title: "",
    whoId: null,
    who: "",
    dueAt: toDatetimeLocalValue(todayAt(10, 0)),
    type: "followup",
  };
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--good)"></span>
        <div class="card__title">${id ? "编辑提醒" : "新增提醒"}</div>
        <div class="field">
          <div class="label">标题</div>
          <input class="input" value="${htmlesc(r.title)}" placeholder="例如：发报价单" data-role="remTitle"/>
        </div>
        <div class="field">
          <div class="label">关联联系人</div>
          <div class="selectlike" data-action="openContactPicker" data-target="reminder" data-reminder="${htmlesc(id || "")}">
            <span>${htmlesc(r.who || "请选择")}</span>
            <span class="selectlike__hint">选择 ›</span>
          </div>
        </div>
        <div class="field">
          <div class="label">到期时间</div>
          <input class="input" type="datetime-local" value="${htmlesc(r.dueAt || toDatetimeLocalValue(todayAt(10, 0)))}" data-role="remDueAt"/>
        </div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="saveReminder" data-id="${htmlesc(id || "")}">保存</button>
        <button class="btn" data-action="back">取消</button>
      </div>
    </div>
  `;
}

function renderGiftEdit(params) {
  const cid = params.get("cid") || "c2";
  const c = getContact(cid) || state.contacts[1];
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--stamp)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">礼物记录</div>
            <div class="card__meta">关联：${htmlesc(c.name)}</div>
          </div>
          <button class="btn" data-action="goto" data-to="contact?id=${htmlesc(c.id)}">回详情</button>
        </div>
        <div class="field">
          <div class="label">方向</div>
          <div class="seg">
            <span class="pill" aria-pressed="true" role="button" tabindex="0">收到</span>
            <span class="pill" aria-pressed="false" role="button" tabindex="0">送出</span>
          </div>
        </div>
        <div class="field">
          <div class="label">物品/金额</div>
          <input class="input" placeholder="例如：茶叶 / 200 元" data-role="giftItem"/>
        </div>
        <div class="field">
          <div class="label">备注</div>
          <input class="input" placeholder="例如：年后拜访" data-role="giftNote"/>
        </div>
        <div class="field">
          <div class="label">回礼提醒（可选）</div>
          <input class="input" type="date" data-role="giftRemindDate"/>
        </div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="saveGift" data-cid="${htmlesc(c.id)}">保存</button>
        <button class="btn" data-action="back">取消</button>
      </div>
    </div>
  `;
}

function renderSettings() {
  const syncStatus = state.wechatTagSyncEnabled ? `<span class="stamp stamp--on" style="--r:-1.2deg">已开启</span>` : `<span class="stamp stamp--sugg" style="--r:1.2deg">未开启</span>`;
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--sky)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">归档收件箱</div>
            <div class="card__meta">${state.bound ? "已绑定企微助手 xx" : "未绑定"}</div>
          </div>
          <button class="btn ${state.bound ? "" : "btn--primary"}" data-action="goto" data-to="bind">${state.bound ? "查看" : "去绑定"}</button>
        </div>
        <div class="hintline"><b>隐私原则：</b>只处理你主动转发/录音提交的内容；不读取微信内部数据。</div>
      </div>

      <div class="card" style="--d:100ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="list">
          <div class="row">
            <div class="row__main">
              <div class="row__title">标签设置</div>
              <div class="row__sub">分类与枚举值</div>
            </div>
            <div class="row__right"><button class="btn" data-action="goto" data-to="tags">进入</button></div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">隐私与数据</div>
              <div class="row__sub">导出 / 删除</div>
            </div>
            <div class="row__right"><button class="btn" data-action="goto" data-to="privacy">进入</button></div>
          </div>
        </div>
      </div>

      <div class="card" style="--d:160ms">
        <span class="tabstrip" style="background: var(--stamp)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">微信标签同步（电脑端） ${badge("实验")}</div>
            <div class="card__meta" style="margin-top:6px">把系统内标签同步到微信原生标签，便于微信侧筛选。需要 Mac 电脑助手。</div>
          </div>
          ${syncStatus}
        </div>
        <div class="btnrow" style="margin-top:12px">
          ${toggleHtml(state.wechatTagSyncEnabled, "toggleWechatSync", "微信标签同步开关")}
          <button class="btn" data-action="openWechatSyncInfo">了解详情</button>
        </div>
      </div>
    </div>
  `;
}

function renderPrivacy() {
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: rgba(16,42,36,.72)"></span>
        <div class="card__title">我们只存你主动提交的内容</div>
        <div class="card__meta" style="margin-top:6px">包括：逐条转发会话、语音速记、手动录入。不会读取微信内部好友列表与聊天原文。</div>
      </div>

      <div class="card" style="--d:100ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__title">数据操作</div>
        <div class="btnrow" style="margin-top:12px">
          <button class="btn btn--primary" data-action="toast" data-toast="已开始导出">导出数据</button>
          <button class="btn btn--danger" data-action="openDanger">清空全部</button>
        </div>
        <div class="hintline"><b>提示：</b>清空会删除联系人、归档、提醒、礼物记录，且不可恢复。</div>
      </div>
    </div>
  `;
}

function openModal(html) {
  const root = $("#modalRoot");
  root.innerHTML = `<div class="modal" data-action="closeModal">${html}</div>`;
}

function closeModal() {
  $("#modalRoot").innerHTML = "";
}

let toastTimer = null;
function toast(msg) {
  const root = $("#modalRoot");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  root.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 1600);
}

function openHelp() {
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">使用指南</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline"><b>归档聊天：</b>多选消息 → 转发 → 选企微好友“xx” → 逐条转发 → 打开收件箱确认归档。</div>
      <div class="hintline"><b>快捷标注：</b>在与 xx 的对话中发送：<br/><b>@张三 #关系=同事 #认识场合=峰会活动 #互动状态=同频</b></div>
      <div class="hintline"><b>语音速记：</b>首页按住说话，松开后确认联系人并保存。</div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="goto" data-to="bind">绑定收件箱</button>
        <button class="btn" data-action="goto" data-to="privacy">隐私与数据</button>
      </div>
    </div>
  `);
}

function openContactPicker(target) {
  state.ui.pickerTarget = target;
  const items = state.contacts
    .map(
      (c, i) => `
        <div class="card" style="--d:${i * 40}ms" data-action="pickContact" data-id="${htmlesc(c.id)}" role="button" tabindex="0">
          <div class="row">
            <div class="row__main">
              <div class="row__title">${htmlesc(c.name)}</div>
              <div class="row__sub">${htmlesc(c.note)}</div>
            </div>
            <div class="row__right">最近：${htmlesc(c.lastContactAtLabel)}</div>
          </div>
        </div>
      `
    )
    .join("");
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">选择联系人</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="field">
        <div class="label">搜索</div>
        <input class="input" placeholder="姓名 / 备注" data-role="pickerSearch"/>
      </div>
      <div class="list" style="margin-top:10px" data-role="pickerList">${items}</div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="goto" data-to="contact-edit">新建联系人</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

function openDanger() {
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">清空全部数据？</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline">将删除联系人、归档、提醒、礼物记录，且不可恢复。</div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--danger" data-action="toast" data-toast="已清空">确认清空</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

function openWechatSyncInfo() {
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">微信标签同步（电脑端）</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline"><b>做什么：</b>把系统内标签映射到微信“原生标签”，便于微信侧筛选。</div>
      <div class="hintline"><b>怎么做：</b>需要 Mac 电脑助手在本机模拟操作微信桌面版；小程序仅负责配置与查看进度。</div>
      <div class="hintline" style="border-color: rgba(179,57,45,.25); background: rgba(179,57,45,.06)">
        <b style="color: var(--stamp)">注意：</b>该能力可能触发微信风控。建议低频、小批量使用，且可随时关闭。
      </div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="closeModal">知道了</button>
        <button class="btn" data-action="toggleWechatSync">${state.wechatTagSyncEnabled ? "关闭同步" : "开启同步"}</button>
      </div>
    </div>
  `);
}

function confirmEnableWechatSync() {
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">开启微信标签同步？</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline">开启后，需要你在 Mac 上运行电脑助手，并登录微信桌面版。</div>
      <div class="hintline" style="border-color: rgba(179,57,45,.25); background: rgba(179,57,45,.06)">
        <b style="color: var(--stamp)">风险提示：</b>电脑端模拟操作可能触发微信风控。请谨慎开启。
      </div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--danger" data-action="enableWechatSync">了解风险并开启</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

function openBirthdayEditor(contactId) {
  const c = getContact(contactId);
  if (!c) return;
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">编辑生日</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="field">
        <div class="label">生日（公历）</div>
        <input class="input" type="date" value="${c.birthday ? `2000-${htmlesc(c.birthday)}` : ""}" data-role="bdDate" data-id="${htmlesc(c.id)}"/>
      </div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="saveBirthday" data-id="${htmlesc(c.id)}">保存</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

function openTagPicker(contactId) {
  const c = contactId ? getContact(contactId) : null;
  const selected = new Set((c?.tags || []).map((t) => t));

  const blocks = state.tags.categories
    .map((cat, idx) => {
      const opts = cat.options
        .map((o, i) => {
          const key = `${cat.name}:${o}`;
          const on = selected.has(key);
          const cls = on ? "stamp stamp--on" : "stamp";
          return `<span class="${cls}" style="--r:${(i + idx) % 2 ? 1.8 : -1.4}deg" data-action="toggleContactTag" data-cid="${htmlesc(contactId || "")}" data-key="${htmlesc(key)}">${htmlesc(o)}</span>`;
        })
        .join("");
      return `
        <div class="hintline" style="margin-top:10px">
          <b>${htmlesc(cat.name)}</b> · ${cat.multi ? "多选" : "单选"}
          <div class="stampwall" style="margin-top:10px">${opts}</div>
        </div>
      `;
    })
    .join("");

  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">选择标签</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      ${blocks}
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="closeModal">完成</button>
        <button class="btn" data-action="goto" data-to="tags">管理分类</button>
      </div>
    </div>
  `);
}

function startHoldVoice() {
  if (state.ui.voiceHolding) return;
  state.ui.voiceHolding = true;
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">语音速记</div>
        <button class="closeX" data-action="cancelHold" aria-label="取消">✕</button>
      </div>
      <div class="hintline"><b>录音中…</b> 松开即可结束并自动整理。</div>
      <div class="hintline" style="border-color: rgba(179,57,45,.25); background: rgba(179,57,45,.06)">
        <b style="color: var(--stamp)">●</b> 正在录音
      </div>
    </div>
  `);
}

function endHoldVoice() {
  if (!state.ui.voiceHolding) return;
  state.ui.voiceHolding = false;
  closeModal();
  toast("正在转写…");

  // 生成一份“示例结构化结果”
  state.ui.voiceDraft = {
    contactId: state.contacts[0]?.id || null,
    occurredAt: toDatetimeLocalValue(new Date()),
    summary: "当面沟通后，对方更在意交付节奏；我需要在周五前补一份对齐清单。",
    commitments: [{ dueAt: "2026-02-21", owner: "me", item: "发对齐清单" }],
    todos: [{ title: "周五前发送对齐清单", dueAt: "2026-02-21" }],
  };

  setTimeout(() => openVoiceReview(), 520);
}

function cancelHoldVoice() {
  state.ui.voiceHolding = false;
  closeModal();
  toast("已取消");
}

function openVoiceReview() {
  const d = state.ui.voiceDraft;
  if (!d) return;
  const c = d.contactId ? getContact(d.contactId) : null;
  const commitments = d.commitments.map((x) => `<div class="hintline"><b>${x.dueAt}</b> · ${htmlesc(x.item)}</div>`).join("");
  const todos = d.todos.map((x) => `<div class="hintline"><b>${x.dueAt}</b> · ${htmlesc(x.title)}</div>`).join("");
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">确认保存</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline"><b>联系人：</b>${c ? htmlesc(c.name) : "未选择"} <button class="btn" style="float:right" data-action="openContactPicker" data-target="voice">更换</button></div>
      <div class="hintline"><b>概述：</b>${htmlesc(d.summary)}</div>
      <div class="hintline"><b>承诺：</b></div>
      ${commitments || `<div class="hintline">暂无</div>`}
      <div class="hintline"><b>待办：</b></div>
      ${todos || `<div class="hintline">暂无</div>`}
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="saveVoice">保存到时间轴</button>
        <button class="btn" data-action="closeModal">稍后</button>
      </div>
    </div>
  `);
}

function wechatGuide(key) {
  // 浏览器里无法保证打开 weixin://，这里用“复制+引导”模拟最终产品体验。
  toast(`已复制“${key}”。请切回微信搜索粘贴进入聊天`);
}

function refreshPickerList(filterText) {
  const listEl = $('[data-role="pickerList"]');
  if (!listEl) return;
  const q = (filterText || "").trim();
  const items = state.contacts
    .filter((c) => !q || c.name.includes(q) || c.note.includes(q))
    .map(
      (c, i) => `
        <div class="card" style="--d:${i * 20}ms" data-action="pickContact" data-id="${htmlesc(c.id)}" role="button" tabindex="0">
          <div class="row">
            <div class="row__main">
              <div class="row__title">${htmlesc(c.name)}</div>
              <div class="row__sub">${htmlesc(c.note)}</div>
            </div>
            <div class="row__right">最近：${htmlesc(c.lastContactAtLabel)}</div>
          </div>
        </div>
      `
    )
    .join("");
  listEl.innerHTML = items || `<div class="hintline">没有匹配结果。</div>`;
}

function addCategoryModal() {
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">新增分类</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="field">
        <div class="label">分类名</div>
        <input class="input" placeholder="例如：行业 / 城市 / 项目" data-role="newCatName"/>
      </div>
      <div class="field">
        <div class="label">选择方式</div>
        <div class="seg">
          <span class="pill" aria-pressed="true" data-role="newCatMulti" data-val="true">多选</span>
          <span class="pill" aria-pressed="false" data-role="newCatMulti" data-val="false">单选</span>
        </div>
      </div>
      <div class="field">
        <div class="label">枚举值（用逗号分隔）</div>
        <input class="input" placeholder="例如：北京,上海,深圳" data-role="newCatOpts"/>
      </div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="createCategory">创建</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

function addOptionModal(catId) {
  const cat = state.tags.categories.find((c) => c.id === catId);
  if (!cat) return;
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">新增枚举值</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline"><b>${htmlesc(cat.name)}</b> · ${cat.multi ? "多选" : "单选"}</div>
      <div class="field">
        <div class="label">枚举值</div>
        <input class="input" placeholder="例如：广州" data-role="newOptVal"/>
      </div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="createOption" data-id="${htmlesc(cat.id)}">添加</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

function addTagSuggestion(draft, cat, val) {
  if (!draft || !cat || !val) return;
  draft.tagsSuggested = draft.tagsSuggested || [];
  const exists = draft.tagsSuggested.some((x) => x.cat === cat && x.val === val);
  if (!exists) draft.tagsSuggested.push({ cat, val });
}

function ensureDraftCommitments(draft) {
  if (!draft) return;
  draft.commitments = Array.isArray(draft.commitments) ? draft.commitments : [];
  const seeded = Boolean(draft.commitmentsSeeded);
  if (seeded) {
    if (!draft.commitments.length) draft.commitments = [{ owner: "me", dueAt: "", item: "" }];
    return;
  }
  if (draft.commitments.length) {
    draft.commitmentsSeeded = true;
    return;
  }

  // 轻量“识别”示意：从摘要里找出常见动作词，生成待办
  const s = (draft.summary || "").trim();
  const gen = [];
  if (s.includes("报价")) gen.push({ owner: "me", dueAt: "2026-02-20", item: "发报价单" });
  if (s.includes("反馈")) gen.push({ owner: "them", dueAt: "2026-03-01", item: "给反馈" });
  draft.commitments = gen.length ? gen : [{ owner: "me", dueAt: "", item: "" }];
  draft.commitmentsSeeded = true;
}

function openTodosModal(sessionId) {
  const d = ensureArchiveDraft(sessionId);
  ensureDraftCommitments(d);
  // 让「沟通内容」里的待办列表即时更新（即使用户只是打开看一眼再关闭）
  render();
  const identified = (d.commitments || []).filter((x) => x && (x.item || "").trim()).length;
  const rows = (d.commitments || [])
    .map((cm, i) => {
      const owner = cm.owner || "me";
      return `
        <div class="hintline" style="margin-top:10px">
          <div class="field" style="margin-top:0">
            <div class="label">事项</div>
            <input class="input" value="${htmlesc(cm.item || "")}" placeholder="例如：发报价单" data-role="cmItem" data-i="${i}"/>
          </div>
          <div class="field">
            <div class="label">截止（可选）</div>
            <input class="input" type="date" value="${htmlesc((cm.dueAt || "").trim())}" data-role="cmDue" data-i="${i}"/>
          </div>
          <div class="field">
            <div class="label">归属</div>
            <div class="seg" role="group" aria-label="归属">
              <span class="pill" aria-pressed="${owner === "me"}" data-role="cmOwner" data-i="${i}" data-val="me">我</span>
              <span class="pill" aria-pressed="${owner === "them"}" data-role="cmOwner" data-i="${i}" data-val="them">对方</span>
              <span class="pill" aria-pressed="${owner === "both"}" data-role="cmOwner" data-i="${i}" data-val="both">双方</span>
            </div>
          </div>
          <div class="btnrow" style="margin-top:10px">
            <button class="btn" data-action="removeTodo" data-session="${htmlesc(sessionId)}" data-i="${i}">删除</button>
          </div>
        </div>
      `;
    })
    .join("");

  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">待办</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline"><b>已识别：</b>${identified} 条。你可以修改、补充或删除。</div>
      <div class="hintline"><b>规则：</b>填写截止日期后，会在入库时自动创建提醒（默认 10:00）。</div>
      ${rows}
      <div class="btnrow" style="margin-top:12px">
        <button class="btn" data-action="addTodoRow" data-session="${htmlesc(sessionId)}">新增一条</button>
        <button class="btn btn--primary" data-action="saveTodos" data-session="${htmlesc(sessionId)}">完成</button>
      </div>
    </div>
  `);
}

function openVoiceSupplementModal(sessionId) {
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">从语音补充</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline"><b>用途：</b>补充当面细节与要点，并同步到摘要与标签建议。</div>
      <div class="field">
        <div class="label">补充内容</div>
        <textarea class="textarea" data-role="voiceSupplementText" placeholder="例如：当面聊到交付节奏，对方更在意…">当面沟通后，对方更在意交付节奏；我需要在周五前补一份对齐清单。</textarea>
      </div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="applyVoiceSupplement" data-session="${htmlesc(sessionId)}">整理并补充</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

function openAddSessionTagModal(sessionId) {
  const opts = state.tags.categories.map((c) => `<option value="${htmlesc(c.name)}">${htmlesc(c.name)}</option>`).join("");
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">新增标签</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="field">
        <div class="label">分类</div>
        <select class="input" data-role="newSessionTagCat">${opts}</select>
      </div>
      <div class="field">
        <div class="label">标签值</div>
        <input class="input" placeholder="例如：网球 / 广州 / 校友" data-role="newSessionTagVal"/>
      </div>
      <div class="hintline" style="margin-top:10px"><b>提示：</b>如果该值不在枚举中，会自动加入到该分类。</div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--primary" data-action="createSessionTag" data-session="${htmlesc(sessionId)}">添加并选择</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  if (action === "back") return history.back();
  if (action === "menu") return openHelp();
  if (action === "closeModal") return closeModal();

  if (action === "toast") return toast(el.dataset.toast || "完成");
  if (action === "copy") return toast(`已复制：${el.dataset.copy || ""}`);
  if (action === "goto") return nav(el.dataset.to || "home");

  if (action === "refreshBind") {
    toast("已刷新绑定状态");
    return;
  }

  if (action === "openContactPicker") {
    const target = el.dataset.target;
    if (target === "archive") openContactPicker({ kind: "archive", sessionId: el.dataset.session || "s1" });
    else if (target === "reminder") openContactPicker({ kind: "reminder", reminderId: el.dataset.reminder || "" });
    else if (target === "voice") openContactPicker({ kind: "voice" });
    return;
  }

  if (action === "pickContact") {
    const id = el.dataset.id;
    const target = state.ui.pickerTarget;
    if (!target) return;
    if (target.kind === "archive") {
      const draft = ensureArchiveDraft(target.sessionId);
      draft.contactId = id;
      closeModal();
      render();
      toast("已选择联系人");
      return;
    }
    if (target.kind === "reminder") {
      const rem = state.reminders.find((r) => r.id === target.reminderId);
      const c = getContact(id);
      if (rem && c) {
        rem.whoId = id;
        rem.who = c.name;
      }
      closeModal();
      render();
      toast("已关联联系人");
      return;
    }
    if (target.kind === "voice") {
      if (state.ui.voiceDraft) state.ui.voiceDraft.contactId = id;
      closeModal();
      openVoiceReview();
      toast("已更换联系人");
      return;
    }
  }

  if (action === "setMethod") {
    const { path, params } = hashRoute();
    if (path !== "archive") return;
    const sessionId = params.get("id") || "s1";
    const draft = ensureArchiveDraft(sessionId);
    draft.method = el.dataset.method || "wechat_chat";
    render();
    return;
  }

  if (action === "toggleTag") {
    const { path, params } = hashRoute();
    if (path !== "archive") return;
    const sessionId = params.get("id") || "s1";
    const draft = ensureArchiveDraft(sessionId);
    const cat = el.dataset.cat || "";
    const val = el.dataset.val || "";
    if (!draft.tagsSelected[cat]) draft.tagsSelected[cat] = new Set();
    if (draft.tagsSelected[cat].has(val)) draft.tagsSelected[cat].delete(val);
    else {
      // 单选类：先清空
      const schema = state.tags.categories.find((x) => x.name === cat);
      if (schema && !schema.multi) draft.tagsSelected[cat] = new Set([val]);
      else draft.tagsSelected[cat].add(val);
    }
    render();
    return;
  }

  if (action === "setLevel") {
    // 演示：不做表单绑定，直接 toast
    toast("已设置重要级别");
    return;
  }

  if (action === "openBirthday") {
    openBirthdayEditor(el.dataset.id);
    return;
  }

  if (action === "saveBirthday") {
    const cid = el.dataset.id;
    const c = getContact(cid);
    const input = $('[data-role="bdDate"]');
    if (c && input) {
      const v = input.value || "";
      c.birthday = v ? v.slice(5, 10) : "";
    }
    closeModal();
    render();
    toast("已保存生日");
    return;
  }

  if (action === "openTagPicker") {
    openTagPicker(el.dataset.id || "");
    return;
  }

  if (action === "toggleContactTag") {
    const cid = el.dataset.cid;
    const key = el.dataset.key;
    const c = cid ? getContact(cid) : null;
    if (!c || !key) return;
    const [catName, val] = key.split(":");
    const schema = state.tags.categories.find((x) => x.name === catName);
    if (!schema) return;

    const existing = new Set(c.tags || []);
    if (existing.has(key)) {
      c.tags = (c.tags || []).filter((t) => t !== key);
    } else {
      if (!schema.multi) {
        c.tags = (c.tags || []).filter((t) => !t.startsWith(`${catName}:`));
      }
      c.tags = [...(c.tags || []), key];
    }
    // 重新打开以刷新样式
    openTagPicker(cid);
    return;
  }

  if (action === "addCategory") return addCategoryModal();
  if (action === "createCategory") {
    const name = ($('[data-role="newCatName"]')?.value || "").trim();
    const opts = ($('[data-role="newCatOpts"]')?.value || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const multi = ($$('[data-role="newCatMulti"]') || []).find((x) => x.getAttribute("aria-pressed") === "true")?.dataset.val === "true";
    if (!name) return toast("请填写分类名");
    state.tags.categories.push({ id: rid("cat"), name, multi: Boolean(multi), options: opts.length ? opts : ["其他"] });
    closeModal();
    render();
    toast("已新增分类");
    return;
  }

  if (action === "addOption") return addOptionModal(el.dataset.id);
  if (action === "createOption") {
    const catId = el.dataset.id;
    const cat = state.tags.categories.find((c) => c.id === catId);
    const v = ($('[data-role="newOptVal"]')?.value || "").trim();
    if (!cat) return;
    if (!v) return toast("请填写枚举值");
    if (cat.options.includes(v)) return toast("该值已存在");
    cat.options.push(v);
    closeModal();
    render();
    toast("已新增枚举值");
    return;
  }

  if (action === "openTodos") return openTodosModal(el.dataset.session || "s1");
  if (action === "addTodoRow") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    d.commitments = Array.isArray(d.commitments) ? d.commitments : [];
    d.commitments.push({ owner: "me", dueAt: "", item: "" });
    d.commitmentsSeeded = true;
    openTodosModal(sessionId);
    return;
  }
  if (action === "removeTodo") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    const i = Number(el.dataset.i || "-1");
    if (!Array.isArray(d.commitments) || Number.isNaN(i) || i < 0 || i >= d.commitments.length) return;
    d.commitments.splice(i, 1);
    d.commitmentsSeeded = true;
    openTodosModal(sessionId);
    toast("已删除");
    return;
  }
  if (action === "saveTodos") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    const items = $$('[data-role="cmItem"]');
    const dues = $$('[data-role="cmDue"]');
    const owners = $$('[data-role="cmOwner"]');
    const m = new Map();
    items.forEach((inp) => {
      const i = Number(inp.dataset.i || "-1");
      if (Number.isNaN(i) || i < 0) return;
      m.set(i, { ...(m.get(i) || {}), item: (inp.value || "").trim() });
    });
    dues.forEach((inp) => {
      const i = Number(inp.dataset.i || "-1");
      if (Number.isNaN(i) || i < 0) return;
      m.set(i, { ...(m.get(i) || {}), dueAt: (inp.value || "").trim() });
    });
    owners.forEach((pill) => {
      if (pill.getAttribute("aria-pressed") !== "true") return;
      const i = Number(pill.dataset.i || "-1");
      if (Number.isNaN(i) || i < 0) return;
      m.set(i, { ...(m.get(i) || {}), owner: pill.dataset.val || "me" });
    });
    const commitments = Array.from(m.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, v]) => ({ owner: v.owner || "me", dueAt: (v.dueAt || "").trim(), item: (v.item || "").trim() }))
      .filter((x) => x.item);
    d.commitments = commitments;
    d.commitmentsSeeded = true;
    closeModal();
    render();
    toast("已更新待办");
    return;
  }

  if (action === "openVoiceSupplement") return openVoiceSupplementModal(el.dataset.session || "s1");
  if (action === "applyVoiceSupplement") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    const text = ($('[data-role="voiceSupplementText"]')?.value || "").trim();
    if (!text) return toast("请先输入补充内容");
    const chunk = `补充：${text}`;
    d.summary = d.summary ? `${d.summary}\n\n${chunk}` : chunk;

    // 轻量示意：补充会让标签建议更“长出来”
    addTagSuggestion(d, "认识场合", "工作合作");
    addTagSuggestion(d, "关系", "客户");
    // 若语音中提到了兴趣爱好关键词，则建议对应兴趣
    const hobby = state.tags.categories.find((x) => x.name === "兴趣爱好");
    (hobby?.options || []).forEach((o) => {
      if (o && text.includes(o)) addTagSuggestion(d, "兴趣爱好", o);
    });

    closeModal();
    render();
    toast("已补充摘要与标签建议");
    return;
  }

  if (action === "openAddTag") return openAddSessionTagModal(el.dataset.session || "s1");
  if (action === "createSessionTag") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    const catName = ($('[data-role="newSessionTagCat"]')?.value || "").trim();
    const val = ($('[data-role="newSessionTagVal"]')?.value || "").trim();
    if (!catName) return toast("请选择分类");
    if (!val) return toast("请输入标签值");
    const schema = state.tags.categories.find((x) => x.name === catName);
    if (!schema) return toast("分类不存在");
    if (!schema.options.includes(val)) schema.options.push(val);
    addTagSuggestion(d, catName, val);
    if (!d.tagsSelected[catName]) d.tagsSelected[catName] = new Set();
    if (!schema.multi) d.tagsSelected[catName] = new Set([val]);
    else d.tagsSelected[catName].add(val);
    closeModal();
    render();
    toast("已新增并选中");
    return;
  }

  if (action === "confirmArchive") {
    const sessionId = el.dataset.session;
    const d = ensureArchiveDraft(sessionId);
    const c = d.contactId ? getContact(d.contactId) : null;
    if (!c) return toast("请选择联系人");
    // 写入时间轴（示意）
    c.timeline = c.timeline || [];
    c.timeline.unshift({ id: rid("t"), at: "刚刚", method: "归档", text: d.summary, kind: "chat" });
    c.lastContactAtLabel = "刚刚";

    // 更新联系人标签（单选类覆盖，多选类合并）
    const existing = new Set(c.tags || []);
    Object.entries(d.tagsSelected || {}).forEach(([cat, set]) => {
      if (!(set instanceof Set) || set.size === 0) return;
      const schema = state.tags.categories.find((x) => x.name === cat);
      if (!schema) return;
      if (!schema.multi) {
        Array.from(existing).forEach((k) => {
          if (k.startsWith(`${cat}:`)) existing.delete(k);
        });
      }
      Array.from(set).forEach((val) => existing.add(`${cat}:${val}`));
    });
    c.tags = Array.from(existing);

    // 待办（承诺）-> 提醒（有日期时）
    (d.commitments || []).forEach((cm) => {
      const item = (cm.item || "").trim();
      const due = (cm.dueAt || "").trim();
      if (!item || !due) return;
      const who = cm.owner === "them" ? "对方" : cm.owner === "both" ? "双方" : "我";
      const title = who === "我" ? item : `${who}：${item}`;
      state.reminders.push({
        id: rid("rem"),
        type: "followup",
        whoId: c.id,
        who: c.name,
        due,
        title,
        dueAt: `${due}T10:00`,
      });
    });

    // 移出收件箱
    state.inbox = state.inbox.filter((s) => s.id !== sessionId);
    toast(`已归档到「${c.name}」`);
    nav(`contact?id=${encodeURIComponent(c.id)}`);
    return;
  }

  if (action === "openWechatSyncInfo") return openWechatSyncInfo();
  if (action === "toggleWechatSync") {
    if (state.wechatTagSyncEnabled) {
      state.wechatTagSyncEnabled = false;
      render();
      toast("已关闭");
      return;
    }
    confirmEnableWechatSync();
    return;
  }
  if (action === "enableWechatSync") {
    state.wechatTagSyncEnabled = true;
    closeModal();
    render();
    toast("已开启");
    return;
  }

  if (action === "saveContact") {
    const id = el.dataset.id || "";
    toast(id ? "已保存" : "已创建");
    nav("contacts");
    return;
  }

  if (action === "saveReminder") {
    toast("已保存");
    nav("reminders");
    return;
  }

  if (action === "saveGift") {
    toast("已保存");
    nav(`contact?id=${encodeURIComponent(el.dataset.cid || "c2")}`);
    return;
  }

  if (action === "openDanger") return openDanger();
  if (action === "cancelHold") return cancelHoldVoice();
  if (action === "holdVoice") return startHoldVoice();
  if (action === "saveVoice") {
    const d = state.ui.voiceDraft;
    if (!d || !d.contactId) return toast("请选择联系人");
    const c = getContact(d.contactId);
    if (c) {
      c.timeline = c.timeline || [];
      c.timeline.unshift({ id: rid("t"), at: "刚刚", method: "语音速记", text: d.summary, kind: "voice" });
      c.lastContactAtLabel = "刚刚";
    }
    state.ui.voiceDraft = null;
    closeModal();
    toast("已保存到时间轴");
    render();
    return;
  }

  if (action === "wechatGuide") return wechatGuide(el.dataset.key || "");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Press-and-hold on desktop/mobile
document.addEventListener("mousedown", (e) => {
  const el = e.target.closest('[data-action="holdVoice"]');
  if (!el) return;
  startHoldVoice();
});
document.addEventListener("mouseup", () => endHoldVoice());
document.addEventListener("touchstart", (e) => {
  const el = e.target.closest('[data-action="holdVoice"]');
  if (!el) return;
  startHoldVoice();
});
document.addEventListener("touchend", () => endHoldVoice());

document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.dataset.role === "contactSearch") {
    nav(`contacts?q=${encodeURIComponent(el.value)}`);
    return;
  }
  if (el.dataset.role === "pickerSearch") {
    refreshPickerList(el.value);
    return;
  }
  if (el.dataset.action === "setOccurredAt") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    d.occurredAt = el.value;
    return;
  }
  if (el.dataset.action === "setLocation") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    d.location = el.value;
    return;
  }
  if (el.dataset.action === "setSummary") {
    const sessionId = el.dataset.session || "s1";
    const d = ensureArchiveDraft(sessionId);
    d.summary = el.value;
    return;
  }
});

// Toggle pills inside modals (new category / todo owner)
document.addEventListener("click", (e) => {
  const pill = e.target.closest(".pill");
  if (!pill) return;

  // Only handle pills inside modal forms (identified by data-role)
  if (pill.dataset.role === "newCatMulti") {
    $$('[data-role="newCatMulti"]').forEach((x) => x.setAttribute("aria-pressed", x === pill ? "true" : "false"));
    return;
  }
  if (pill.dataset.role === "cmOwner") {
    const i = pill.dataset.i || "";
    $$('[data-role="cmOwner"]').forEach((x) => {
      if ((x.dataset.i || "") !== i) return;
      x.setAttribute("aria-pressed", x === pill ? "true" : "false");
    });
    return;
  }
});

window.addEventListener("hashchange", render);
render();
