// Pennywise: vanilla JS income & expense tracker.
// Money is stored as a number rounded to 2 decimals; totals are summed in paise (integers) to avoid float drift.
const STORAGE_KEY = "pennywise.transactions.v1";
const THEME_KEY = "pennywise.theme";
const BUDGET_KEY = "pennywise.budget.v1";
const CATEGORIES = ["Food", "Transport", "Education", "Shopping", "Entertainment", "Bills", "Health", "Personal", "Salary", "Allowance", "Other"];
const TYPES = ["income", "expense"];

let transactions = [];
let monthlyLimit = null;
let editingId = null;
let activeFilter = "all";
let searchQuery = "";
let lastAddedId = null;
let ui = {};

const animatedValues = { balance: 0, income: 0, expenses: 0 };
const animFrames = {};
let hasRenderedOnce = false;

const currencyFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const compactFmt = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const shortMonthFmt = new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" });

const CATEGORY_STYLES = {
  Food:          { color: "#FF6B6B", bg: "rgba(255, 107, 107, 0.15)", fg: "#D93B42" },
  Transport:     { color: "#35D6C5", bg: "rgba(53, 214, 197, 0.16)",  fg: "#0A8478" },
  Education:     { color: "#7657FF", bg: "rgba(118, 87, 255, 0.15)",  fg: "#5C3CF5" },
  Shopping:      { color: "#FF8E53", bg: "rgba(255, 142, 83, 0.16)",  fg: "#C8561A" },
  Entertainment: { color: "#FFD166", bg: "rgba(255, 209, 102, 0.24)", fg: "#9C6A00" },
  Bills:         { color: "#5E8BFF", bg: "rgba(94, 139, 255, 0.15)",  fg: "#315EE0" },
  Health:        { color: "#2EC4B6", bg: "rgba(46, 196, 182, 0.16)",  fg: "#0C8277" },
  Personal:      { color: "#A78BFA", bg: "rgba(167, 139, 250, 0.18)", fg: "#6D4CE0" },
  Salary:        { color: "#35D6C5", bg: "rgba(53, 214, 197, 0.18)",  fg: "#0A8478" },
  Allowance:     { color: "#4ADE80", bg: "rgba(74, 222, 128, 0.17)",  fg: "#15803D" },
  Other:         { color: "#8E93BA", bg: "rgba(142, 147, 186, 0.17)", fg: "#4B4F6D" }
};

const CATEGORY_PATHS = {
  Food: ["M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2", "M7 2v20", "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"],
  Transport: ["M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2", "M7 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0", "M9 17h6", "M15 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0"],
  Education: ["M22 10v6M2 10l10-5 10 5-10 5z", "M6 12v5c3 3 9 3 12 0v-5"],
  Shopping: ["M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z", "M3 6h18", "M16 10a4 4 0 0 1-8 0"],
  Entertainment: ["M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z", "M13 5v2M13 17v2M13 11v2"],
  Bills: ["M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z", "M8 7h8M8 12h8M8 17h5"],
  Health: ["M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"],
  Personal: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
  Salary: ["M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"],
  Allowance: ["M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1", "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"],
  Other: ["M12 2 2 7l10 5 10-5-10-5Z", "M2 17l10 5 10-5", "M2 12l10 5 10-5"]
};

const ACTION_PATHS = {
  edit: ["M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z", "m15 5 4 4"],
  delete: ["M3 6h18", "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"]
};

/* ---------- helpers ---------- */
const formatCurrency = (amount) => currencyFmt.format(amount);

function formatDate(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return dateFmt.format(new Date(y, m - 1, d));
}

function formatMonthKey(ym) {
  const [y, m] = ym.split("-").map(Number);
  return shortMonthFmt.format(new Date(y, m - 1, 1));
}

function todayString() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

function generateId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const toPaise = (amount) => Math.round(amount * 100);

function prefersReducedMotion() {
  return typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  return node;
}

function createSvgIcon(paths, size = 16) {
  const svg = svgEl("svg", {
    width: size, height: size, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", "stroke-width": 1.95,
    "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true"
  });
  paths.forEach((d) => svg.append(svgEl("path", { d })));
  return svg;
}

function animateCounter(key, el, target) {
  if (animFrames[key]) cancelAnimationFrame(animFrames[key]);
  const start = hasRenderedOnce ? animatedValues[key] : 0;
  if (prefersReducedMotion() || Math.abs(target - start) < 0.01) {
    animatedValues[key] = target;
    el.textContent = formatCurrency(target);
    return;
  }
  const duration = 420;
  const startTime = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = start + (target - start) * eased;
    animatedValues[key] = val;
    el.textContent = formatCurrency(val);
    if (t < 1) {
      animFrames[key] = requestAnimationFrame(frame);
    } else {
      animatedValues[key] = target;
      el.textContent = formatCurrency(target);
      animFrames[key] = null;
    }
  }
  animFrames[key] = requestAnimationFrame(frame);
}

/* ---------- storage ---------- */
function isValidStored(t) {
  return t && typeof t.id === "string" && typeof t.description === "string" &&
    Number.isFinite(t.amount) && t.amount > 0 && TYPES.includes(t.type) &&
    CATEGORIES.includes(t.category) && isValidDate(t.date);
}

function loadTransactions() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(isValidStored) : [];
  } catch (err) {
    console.warn("Could not read saved transactions:", err);
    return [];
  }
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch (err) {
    console.warn("Could not save transactions:", err);
    announce("Could not save to this browser. Your changes will be lost on reload.");
    return false;
  }
}

function loadMonthlyLimit() {
  try {
    const raw = localStorage.getItem(BUDGET_KEY);
    const num = Number(raw);
    return raw && Number.isFinite(num) && num > 0 ? num : null;
  } catch {
    return null;
  }
}

function saveMonthlyLimit(val) {
  monthlyLimit = val;
  try {
    if (val && val > 0) localStorage.setItem(BUDGET_KEY, String(val));
    else localStorage.removeItem(BUDGET_KEY);
  } catch { /* ignore */ }
}

/* ---------- calculations ---------- */
function calculateSummary(items) {
  const sum = (type) => items.filter((t) => t.type === type).reduce((acc, t) => acc + toPaise(t.amount), 0);
  const income = sum("income");
  const expenses = sum("expense");
  return { income: income / 100, expenses: expenses / 100, balance: (income - expenses) / 100 };
}

function sortedCopy(items) {
  return [...items].sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || "").localeCompare(a.createdAt || ""));
}

function chronoCopy(items) {
  return [...items].sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt || "").localeCompare(b.createdAt || ""));
}

function getVisibleTransactions() {
  const q = searchQuery.trim().toLowerCase();
  return sortedCopy(transactions).filter((t) =>
    (activeFilter === "all" || t.type === activeFilter) &&
    (t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)));
}

/* ---------- validation ---------- */
function validateTransaction(data) {
  const errors = {};
  const description = String(data.description ?? "").trim();
  if (!description) errors.description = "Enter a description.";
  else if (description.length > 60) errors.description = "Keep the description to 60 characters or fewer.";

  const raw = String(data.amount ?? "").trim();
  const amount = Number(raw);
  if (!raw) errors.amount = "Enter an amount.";
  else if (!Number.isFinite(amount) || amount <= 0 || toPaise(amount) <= 0) errors.amount = "Enter an amount greater than zero.";
  else if (amount > 1e9) errors.amount = "Enter an amount below 1,000,000,000.";

  if (!TYPES.includes(data.type)) errors.type = "Choose income or expense.";
  if (!CATEGORIES.includes(data.category)) errors.category = "Choose a category.";
  if (!data.date) errors.date = "Choose a date.";
  else if (!isValidDate(data.date)) errors.date = "Enter a valid date.";

  const clean = { description, amount: Math.round(amount * 100) / 100, type: data.type, category: data.category, date: data.date };
  return { errors, clean };
}

/* ---------- state changes ---------- */
function addTransaction(data) {
  const item = { id: generateId(), ...data, createdAt: new Date().toISOString() };
  transactions = [...transactions, item];
  lastAddedId = item.id;
  saveTransactions();
}

function updateTransaction(id, data) {
  transactions = transactions.map((t) => (t.id === id ? { ...t, ...data } : t));
  saveTransactions();
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  if (editingId === id) stopEditing();
  saveTransactions();
}

/* ---------- rendering ---------- */
function announce(message) {
  ui.status.textContent = "";
  setTimeout(() => { ui.status.textContent = message; }, 30);
}

function renderSparkline(balance) {
  const svg = ui.sparkline;
  svg.replaceChildren();
  const w = 360;
  const h = 52;
  const padY = 8;

  const defs = svgEl("defs");
  const strokeGrad = svgEl("linearGradient", { id: "sparkStroke", x1: "0%", y1: "0%", x2: "100%", y2: "0%" });
  strokeGrad.append(
    svgEl("stop", { offset: "0%", "stop-color": "#7657FF" }),
    svgEl("stop", { offset: "100%", "stop-color": balance >= 0 ? "#35D6C5" : "#FF6B6B" })
  );
  const fillGrad = svgEl("linearGradient", { id: "sparkFill", x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
  fillGrad.append(
    svgEl("stop", { offset: "0%", "stop-color": balance >= 0 ? "#35D6C5" : "#FF6B6B", "stop-opacity": "0.28" }),
    svgEl("stop", { offset: "100%", "stop-color": "#7657FF", "stop-opacity": "0" })
  );
  defs.append(strokeGrad, fillGrad);
  svg.append(defs);

  const ordered = chronoCopy(transactions);
  if (!ordered.length) {
    svg.append(svgEl("line", {
      x1: 0, y1: h / 2, x2: w, y2: h / 2,
      stroke: "rgba(255,255,255,0.18)", "stroke-width": 1.6, "stroke-dasharray": "4 5"
    }));
    ui.sparklineRange.textContent = "Awaiting entries";
    return;
  }

  let running = 0;
  const series = [0];
  ordered.forEach((t) => {
    running += (t.type === "income" ? 1 : -1) * toPaise(t.amount);
    series.push(running / 100);
  });

  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const coords = series.map((val, i) => {
    const x = (i / Math.max(1, series.length - 1)) * w;
    const y = h - padY - ((val - min) / span) * (h - padY * 2);
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });

  const lineD = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
  const areaD = `${lineD} L${w} ${h} L0 ${h} Z`;

  svg.append(svgEl("path", { d: areaD, fill: "url(#sparkFill)" }));
  const path = svgEl("path", {
    d: lineD, fill: "none", stroke: "url(#sparkStroke)",
    "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round",
    class: "sparkline-path"
  });
  svg.append(path);

  const last = coords[coords.length - 1];
  svg.append(
    svgEl("circle", { cx: last[0], cy: last[1], r: 5.5, fill: balance >= 0 ? "#35D6C5" : "#FF6B6B", opacity: "0.28" }),
    svgEl("circle", { cx: last[0], cy: last[1], r: 3, fill: "#FFFFFF" })
  );

  ui.sparklineRange.textContent = `${ordered.length} ${ordered.length === 1 ? "step" : "steps"}`;
}

function renderSummary() {
  const { income, expenses, balance } = calculateSummary(transactions);
  animateCounter("balance", ui.balance, balance);
  animateCounter("income", ui.income, income);
  animateCounter("expenses", ui.expenses, expenses);

  const incCount = transactions.filter((t) => t.type === "income").length;
  const expCount = transactions.filter((t) => t.type === "expense").length;
  ui.incomeShare.textContent = `${incCount} ${incCount === 1 ? "entry" : "entries"}`;
  ui.expenseShare.textContent = `${expCount} ${expCount === 1 ? "entry" : "entries"}`;

  const savingsPct = income > 0 ? Math.max(0, Math.min(100, Math.round((balance / income) * 100))) : 0;
  ui.savingsPill.textContent = income > 0 ? `${savingsPct}% retained` : "0% retained";
  ui.savingsPctLabel.textContent = `${savingsPct}%`;
  ui.savingsFill.style.setProperty("--progress", String(savingsPct / 100));
  ui.savingsProgressbar.setAttribute("aria-valuenow", String(savingsPct));

  // Monthly outflow vs custom monthly limit or total income
  const nowMonth = todayString().slice(0, 7);
  const currentMonthExpenses = transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(nowMonth))
    .reduce((acc, t) => acc + toPaise(t.amount), 0) / 100;

  if (monthlyLimit && monthlyLimit > 0) {
    const usedPct = Math.min(100, Math.round((currentMonthExpenses / monthlyLimit) * 100));
    ui.budgetLabel.textContent = `This Month vs. ${formatCurrency(monthlyLimit)}`;
    ui.budgetValLabel.textContent = `${usedPct}%`;
    ui.budgetFill.style.setProperty("--progress", String(usedPct / 100));
    ui.budgetProgressbar.setAttribute("aria-valuenow", String(usedPct));
    ui.budgetEditBtn.textContent = "Edit";
  } else {
    const ratioPct = income > 0 ? Math.min(100, Math.round((expenses / income) * 100)) : (expenses > 0 ? 100 : 0);
    ui.budgetLabel.textContent = "Outflow vs. Total Income";
    ui.budgetValLabel.textContent = `${ratioPct}%`;
    ui.budgetFill.style.setProperty("--progress", String(ratioPct / 100));
    ui.budgetProgressbar.setAttribute("aria-valuenow", String(ratioPct));
    ui.budgetEditBtn.textContent = "Set limit";
  }

  if (transactions.length === 0) {
    ui.overviewPeriod.textContent = "Personal Cashflow";
    ui.summaryNote.textContent = "Add your first transaction to unlock live cashflow visuals.";
  } else {
    const dates = transactions.map((t) => t.date).sort();
    ui.overviewPeriod.textContent = dates[0] === dates[dates.length - 1]
      ? formatDate(dates[0])
      : `${formatDate(dates[0])} – ${formatDate(dates[dates.length - 1])}`;
    ui.summaryNote.textContent = balance >= 0
      ? `Healthy surplus across ${transactions.length} recorded ${transactions.length === 1 ? "entry" : "entries"}.`
      : `Outflows exceed inflows by ${formatCurrency(Math.abs(balance))}.`;
  }

  ui.exportBtn.classList.toggle("is-muted", transactions.length === 0);
  ui.exportBtn.setAttribute("aria-disabled", String(transactions.length === 0));

  renderSparkline(balance);
  hasRenderedOnce = true;
}

function buildTransactionItem(t) {
  const sign = t.type === "income" ? "+" : "−";
  const li = createEl("li", `tx ${t.type}${t.id === lastAddedId ? " is-new" : ""}`);
  li.dataset.id = t.id;

  const style = CATEGORY_STYLES[t.category] || CATEGORY_STYLES.Other;
  const iconWrap = createEl("span", "tx-icon");
  iconWrap.style.background = style.bg;
  iconWrap.style.color = document.documentElement.dataset.theme === "dark" ? style.color : style.fg;
  iconWrap.append(createSvgIcon(CATEGORY_PATHS[t.category] || CATEGORY_PATHS.Other, 17));

  const main = createEl("div", "tx-main");
  main.append(createEl("span", "tx-desc", t.description));
  const meta = createEl("span", "tx-meta");
  const cat = createEl("span", "tx-cat", t.category);
  const dot = createEl("span", "", "·");
  dot.setAttribute("aria-hidden", "true");
  const time = createEl("time", "", formatDate(t.date));
  time.dateTime = t.date;
  meta.append(cat, dot, time);
  main.append(meta);

  const amountBox = createEl("div", "tx-amount");
  amountBox.append(
    createEl("span", "amt", `${sign}${formatCurrency(t.amount)}`),
    createEl("span", "badge", t.type === "income" ? "Income" : "Expense")
  );

  const actions = createEl("div", "tx-actions");
  [["edit", "Edit"], ["delete", "Delete"]].forEach(([action, label]) => {
    const b = createEl("button", "tx-action-btn");
    b.type = "button";
    b.dataset.action = action;
    b.setAttribute("aria-label", `${label} ${t.description}`);
    b.title = label;
    b.append(createSvgIcon(ACTION_PATHS[action], 15));
    actions.append(b);
  });

  li.append(iconWrap, main, amountBox, actions);
  return li;
}

function renderTransactions() {
  const visible = getVisibleTransactions();
  ui.list.replaceChildren(...visible.map(buildTransactionItem));

  const total = transactions.length;
  const shown = visible.length;
  const isFiltered = activeFilter !== "all" || searchQuery.trim().length > 0;
  ui.historyCount.textContent = isFiltered
    ? `${shown} of ${total}`
    : `${total} ${total === 1 ? "entry" : "entries"}`;

  ui.empty.hidden = visible.length > 0;
  if (!visible.length) {
    const none = transactions.length === 0;
    ui.emptyTitle.textContent = none ? "No transactions yet" : "No matching transactions";
    ui.emptyText.textContent = none
      ? "Log your first credit or expense to watch your charts, balance curve, and ledger come alive."
      : "Try another keyword or clear your active filter.";
    ui.emptyAction.hidden = !none;
    ui.emptyClear.hidden = none;
  }
  lastAddedId = null;
}

function renderBreakdown() {
  const totals = {};
  let totalExpensePaise = 0;
  transactions.filter((t) => t.type === "expense").forEach((t) => {
    const p = toPaise(t.amount);
    totals[t.category] = (totals[t.category] || 0) + p;
    totalExpensePaise += p;
  });

  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const hasRows = rows.length > 0;
  ui.donutContent.hidden = !hasRows;
  ui.donutEmpty.hidden = hasRows;
  ui.breakdownTotal.textContent = formatCurrency(totalExpensePaise / 100);

  if (!hasRows) {
    ui.donutSvg.replaceChildren();
    ui.breakdown.replaceChildren();
    return;
  }

  const max = rows[0][1];
  const r = 74;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  const setCenter = (label, amount, pctText) => {
    ui.donutCenterLabel.textContent = label;
    ui.donutCenterValue.textContent = amount;
    ui.donutCenterPct.textContent = pctText;
  };
  setCenter("Total Spent", formatCurrency(totalExpensePaise / 100), `${rows.length} ${rows.length === 1 ? "category" : "categories"}`);

  const segs = [];
  const listItems = [];

  ui.donutSvg.replaceChildren();
  ui.donutSvg.append(svgEl("circle", {
    cx: 100, cy: 100, r, fill: "none",
    stroke: "var(--surface-subtle)", "stroke-width": 22
  }));

  rows.forEach(([cat, paise]) => {
    const style = CATEGORY_STYLES[cat] || CATEGORY_STYLES.Other;
    const frac = paise / totalExpensePaise;
    const len = frac * circ;
    const gap = rows.length > 1 ? Math.min(4, len * 0.15) : 0;
    const dashLen = Math.max(2, len - gap);
    const pct = Math.round(frac * 100);

    const seg = svgEl("circle", {
      cx: 100, cy: 100, r,
      class: "donut-seg",
      stroke: style.color,
      "stroke-width": 22,
      "stroke-dasharray": `${dashLen} ${circ}`,
      "stroke-dashoffset": prefersReducedMotion() ? -offset : circ,
      tabindex: "0",
      "aria-label": `${cat}: ${formatCurrency(paise / 100)} (${pct}%)`
    });
    const targetOffset = -offset;
    if (!prefersReducedMotion()) {
      requestAnimationFrame(() => {
        seg.setAttribute("stroke-dashoffset", String(targetOffset));
      });
    }
    offset += len;
    ui.donutSvg.append(seg);
    segs.push(seg);

    // Legend bar row
    const li = createEl("li");
    li.tabIndex = 0;
    const swatch = createEl("span", "breakdown-dot");
    swatch.style.background = style.color;

    const meta = createEl("div", "breakdown-meta");
    const top = createEl("div", "breakdown-top");
    top.append(createEl("span", "breakdown-cat", cat), createEl("span", "breakdown-pct", `${pct}%`));
    const track = createEl("span", "bar-track");
    const fill = createEl("span", "bar-fill");
    fill.style.background = style.color;
    fill.style.setProperty("--progress", String(Math.round((paise / max) * 100) / 100));
    track.append(fill);
    meta.append(top, track);

    li.append(swatch, meta, createEl("span", "v", formatCurrency(paise / 100)));
    listItems.push(li);

    const activate = () => {
      segs.forEach((s, idx) => {
        s.classList.toggle("is-active", idx === segs.indexOf(seg));
        s.classList.toggle("is-dimmed", idx !== segs.indexOf(seg));
      });
      listItems.forEach((item, idx) => item.classList.toggle("is-active", idx === segs.indexOf(seg)));
      setCenter(cat, formatCurrency(paise / 100), `${pct}% of spend`);
    };
    const reset = () => {
      segs.forEach((s) => s.classList.remove("is-active", "is-dimmed"));
      listItems.forEach((item) => item.classList.remove("is-active"));
      setCenter("Total Spent", formatCurrency(totalExpensePaise / 100), `${rows.length} ${rows.length === 1 ? "category" : "categories"}`);
    };

    [seg, li].forEach((node) => {
      node.addEventListener("mouseenter", activate);
      node.addEventListener("focus", activate);
      node.addEventListener("mouseleave", reset);
      node.addEventListener("blur", reset);
    });
  });

  ui.breakdown.replaceChildren(...listItems);
  const barFills = [...ui.breakdown.querySelectorAll(".bar-fill")];
  if (prefersReducedMotion()) {
    barFills.forEach((fill) => fill.classList.add("is-ready"));
  } else {
    requestAnimationFrame(() => barFills.forEach((fill) => fill.classList.add("is-ready")));
  }
}

function renderMonthlyChart() {
  const byMonth = {};
  transactions.forEach((t) => {
    const ym = t.date.slice(0, 7);
    if (!byMonth[ym]) byMonth[ym] = { income: 0, expense: 0 };
    byMonth[ym][t.type] += toPaise(t.amount);
  });

  const months = Object.keys(byMonth).sort().slice(-6);
  const hasData = months.length > 0;
  ui.monthlyChartWrap.hidden = !hasData;
  ui.monthlyEmpty.hidden = hasData;
  ui.monthlyTooltip.hidden = true;

  if (!hasData) {
    ui.monthlySvg.replaceChildren();
    return;
  }

  const svg = ui.monthlySvg;
  svg.replaceChildren();

  const W = 380;
  const H = 195;
  const padL = 46;
  const padR = 12;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxPaise = Math.max(
    100,
    ...months.map((m) => Math.max(byMonth[m].income, byMonth[m].expense))
  );

  // Horizontal reference gridlines
  [0, 0.5, 1].forEach((ratio) => {
    const y = padT + plotH * (1 - ratio);
    svg.append(svgEl("line", {
      x1: padL, y1: y, x2: W - padR, y2: y,
      stroke: "var(--border)", "stroke-width": 1,
      "stroke-dasharray": ratio === 0 ? "none" : "3 4"
    }));
    const labelVal = (maxPaise * ratio) / 100;
    const lbl = svgEl("text", {
      x: padL - 7, y: y + 4,
      "text-anchor": "end", fill: "var(--muted)",
      "font-family": "var(--mono)", "font-size": 11
    });
    lbl.textContent = ratio === 0 ? "₹0" : `₹${compactFmt.format(labelVal)}`;
    svg.append(lbl);
  });

  const groupW = plotW / months.length;
  const barW = Math.min(20, Math.max(9, groupW * 0.28));
  const gap = 4;

  months.forEach((ym, i) => {
    const data = byMonth[ym];
    const cx = padL + groupW * (i + 0.5);
    const incH = Math.max(data.income > 0 ? 4 : 0, (data.income / maxPaise) * plotH);
    const expH = Math.max(data.expense > 0 ? 4 : 0, (data.expense / maxPaise) * plotH);

    const g = svgEl("g", { tabindex: "0", role: "group", "aria-label": `${formatMonthKey(ym)}: Income ${formatCurrency(data.income / 100)}, Expenses ${formatCurrency(data.expense / 100)}` });

    const hit = svgEl("rect", {
      x: padL + groupW * i + 2, y: padT,
      width: Math.max(10, groupW - 4), height: plotH + padB,
      fill: "transparent", rx: 8
    });
    g.append(hit);

    if (incH > 0) {
      const incRect = svgEl("rect", {
        x: cx - barW - gap / 2, y: padT + plotH - incH,
        width: barW, height: incH, rx: 5,
        fill: "#35D6C5", class: "monthly-bar"
      });
      incRect.style.animationDelay = `${i * 55}ms`;
      g.append(incRect);
    }

    if (expH > 0) {
      const expRect = svgEl("rect", {
        x: cx + gap / 2, y: padT + plotH - expH,
        width: barW, height: expH, rx: 5,
        fill: "#FF6B6B", class: "monthly-bar"
      });
      expRect.style.animationDelay = `${i * 55 + 35}ms`;
      g.append(expRect);
    }

    const label = svgEl("text", {
      x: cx, y: H - 10,
      "text-anchor": "middle", fill: "var(--text-secondary)",
      "font-family": "var(--mono)", "font-size": 11.5, "font-weight": 600
    });
    label.textContent = formatMonthKey(ym);
    g.append(label);

    const showTip = () => {
      ui.monthlyTooltip.textContent = `${formatMonthKey(ym)} · In ${formatCurrency(data.income / 100)} · Out ${formatCurrency(data.expense / 100)}`;
      ui.monthlyTooltip.hidden = false;
    };
    const hideTip = () => { ui.monthlyTooltip.hidden = true; };

    g.addEventListener("mouseenter", showTip);
    g.addEventListener("focus", showTip);
    g.addEventListener("mouseleave", hideTip);
    g.addEventListener("blur", hideTip);

    svg.append(g);
  });
}

function renderApp() {
  renderSummary();
  renderTransactions();
  renderBreakdown();
  renderMonthlyChart();
}

/* ---------- form ---------- */
const FIELDS = ["description", "amount", "type", "category", "date"];

function syncTypeSwitch() {
  const current = ui.form.elements.type.value;
  ui.typeSegBtns.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.type === current));
  });
  ui.amountWrap.dataset.type = current;
}

function syncCategoryPreview() {
  const cat = ui.form.elements.category.value || "Food";
  const style = CATEGORY_STYLES[cat] || CATEGORY_STYLES.Other;
  ui.formCatPreview.style.background = style.bg;
  ui.formCatPreview.style.color = document.documentElement.dataset.theme === "dark" ? style.color : style.fg;
  ui.formCatPreview.replaceChildren(createSvgIcon(CATEGORY_PATHS[cat] || CATEGORY_PATHS.Other, 14));
}

function updateDescCount() {
  ui.descCount.textContent = `${ui.form.elements.description.value.length}/60`;
}

function showErrors(errors) {
  FIELDS.forEach((name) => {
    const input = ui.form.elements[name];
    const msg = document.getElementById(`${name}-error`);
    msg.textContent = errors[name] || "";
    if (errors[name]) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  });
}

function resetForm() {
  ui.form.reset();
  ui.form.elements.date.value = todayString();
  showErrors({});
  syncTypeSwitch();
  syncCategoryPreview();
  updateDescCount();
}

function startEditing(id) {
  const t = transactions.find((x) => x.id === id);
  if (!t) return;
  editingId = id;
  FIELDS.forEach((name) => { ui.form.elements[name].value = t[name]; });
  showErrors({});
  syncTypeSwitch();
  syncCategoryPreview();
  updateDescCount();
  ui.entrySection.classList.add("is-editing");
  ui.editingPill.hidden = false;
  ui.formTitle.textContent = "Edit Transaction";
  ui.entrySub.textContent = "Update fields and save your changes.";
  ui.submitLabel.textContent = "Save changes";
  ui.cancelBtn.hidden = false;
  ui.form.elements.description.focus();
  ui.entrySection.scrollIntoView({ block: "nearest" });
}

function stopEditing() {
  editingId = null;
  ui.entrySection.classList.remove("is-editing");
  ui.editingPill.hidden = true;
  ui.formTitle.textContent = "New Transaction";
  ui.entrySub.textContent = "Capture income or spending in seconds.";
  ui.submitLabel.textContent = "Add transaction";
  ui.cancelBtn.hidden = true;
  resetForm();
}

function handleFormSubmit(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(ui.form));
  const { errors, clean } = validateTransaction(data);
  showErrors(errors);
  const firstBad = FIELDS.find((n) => errors[n]);
  if (firstBad) {
    if (firstBad === "type") ui.typeSegBtns[0].focus();
    else ui.form.elements[firstBad].focus();
    announce("The form has errors. Fix them and try again.");
    return;
  }
  if (editingId) {
    updateTransaction(editingId, clean);
    stopEditing();
    announce("Changes saved.");
  } else {
    addTransaction(clean);
    resetForm();
    announce("Transaction added.");
    ui.form.elements.description.focus();
  }
  renderApp();
}

function handleTransactionListClick(event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;
  const li = btn.closest("li[data-id]");
  const id = li.dataset.id;
  if (btn.dataset.action === "edit") startEditing(id);
  if (btn.dataset.action === "delete") {
    const t = transactions.find((x) => x.id === id);
    if (!t || !window.confirm(`Delete "${t.description}"? This cannot be undone.`)) return;
    if (prefersReducedMotion()) {
      deleteTransaction(id);
      renderApp();
      announce("Transaction deleted.");
    } else {
      li.classList.add("is-leaving");
      setTimeout(() => {
        deleteTransaction(id);
        renderApp();
        announce("Transaction deleted.");
      }, 180);
    }
  }
}

/* ---------- export, theme, filters ---------- */
function csvCell(value) {
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // blocks spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
}

function exportCsv() {
  if (!transactions.length) { announce("Nothing to export yet."); return; }
  const rows = [["Date", "Description", "Type", "Category", "Amount"],
    ...sortedCopy(transactions).map((t) => [t.date, t.description, t.type, t.category, t.amount.toFixed(2)])];
  const blob = new Blob([rows.map((r) => r.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = createEl("a");
  a.href = url;
  a.download = "pennywise-transactions.csv";
  a.click();
  URL.revokeObjectURL(url);
  announce("CSV exported.");
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const next = theme === "dark" ? "light" : "dark";
  ui.themeLabel.textContent = next === "dark" ? "Dark" : "Light";
  ui.themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
  if (ui.form) {
    syncCategoryPreview();
    if (hasRenderedOnce) renderTransactions();
  }
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (err) { /* storage unavailable */ }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
}

function setFilter(filter) {
  activeFilter = filter;
  ui.chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === filter)));
  renderTransactions();
}

function clearSearchAndFilters() {
  searchQuery = "";
  ui.searchInput.value = "";
  ui.searchClear.hidden = true;
  setFilter("all");
}

/* ---------- init ---------- */
function init() {
  const $ = (id) => document.getElementById(id);
  ui = {
    form: $("tx-form"), formTitle: $("form-title"), entrySection: $("entry-section"),
    entrySub: $("entry-sub"), editingPill: $("editing-pill"),
    submitBtn: $("submit-btn"), submitLabel: $("submit-btn").querySelector(".btn-label"),
    cancelBtn: $("cancel-btn"), descCount: $("desc-count"),
    amountWrap: $("amount-wrap"), formCatPreview: $("form-cat-preview"),
    typeSegBtns: [...document.querySelectorAll(".type-seg-btn")],
    list: $("tx-list"), empty: $("empty-state"), emptyTitle: $("empty-title"),
    emptyText: $("empty-text"), emptyAction: $("empty-action"), emptyClear: $("empty-clear"),
    balance: $("balance"), income: $("income"), expenses: $("expenses"), status: $("status"),
    summaryNote: $("summary-note"), overviewPeriod: $("overview-period"),
    incomeShare: $("income-share"), expenseShare: $("expense-share"),
    sparkline: $("balance-sparkline"), sparklineRange: $("sparkline-range"),
    savingsPill: $("savings-pill"), savingsPctLabel: $("savings-pct-label"),
    savingsFill: $("savings-fill"), savingsProgressbar: $("savings-progressbar"),
    budgetLabel: $("budget-label"), budgetValLabel: $("budget-val-label"),
    budgetFill: $("budget-fill"), budgetProgressbar: $("budget-progressbar"),
    budgetEditBtn: $("budget-edit-btn"), budgetForm: $("budget-form"),
    budgetInput: $("budget-input"), budgetClearBtn: $("budget-clear-btn"),
    donutContent: $("donut-content"), donutEmpty: $("donut-empty"), donutSvg: $("donut-svg"),
    donutCenterLabel: $("donut-center-label"), donutCenterValue: $("donut-center-value"),
    donutCenterPct: $("donut-center-pct"),
    monthlyChartWrap: $("monthly-chart-wrap"), monthlyEmpty: $("monthly-empty"),
    monthlySvg: $("monthly-svg"), monthlyTooltip: $("monthly-tooltip"),
    historyCount: $("history-count"), exportBtn: $("export-btn"),
    searchInput: $("search"), searchClear: $("search-clear"),
    breakdown: $("breakdown"), breakdownWrap: $("breakdown-wrap"), breakdownTotal: $("breakdown-total"),
    themeToggle: $("theme-toggle"), themeLabel: $("theme-toggle").querySelector(".theme-label"),
    chips: [...document.querySelectorAll(".chip")],
  };

  CATEGORIES.forEach((c) => ui.form.elements.category.append(new Option(c, c)));
  ui.form.elements.date.value = todayString();
  syncTypeSwitch();
  syncCategoryPreview();
  updateDescCount();

  transactions = loadTransactions();
  monthlyLimit = loadMonthlyLimit();
  initTheme();
  renderApp();

  ui.form.addEventListener("submit", handleFormSubmit);
  ui.form.elements.description.addEventListener("input", updateDescCount);
  ui.form.elements.type.addEventListener("change", syncTypeSwitch);
  ui.form.elements.category.addEventListener("change", syncCategoryPreview);
  ui.typeSegBtns.forEach((btn) => btn.addEventListener("click", () => {
    ui.form.elements.type.value = btn.dataset.type;
    syncTypeSwitch();
  }));
  ui.cancelBtn.addEventListener("click", () => { stopEditing(); announce("Edit cancelled."); });
  ui.list.addEventListener("click", handleTransactionListClick);
  ui.themeToggle.addEventListener("click", toggleTheme);
  ui.exportBtn.addEventListener("click", exportCsv);

  ui.budgetEditBtn.addEventListener("click", () => {
    ui.budgetForm.hidden = !ui.budgetForm.hidden;
    if (!ui.budgetForm.hidden) {
      ui.budgetInput.value = monthlyLimit ? String(monthlyLimit) : "";
      ui.budgetInput.focus();
    }
  });
  ui.budgetForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = Number(ui.budgetInput.value);
    if (Number.isFinite(val) && val > 0) {
      saveMonthlyLimit(Math.round(val * 100) / 100);
      ui.budgetForm.hidden = true;
      renderSummary();
      announce("Monthly spending limit saved.");
    }
  });
  ui.budgetClearBtn.addEventListener("click", () => {
    saveMonthlyLimit(null);
    ui.budgetForm.hidden = true;
    renderSummary();
    announce("Monthly spending limit cleared.");
  });

  ui.searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    ui.searchClear.hidden = searchQuery.length === 0;
    renderTransactions();
  });
  ui.searchClear.addEventListener("click", () => {
    searchQuery = "";
    ui.searchInput.value = "";
    ui.searchClear.hidden = true;
    renderTransactions();
    ui.searchInput.focus();
  });
  ui.chips.forEach((c) => c.addEventListener("click", () => setFilter(c.dataset.filter)));
  ui.emptyAction.addEventListener("click", () => ui.form.elements.description.focus());
  ui.emptyClear.addEventListener("click", clearSearchAndFilters);
}

if (typeof document !== "undefined") init();
