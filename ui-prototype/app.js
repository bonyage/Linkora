/* Minimal, dependency-free prototype router + UI behaviors.
   This is not the mini-program implementation; it's a visual spec you can open in any browser. */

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

function qs() {
  const raw = location.hash.replace(/^#/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  return { path: path || "home", params };
}

const state = {
  bound: true,
  bindCode: "RM-7K2P",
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
      last: "2 天前",
      level: "A",
      tags: ["关系:同事", "认识场合:峰会活动", "互动状态:同频", "兴趣爱好:投资"],
      searchKey: "张三",
      birthday: "03-12",
    },
    {
      id: "c2",
      name: "王总",
      note: "客户｜偏好周末沟通",
      last: "12 天前",
      level: "B",
      tags: ["关系:客户", "互动状态:点赞", "兴趣爱好:旅行"],
      searchKey: "王总",
      birthday: "",
    },
    {
      id: "c3",
      name: "小李",
      note: "朋友介绍｜上海",
      last: "48 天前",
      level: "C",
      tags: ["关系:亲友", "认识场合:朋友介绍", "互动状态:过客"],
      searchKey: "小李",
      birthday: "02-28",
    },
  ],
  inbox: [
    { id: "s1", n: 7, from: "企微助手 xx", time: "今天 09:12", status: "ready", preview: "预算 50 万… 2/20 前发报价" },
    { id: "s2", n: 3, from: "企微助手 xx", time: "昨天 20:41", status: "parsing", preview: "3/5 上海峰会… 介绍资源" },
  ],
  reminders: [
    { id: "r1", type: "followup", who: "张三", due: "今天 18:00", title: "发报价单（承诺）" },
    { id: "r2", type: "gift_return", who: "王总", due: "本周五", title: "回礼：红酒" },
    { id: "r3", type: "birthday", who: "小李", due: "2/28", title: "生日提醒" },
  ],
  gifts: [{ id: "g1", who: "王总", dir: "收到", item: "茶叶", when: "2/17", note: "年后拜访" }],
};

const ROUTES = {
  bind: {
    title: "绑定归档收件箱",
    sub: "把聊天逐条转发给企微助手",
    tab: null,
    render: renderBind,
  },
  home: { title: "首页", sub: "今日板", tab: "home", render: renderHome },
  inbox: { title: "收件箱", sub: "待归档会话", tab: "inbox", render: renderInbox },
  archive: { title: "确认归档", sub: "结构化入库", tab: "inbox", render: renderArchive },
  contacts: { title: "联系人", sub: "档案夹", tab: "contacts", render: renderContacts },
  contact: { title: "联系人详情", sub: "档案与时间轴", tab: "contacts", render: renderContact },
  "contact-edit": { title: "编辑联系人", sub: "档案字段", tab: "contacts", render: renderContactEdit },
  tags: { title: "标签设置", sub: "分类与枚举", tab: "settings", render: renderTags },
  reminders: { title: "提醒", sub: "跟进 / 回礼 / 生日", tab: "home", render: renderReminders },
  "reminder-edit": { title: "编辑提醒", sub: "时间与关联人", tab: "home", render: renderReminderEdit },
  "gift-edit": { title: "礼物往来", sub: "记录与回礼", tab: "contacts", render: renderGiftEdit },
  settings: { title: "设置", sub: "隐私与绑定", tab: "settings", render: renderSettings },
  privacy: { title: "隐私与数据", sub: "导出 / 删除", tab: "settings", render: renderPrivacy },
  "tag-edit": { title: "编辑分类", sub: "枚举值管理", tab: "settings", render: renderTagEdit },
};

function setHeader(route) {
  $("#pageTitle").textContent = route.title;
  $("#pageSub").textContent = route.sub;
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

function render() {
  const { path, params } = qs();
  const route = ROUTES[path] || ROUTES.home;

  setHeader(route);
  setTabActive(route.tab);
  $("#content").innerHTML = route.render(params);
  $("#content").focus({ preventScroll: true });
}

function renderBind() {
  const boundBadge = state.bound
    ? `<span class="stamp stamp--on" style="--r:-1.6deg">已绑定</span>`
    : `<span class="stamp stamp--sugg" style="--r:1.2deg">未绑定</span>`;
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
        <div class="hintline"><b>路径：</b>微信添加企微好友 xx → 发送绑定码 → 返回这里刷新</div>
      </div>

      <div class="card" style="--d:90ms">
        <div class="tabstrip" style="background: var(--brass)"></div>
        <div class="card__title">三步图解</div>
        <div class="list" style="margin-top:10px">
          <div class="row">
            <div class="row__main">
              <div class="row__title">1) 添加“xx”</div>
              <div class="row__sub">扫码/名片添加企业微信好友。</div>
            </div>
            <div class="row__right">收件箱</div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">2) 逐条转发</div>
              <div class="row__sub">多选消息 → 转发 → 选择“逐条转发”。</div>
            </div>
            <div class="row__right">可批量</div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">3) 点击确认归档</div>
              <div class="row__sub">xx 会发入口，进入“确认归档”。</div>
            </div>
            <div class="row__right">入库</div>
          </div>
        </div>
      </div>

      <div class="btnrow">
        <button class="btn btn--primary" data-action="refreshBind">我已完成绑定</button>
        <button class="btn" data-action="goto" data-to="home">先看看首页</button>
      </div>
    </div>
  `;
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

function renderHome() {
  const inboxCount = state.inbox.length;
  const bdayCount = state.contacts.filter((c) => c.birthday).length;
  const longNoContactCount = state.contacts.filter((c) => (c.last || "").includes("天前") && Number.parseInt(c.last, 10) >= 30).length;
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
              <div class="card__meta">否则收不到“待归档会话”。</div>
            </div>
            <button class="btn btn--danger" data-action="goto" data-to="bind">去绑定</button>
          </div>
        </div>
      ` : ""}

      ${moduleCard({ title: "待归档", count: String(inboxCount), meta: "企微逐条转发回流的会话", color: "var(--sky)", to: "inbox", d: 40 })}
      ${moduleCard({ title: "即将生日", count: String(bdayCount), meta: "有生日字段的联系人（示例）", color: "var(--brass)", to: "contacts", d: 80 })}
      ${moduleCard({ title: "久未联系", count: String(longNoContactCount), meta: "基于 last_contact_at 计算", color: "rgba(16,42,36,.72)", to: "contacts", d: 120 })}
      ${moduleCard({ title: "待跟进", count: String(followCount), meta: "来自 commitments / todos", color: "var(--good)", to: "reminders", d: 160 })}
      ${moduleCard({ title: "待回礼", count: String(giftCount), meta: "来自礼物往来提醒", color: "var(--stamp)", to: "reminders", d: 200 })}

      <div class="voiceDock">
        <div class="holdbtn" data-action="holdVoice" role="button" tabindex="0" aria-label="按住语音速记">
          <span class="holdbtn__dot" aria-hidden="true"></span>
          <span>按住说，自动结构化</span>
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
          <div class="card__title">收件箱未开启</div>
          <div class="card__meta" style="margin-top:6px">先完成“企微助手绑定”，再把聊天逐条转发给 xx。</div>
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
      const badge =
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
              ${badge}
              <div style="margin-top:8px">${htmlesc(s.time)}</div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="grid">
      <div class="hintline"><b>提示：</b>多选消息 → 转发 → 选企业微信好友“xx” → 逐条转发。可发送 <b>@联系人</b> 与 <b>#标签</b> 预填。</div>
      <div class="list">${items}</div>
    </div>
  `;
}

function renderArchive(params) {
  const id = params.get("id") || "s1";
  const session = state.inbox.find((s) => s.id === id) || state.inbox[0];
  const contact = state.contacts[0];

  const sugg = [
    { c: "关系", v: "同事", t: "sugg" },
    { c: "认识场合", v: "峰会活动", t: "sugg" },
    { c: "互动状态", v: "同频", t: "on" },
    { c: "重要级别", v: "A", t: "on" },
  ];

  function stamp(c, v, t, r) {
    const cls = t === "on" ? "stamp stamp--on" : t === "sugg" ? "stamp stamp--sugg" : "stamp";
    return `<span class="${cls}" style="--r:${r}deg">${htmlesc(c)}=${htmlesc(v)}</span>`;
  }

  const stamps = sugg.map((s, idx) => stamp(s.c, s.v, s.t, idx % 2 ? 1.8 : -1.4)).join("");

  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--sky)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">来自 xx 的 ${htmlesc(String(session.n))} 条转发</div>
            <div class="card__meta">建议先确认联系人，再检查结构化字段。</div>
          </div>
          <button class="btn" data-action="openContactPicker">选联系人</button>
        </div>
        <div class="hintline" style="margin-top:12px"><b>联系人：</b>${htmlesc(contact.name)}（候选 0.86）</div>
      </div>

      <div class="card" style="--d:90ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__title">发生时间与方式</div>
        <div class="field">
          <div class="label">发生时间（occurred_at）</div>
          <div class="selectlike" data-action="toast" data-toast="原型中不做时间选择器">
            <span>今天 09:12</span>
            <span class="selectlike__hint">修改 ›</span>
          </div>
        </div>
        <div class="field">
          <div class="label">沟通方式（contact_method）</div>
          <div class="seg" role="group" aria-label="沟通方式">
            <span class="pill" aria-pressed="true">微信聊天</span>
            <span class="pill" aria-pressed="false">当面</span>
            <span class="pill" aria-pressed="false">电话</span>
            <span class="pill" aria-pressed="false">其他</span>
          </div>
        </div>
      </div>

      <div class="card" style="--d:140ms">
        <span class="tabstrip" style="background: rgba(16,42,36,.72)"></span>
        <div class="card__title">结构化内容（可编辑）</div>
        <div class="field">
          <div class="label">Summary</div>
          <textarea class="textarea">对方预算约 50 万，想在 3/5 上海峰会前敲定合作；我承诺 2/20 前发报价。</textarea>
        </div>

        <div class="field">
          <div class="label">Facts（可复用画像）</div>
          <div class="stampwall">
            <span class="stamp stamp--on" style="--r:-1.4deg">预算=50万</span>
            <span class="stamp" style="--r:1.2deg">身份=BD</span>
            <span class="stamp" style="--r:-2.1deg">偏好=周末沟通</span>
          </div>
        </div>

        <div class="field">
          <div class="label">Events（时间地点明确）</div>
          <div class="hintline">3/5 上海 · xx 峰会（计划）</div>
        </div>

        <div class="field">
          <div class="label">Commitments（due_at + item + owner）</div>
          <div class="hintline"><b>我</b> 2/20 前发报价单</div>
          <div class="hintline"><b>对方</b> 3/1 前给反馈</div>
        </div>

        <div class="field">
          <div class="label">Todos（可生成提醒）</div>
          <div class="btnrow" style="margin-top:6px">
            <button class="btn" data-action="toast" data-toast="已生成提醒（原型）">一键生成提醒</button>
            <button class="btn" data-action="toast" data-toast="已添加待办（原型）">+ 待办</button>
          </div>
        </div>
      </div>

      <div class="card" style="--d:190ms">
        <span class="tabstrip" style="background: var(--stamp)"></span>
        <div class="card__title">标签建议（盖章式选择）</div>
        <div class="card__meta">建议项蓝色虚线；已选红色实线。</div>
        <div class="stampwall" style="margin-top:10px">${stamps}</div>
      </div>

      <div class="btnrow">
        <button class="btn btn--primary" data-action="toast" data-toast="确认入库（原型）">确认入库</button>
        <button class="btn" data-action="goto" data-to="inbox">稍后</button>
      </div>
    </div>
  `;
}

function renderContacts(params) {
  const q = (params.get("q") || "").trim();
  const list = state.contacts.filter((c) => !q || c.name.includes(q) || c.note.includes(q));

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
            <div class="row__right">最近：${htmlesc(c.last)}</div>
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
          <div class="label">输入姓名/备注</div>
          <input class="input" value="${htmlesc(q)}" placeholder="例如：张三 / 客户 / 峰会" data-role="contactSearch"/>
        </div>
      </div>

      <div class="list">${items || `<div class="hintline">没有匹配结果。</div>`}</div>

      <button class="fab" data-action="goto" data-to="contact-edit" aria-label="新建联系人">+</button>
    </div>
  `;
}

function renderContact(params) {
  const id = params.get("id") || "c1";
  const c = state.contacts.find((x) => x.id === id) || state.contacts[0];
  const stamps = c.tags
    .slice(0, 8)
    .map((t, i) => {
      const [cat, val] = t.split(":");
      const cls = cat === "互动状态" ? "stamp stamp--on" : "stamp";
      return `<span class="${cls}" style="--r:${i % 2 ? 1.8 : -1.4}deg">${htmlesc(cat)}=${htmlesc(val)}</span>`;
    })
    .join("");

  return `
    <div class="grid">
      <div class="card" style="--d:30ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__row">
          <div>
            <div class="card__title" style="font-size:18px">${htmlesc(c.name)}</div>
            <div class="card__meta">${htmlesc(c.note)} · 最近联系：${htmlesc(c.last)}</div>
          </div>
          <button class="btn" data-action="goto" data-to="contact-edit?id=${htmlesc(c.id)}">编辑</button>
        </div>
        <div class="stampwall" style="margin-top:12px">${stamps}</div>
      </div>

      <div class="card" style="--d:90ms">
        <span class="tabstrip" style="background: var(--good)"></span>
        <div class="card__title">快捷卡</div>
        <div class="list" style="margin-top:10px">
          <div class="row">
            <div class="row__main">
              <div class="row__title">生日</div>
              <div class="row__sub">${c.birthday ? `公历 ${htmlesc(c.birthday)}` : "未填写"}</div>
            </div>
            <div class="row__right"><button class="btn" data-action="toast" data-toast="原型中不做日期选择">编辑</button></div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">待办/提醒</div>
              <div class="row__sub">来自承诺与手动待办</div>
            </div>
            <div class="row__right"><button class="btn" data-action="goto" data-to="reminders">查看</button></div>
          </div>
          <div class="row">
            <div class="row__main">
              <div class="row__title">礼物往来</div>
              <div class="row__sub">用于回礼提醒</div>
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
          <button class="btn" data-action="toast" data-toast="原型：去语音速记请回首页">+ 记录</button>
        </div>
        <div class="hintline" style="margin-top:12px"><b>今天 09:12</b> · 微信聊天<br/>承诺：2/20 前发报价单；事件：3/5 上海峰会。</div>
        <div class="hintline"><b>昨天 21:30</b> · 语音速记<br/>提到：更偏好周末沟通；待办：本周五回礼。</div>
      </div>

      <div class="btnrow">
        <button class="btn btn--primary" data-action="wechatGuide" data-key="${htmlesc(c.searchKey)}">去微信联系</button>
        <button class="btn" data-action="toast" data-toast="已复制联系人关键词">复制关键词</button>
      </div>
    </div>
  `;
}

function renderContactEdit(params) {
  const id = params.get("id");
  const c = state.contacts.find((x) => x.id === id) || { name: "", note: "", searchKey: "", level: "B", tags: [] };
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__title">${id ? "编辑联系人" : "新建联系人"}</div>
        <div class="field">
          <div class="label">显示名</div>
          <input class="input" value="${htmlesc(c.name)}" placeholder="例如：张三 / 王总"/>
        </div>
        <div class="field">
          <div class="label">备注</div>
          <input class="input" value="${htmlesc(c.note)}" placeholder="例如：峰会认识｜BD"/>
        </div>
        <div class="field">
          <div class="label">微信搜索关键词（去微信联系用）</div>
          <input class="input" value="${htmlesc(c.searchKey)}" placeholder="例如：张三 / 微信备注"/>
        </div>
        <div class="field">
          <div class="label">重要级别</div>
          <div class="seg">
            ${["A","B","C"].map((x)=>`<span class="pill" aria-pressed="${x===c.level}">${x}</span>`).join("")}
          </div>
        </div>
        <div class="field">
          <div class="label">标签</div>
          <div class="hintline">原型不做完整标签选择器；实际应按分类折叠展示“印章墙”。</div>
        </div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="toast" data-toast="已保存（原型）">保存</button>
        <button class="btn" data-action="goto" data-to="contacts">取消</button>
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
              <div class="row__sub">${cat.multi ? "枚举（多选）" : "枚举（单选）"} · ${cat.options.length} 个值</div>
            </div>
            <div class="row__right">编辑 ›</div>
          </div>
        </div>
      `;
    })
    .join("");
  return `
    <div class="grid">
      <div class="hintline"><b>建议：</b>默认分类保持少而精；枚举值可禁用而不是删除，避免历史数据断裂。</div>
      <div class="list">${rows}</div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="toast" data-toast="原型不做新增分类">新增分类</button>
        <button class="btn" data-action="goto" data-to="settings">返回设置</button>
      </div>
    </div>
  `;
}

function renderTagEdit(params) {
  const id = params.get("id") || "scene";
  const cat = state.tags.categories.find((x) => x.id === id) || state.tags.categories[0];
  const opts = cat.options.map((o, i) => `<span class="stamp" style="--r:${i%2?1.8:-1.4}deg">${htmlesc(o)}</span>`).join("");
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">${htmlesc(cat.name)}</div>
            <div class="card__meta">${cat.multi ? "多选枚举" : "单选枚举"} · 原型展示为印章墙</div>
          </div>
          <button class="btn" data-action="toast" data-toast="原型不做排序/禁用">管理</button>
        </div>
        <div class="stampwall" style="margin-top:12px">${opts}</div>
        <div class="field">
          <div class="label">新增枚举值</div>
          <div class="btnrow">
            <button class="btn" data-action="toast" data-toast="已新增（原型）">+ 添加</button>
            <button class="btn" data-action="toast" data-toast="已禁用（原型）">禁用所选</button>
          </div>
        </div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="goto" data-to="tags">完成</button>
        <button class="btn" data-action="goto" data-to="settings">取消</button>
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
      <div class="hintline"><b>来源：</b>归档确认页的 commitments/todos 也可以一键生成提醒。</div>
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
  const r = state.reminders.find((x) => x.id === id) || { title: "", who: "", due: "明天 10:00", type: "followup" };
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--good)"></span>
        <div class="card__title">${id ? "编辑提醒" : "新增提醒"}</div>
        <div class="field">
          <div class="label">标题</div>
          <input class="input" value="${htmlesc(r.title)}" placeholder="例如：发报价单"/>
        </div>
        <div class="field">
          <div class="label">关联联系人</div>
          <div class="selectlike" data-action="openContactPicker">
            <span>${htmlesc(r.who || "请选择")}</span>
            <span class="selectlike__hint">选择 ›</span>
          </div>
        </div>
        <div class="field">
          <div class="label">到期时间</div>
          <div class="selectlike" data-action="toast" data-toast="原型不做日期选择器">
            <span>${htmlesc(r.due)}</span>
            <span class="selectlike__hint">修改 ›</span>
          </div>
        </div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="toast" data-toast="已保存（原型）">保存</button>
        <button class="btn" data-action="goto" data-to="reminders">取消</button>
      </div>
    </div>
  `;
}

function renderGiftEdit(params) {
  const cid = params.get("cid") || "c2";
  const c = state.contacts.find((x) => x.id === cid) || state.contacts[1];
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
            <span class="pill" aria-pressed="true">收到</span>
            <span class="pill" aria-pressed="false">送出</span>
          </div>
        </div>
        <div class="field">
          <div class="label">物品/金额</div>
          <input class="input" placeholder="例如：茶叶 / 200 元"/>
        </div>
        <div class="field">
          <div class="label">备注</div>
          <input class="input" placeholder="例如：年后拜访"/>
        </div>
        <div class="field">
          <div class="label">回礼提醒</div>
          <div class="selectlike" data-action="toast" data-toast="原型：已开启回礼提醒">
            <span>开启 · 本周五</span>
            <span class="selectlike__hint">设置 ›</span>
          </div>
        </div>
      </div>
      <div class="btnrow">
        <button class="btn btn--primary" data-action="toast" data-toast="已保存礼物记录（原型）">保存</button>
        <button class="btn" data-action="goto" data-to="contacts">取消</button>
      </div>
    </div>
  `;
}

function renderSettings() {
  return `
    <div class="grid">
      <div class="card" style="--d:40ms">
        <span class="tabstrip" style="background: var(--sky)"></span>
        <div class="card__row">
          <div>
            <div class="card__title">归档收件箱</div>
            <div class="card__meta">${state.bound ? "已绑定企微助手" : "未绑定"}</div>
          </div>
          <button class="btn ${state.bound ? "" : "btn--primary"}" data-action="goto" data-to="bind">${state.bound ? "查看" : "去绑定"}</button>
        </div>
        <div class="hintline"><b>原则：</b>只存你主动转发/录音的内容；不读取微信内部数据。</div>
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
        <div class="card__title">P0 可选：微信原生标签同步（高风险）</div>
        <div class="card__meta" style="margin-top:6px">需要 macOS PC 助手 UI 自动化。默认关闭。</div>
        <div class="btnrow" style="margin-top:12px">
          <button class="btn btn--danger" data-action="toast" data-toast="此页仅做风格占位">查看同步设置</button>
          <button class="btn" data-action="toast" data-toast="默认关闭">保持关闭</button>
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
        <div class="card__title">你上传什么，我们只存什么</div>
        <div class="card__meta" style="margin-top:6px">聊天逐条转发、语音速记、手动录入。不会读取微信内部列表与聊天原文。</div>
      </div>

      <div class="card" style="--d:100ms">
        <span class="tabstrip" style="background: var(--brass)"></span>
        <div class="card__title">数据操作</div>
        <div class="btnrow" style="margin-top:12px">
          <button class="btn btn--primary" data-action="toast" data-toast="导出完成（原型）">导出数据</button>
          <button class="btn btn--danger" data-action="openDanger">清空全部</button>
        </div>
        <div class="hintline"><b>注意：</b>清空不可恢复；真实产品需二次确认 + 冷静期。</div>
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

function openMenu() {
  const pages = Object.keys(ROUTES)
    .filter((k) => k !== "privacy")
    .map((k) => `<div class="card" style="--d:0ms" data-action="goto" data-to="${htmlesc(k)}" role="button" tabindex="0">
      <div class="row">
        <div class="row__main">
          <div class="row__title">${htmlesc(ROUTES[k].title)}</div>
          <div class="row__sub">#${htmlesc(k)}</div>
        </div>
        <div class="row__right">打开</div>
      </div>
    </div>`)
    .join("");
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">页面菜单（原型）</div>
        <button class="closeX" data-action="closeModal" aria-label="关闭">✕</button>
      </div>
      <div class="hintline"><b>说明：</b>此菜单仅用于快速预览所有页面样式。</div>
      <div class="list" style="margin-top:10px">${pages}</div>
    </div>
  `);
}

function openContactPicker() {
  const items = state.contacts
    .map(
      (c, i) => `
        <div class="card" style="--d:${i * 40}ms" data-action="pickContact" data-id="${htmlesc(c.id)}" role="button" tabindex="0">
          <div class="row">
            <div class="row__main">
              <div class="row__title">${htmlesc(c.name)}</div>
              <div class="row__sub">${htmlesc(c.note)}</div>
            </div>
            <div class="row__right">最近：${htmlesc(c.last)}</div>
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
      <div class="hintline"><b>提示：</b>真实实现应支持搜索、新建、以及“识别候选 0.86”。</div>
      <div class="list" style="margin-top:10px">${items}</div>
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
      <div class="hintline">此操作不可恢复。真实产品建议增加冷静期与二次验证。</div>
      <div class="btnrow" style="margin-top:12px">
        <button class="btn btn--danger" data-action="toast" data-toast="已清空（原型）">确认清空</button>
        <button class="btn" data-action="closeModal">取消</button>
      </div>
    </div>
  `);
}

let isHolding = false;
let holdTimer = null;
function startHoldVoice() {
  if (isHolding) return;
  isHolding = true;
  openModal(`
    <div class="sheet">
      <div class="sheet__top">
        <div class="sheet__title">录音中…</div>
        <button class="closeX" data-action="cancelHold" aria-label="取消">✕</button>
      </div>
      <div class="hintline"><b>按住说话</b> → 松开自动转写与结构化（原型演示）。</div>
      <div class="hintline" style="border-color: rgba(179,57,45,.25); background: rgba(179,57,45,.06)">
        <b style="color: var(--stamp)">●</b> 波形滚动中…
      </div>
    </div>
  `);
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => {
    if (!isHolding) return;
    toast("录音较长，松开即可自动转写");
  }, 1600);
}

function endHoldVoice() {
  if (!isHolding) return;
  isHolding = false;
  closeModal();
  toast("转写中…");
  setTimeout(() => {
    toast("识别到联系人候选：张三（0.86）");
    openContactPicker();
  }, 900);
}

function cancelHoldVoice() {
  isHolding = false;
  closeModal();
  toast("已取消录音");
}

function wechatGuide(key) {
  toast(`已复制“${key}”。请切回微信搜索粘贴进入聊天`);
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  if (action === "back") {
    history.back();
    return;
  }
  if (action === "menu") return openMenu();
  if (action === "closeModal") return closeModal();
  if (action === "openDanger") return openDanger();
  if (action === "cancelHold") return cancelHoldVoice();

  if (action === "toast") return toast(el.dataset.toast || "OK");
  if (action === "copy") return toast(`已复制：${el.dataset.copy || ""}`);
  if (action === "goto") return nav(el.dataset.to || "home");
  if (action === "refreshBind") return toast("绑定状态已刷新（原型）");
  if (action === "openContactPicker") return openContactPicker();
  if (action === "pickContact") {
    closeModal();
    toast("已选择联系人（原型）");
    return;
  }
  if (action === "wechatGuide") return wechatGuide(el.dataset.key || "");

  if (action === "holdVoice") {
    startHoldVoice();
    return;
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Simulate "hold to record" on desktop.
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
  }
});

window.addEventListener("hashchange", render);
render();

