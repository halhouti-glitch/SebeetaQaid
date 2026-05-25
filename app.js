"use strict";

const STORAGE_KEY = "sebeeta_state_v1";
const LANG_KEY = "sebeeta_lang";
const NUM_PLAYERS = 6;
const GAME_END = 201;
const TOTAL_HEARTS = 13;
const HEART_VALUE = 1;
const CLEAN_BONUS = -10;
const SPECIALS = [
  { key: "ten",  base: 10 },
  { key: "qos",  base: 13 },
  { key: "bjok", base: 15 },
  { key: "cjok", base: 20 },
];
const BASE_POOL = TOTAL_HEARTS * HEART_VALUE + SPECIALS.reduce((s, c) => s + c.base, 0);

// --- i18n ---
const I18N = {
  en: {
    appName: "Block 3 - Sebeeta",
    newGame: "New game",
    newGameConfirm: "Start a new game? Current scores will be cleared (player names kept).",
    langToggle: "العربية",
    players: "Players",
    playersEditable: "— editable anytime",
    emptyHint: "No rounds yet — tap + Add round below.",
    addRound: "+ Add round",
    dealerNext: "Dealer:",
    dealerBadge: "D",
    dealerTooltip: "Dealer",
    declaredTip: "Declared:",
    roundDetailsTip: "Tap to see round details",
    total: "=",
    gameOver: (player, score) => `${player} reached ${score} — game over.`,
    round: "Round",
    editRound: "Edit round",
    reset: "Reset",
    resetConfirm: "Reset all entries for this round?",
    cancel: "Cancel",
    declaredTitle: "Declared this round (doubles that card)",
    perPlayer: "Per player",
    heartsLabel: "Hearts ♥",
    took: "Took",
    minus: "Minus",
    minusApplied: "Minus (−10)",
    heartsStatus: (sum, total) => `Hearts: ${sum} / ${total}`,
    poolStatus: (pool, expected) => `Round pool: ${pool} / ${expected}`,
    saveRound: "Save round",
    saveChanges: "Save changes",
    inconsistentNote: (pts) => `Marked Minus but took ${pts} pts.`,
    scoreMinus: "(Minus)",
    errHeartsRange: "Each hearts count must be an integer 0–13.",
    errHeartsSum: (sum, total) => `Hearts must sum to ${total} (currently ${sum}).`,
    errSpecialUnassigned: (name) => `${name} unassigned.`,
    errMinusInconsistent: (player) => `${player} marked Minus but took cards.`,
    close: "Close",
    declared: "Declared",
    none: "None",
    player: "Player",
    hearts: "Hearts",
    score: "Score",
    tookColon: "Took:",
    edit: "Edit",
    deleteBtn: "Delete",
    deleteConfirm: (n) => `Delete round ${n}? This can't be undone.`,
    qos: "Q♠",
    ten: "10♦",
    cjok: "Joker",
    bjok: "Moker",
    heartsDec: (p) => `${p} hearts decrease`,
    heartsInc: (p) => `${p} hearts increase`,
    heartsAria: (p) => `${p} hearts`,
    playerNameAria: (i) => `Player ${i + 1} name`,
  },
  ar: {
    appName: "بلوك 3 - سبيتة",
    newGame: "داس جديد",
    newGameConfirm: "داس جديد؟ سيتم مسح النتائج الحالية (تبقى أسماء اللاعبين).",
    langToggle: "English",
    players: "اللاعبين",
    playersEditable: "— قابل للتعديل",
    emptyHint: "لا توجد جولات بعد — اضغط + إضافة جولة في الأسفل.",
    addRound: "+ إضافة جولة",
    dealerNext: "الشيال:",
    dealerBadge: "ش",
    dealerTooltip: "الشيال",
    declaredTip: "اعلانات:",
    roundDetailsTip: "اضغط لمشاهدة تفاصيل الجولة",
    total: "=",
    gameOver: (player, score) => `وصل ${player} إلى ${score} — طلع الداس.`,
    round: "جولة",
    editRound: "تعديل الجولة",
    reset: "إلغاء النقاط",
    resetConfirm: "إلغاء كل النقاط لهذه الجولة؟",
    cancel: "إلغاء",
    declaredTitle: "اعلانات هذه الجولة (يضاعف قيمة البطاقة)",
    perPlayer: "لكل لاعب",
    heartsLabel: "حواس ♥",
    took: "اكل",
    minus: "ماينس",
    minusApplied: "ماينس (−10)",
    heartsStatus: (sum, total) => `الحواس: ${sum} / ${total}`,
    poolStatus: (pool, expected) => `مجموع الجولة: ${pool} / ${expected}`,
    saveRound: "سجل الجولة",
    saveChanges: "سجل التغييرات",
    inconsistentNote: (pts) => `ما يصير تحط "ماينس" وماكل ${pts} نقطة.`,
    scoreMinus: "(ماينس)",
    errHeartsRange: "يجب أن يكون عدد الحواس لكل لاعب رقماً صحيحاً بين 0 و13.",
    errHeartsSum: (sum, total) => `يجب أن يكون مجموع الحواس ${total} (حالياً ${sum}).`,
    errSpecialUnassigned: (name) => `${name} غير مخصص.`,
    errMinusInconsistent: (player) => `${player} ما يصير "ماينس" وماكل.`,
    close: "إغلاق",
    declared: "اعلانات",
    none: "لا شيء",
    player: "اللاعب",
    hearts: "الحواس",
    score: "القيد",
    tookColon: "اكل:",
    edit: "تعديل",
    deleteBtn: "مسح",
    deleteConfirm: (n) => `مسح الجولة ${n}؟ لا يمكن التراجع.`,
    qos: "Q♠",
    ten: "10♦",
    cjok: "جيكر",
    bjok: "ميكر",
    heartsDec: (p) => `إنقاص حواس ${p}`,
    heartsInc: (p) => `زيادة حواس ${p}`,
    heartsAria: (p) => `حواس ${p}`,
    playerNameAria: (i) => `اسم اللاعب ${i + 1}`,
  },
};

function defaultLang() {
  const stored = localStorage.getItem(LANG_KEY);
  if (stored === "en" || stored === "ar") return stored;
  return (navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en";
}
let lang = defaultLang();
function t(key, ...args) {
  const dict = I18N[lang] || I18N.en;
  const v = dict[key];
  if (typeof v === "function") return v(...args);
  if (v != null) return v;
  return I18N.en[key];
}

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") n.className = v;
    else if (k === "html") n.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
    else if (v === true) n.setAttribute(k, "");
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  for (const k of kids) if (k != null) n.append(k.nodeType ? k : document.createTextNode(k));
  return n;
};

// --- state ---
function defaultState() {
  return {
    players: ["P1", "P2", "P3", "P4", "P5", "P6"],
    rounds: [],
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!Array.isArray(s.players) || s.players.length !== NUM_PLAYERS) return null;
    if (!Array.isArray(s.rounds)) return null;
    for (const r of s.rounds) {
      if (!Array.isArray(r.noEat) || r.noEat.length !== NUM_PLAYERS) {
        r.noEat = new Array(NUM_PLAYERS).fill(true);
      }
    }
    return s;
  } catch { return null; }
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
let state = load() || defaultState();
let draft = null;
let editingIdx = -1;

// --- rules engine ---
function scoreRound(round) {
  const scores = new Array(NUM_PLAYERS).fill(0);
  for (let p = 0; p < NUM_PLAYERS; p++) scores[p] = round.hearts[p] * HEART_VALUE;
  for (const c of SPECIALS) {
    const taker = round.takers[c.key];
    if (taker >= 0 && taker < NUM_PLAYERS) {
      scores[taker] += round.declared[c.key] ? c.base * 2 : c.base;
    }
  }
  return scores.map((s, i) => (s === 0 && round.noEat && round.noEat[i] ? CLEAN_BONUS : s));
}
function rawPositive(round) {
  const out = new Array(NUM_PLAYERS).fill(0);
  for (let p = 0; p < NUM_PLAYERS; p++) out[p] = round.hearts[p] * HEART_VALUE;
  for (const c of SPECIALS) {
    const taker = round.takers[c.key];
    if (taker >= 0 && taker < NUM_PLAYERS) out[taker] += round.declared[c.key] ? c.base * 2 : c.base;
  }
  return out;
}
function expectedPool(round) {
  let p = BASE_POOL;
  for (const c of SPECIALS) if (round.declared[c.key]) p += c.base;
  return p;
}
function validateRound(round) {
  const errs = [];
  for (const h of round.hearts) {
    if (!Number.isInteger(h) || h < 0 || h > TOTAL_HEARTS) {
      errs.push(t("errHeartsRange"));
      break;
    }
  }
  const heartsSum = round.hearts.reduce((s, h) => s + (Number.isInteger(h) ? h : 0), 0);
  if (heartsSum !== TOTAL_HEARTS) {
    errs.push(t("errHeartsSum", heartsSum, TOTAL_HEARTS));
  }
  for (const c of SPECIALS) {
    const taker = round.takers[c.key];
    if (!(Number.isInteger(taker) && taker >= 0 && taker < NUM_PLAYERS)) {
      errs.push(t("errSpecialUnassigned", t(c.key)));
    }
  }
  if (Array.isArray(round.noEat)) {
    for (let p = 0; p < NUM_PLAYERS; p++) {
      if (!round.noEat[p]) continue;
      const tookSpecial = SPECIALS.some((c) => round.takers[c.key] === p);
      if (round.hearts[p] > 0 || tookSpecial) {
        errs.push(t("errMinusInconsistent", state.players[p]));
      }
    }
  }
  return errs;
}
function totals() {
  const tot = new Array(NUM_PLAYERS).fill(0);
  for (const r of state.rounds) {
    const s = scoreRound(r);
    for (let p = 0; p < NUM_PLAYERS; p++) tot[p] += s[p];
  }
  return tot;
}

// --- render: main screen ---
function renderPlayers() {
  const list = $("playersList");
  list.replaceChildren();
  state.players.forEach((name, i) => {
    list.append(el("input", {
      class: "player-input",
      type: "text",
      value: name,
      maxlength: 16,
      style: `--pcolor:var(--p${i + 1})`,
      "aria-label": t("playerNameAria", i),
      oninput: (e) => { state.players[i] = e.target.value.slice(0, 16) || `P${i + 1}`; save(); renderScoreboard(); },
    }));
  });
}

function dealerIdx(tot) {
  if (!state.rounds.length) return -1;
  let best = 0;
  for (let i = 1; i < tot.length; i++) if (tot[i] > tot[best]) best = i;
  return best;
}

function renderScoreboard() {
  const tot = totals();
  const dealer = dealerIdx(tot);

  const head = $("headRow");
  head.replaceChildren(el("th", {}, "#"));
  state.players.forEach((p, i) => {
    const th = el("th", { style: `color:var(--p${i + 1})` }, p);
    if (i === dealer) th.append(el("span", { class: "declared-badge dealer-d", title: t("dealerTooltip") }, t("dealerBadge")));
    head.append(th);
  });

  const totalRow = $("totalRow");
  totalRow.replaceChildren(el("td", {}, t("total")));
  tot.forEach((v) => totalRow.append(el("td", {}, String(v))));

  const body = $("roundsBody");
  body.replaceChildren();
  state.rounds.forEach((r, idx) => {
    const tr = el("tr");
    const declaredMarks = SPECIALS.filter((c) => r.declared[c.key]).map((c) => t(c.key)).join(" ");
    const labelCell = el("td", {
      class: "roundnum",
      title: t("roundDetailsTip"),
      onclick: () => openDetails(idx),
    }, String(idx + 1));
    if (declaredMarks) labelCell.append(el("span", { class: "declared-badge", title: t("declaredTip") + " " + declaredMarks }, "×2"));
    tr.append(labelCell);
    const s = scoreRound(r);
    s.forEach((v) => {
      const cls = v < 0 ? "bonus" : v >= 20 ? "danger" : "";
      tr.append(el("td", { class: cls }, String(v)));
    });
    body.append(tr);
  });

  $("emptyHint").classList.toggle("hidden", state.rounds.length > 0);

  const db = $("dealerBadge");
  if (dealer >= 0) {
    db.replaceChildren(
      el("div", { class: "dot" }),
      el("div", {}, t("dealerNext") + " ", el("b", { style: `color:var(--p${dealer + 1})` }, state.players[dealer])),
      el("div", { class: "dealer-score" }, String(tot[dealer])),
    );
    db.classList.remove("hidden");
  } else {
    db.classList.add("hidden");
  }

  const loserIdx = tot.findIndex((v) => v >= GAME_END);
  const banner = $("loserBanner");
  if (loserIdx >= 0) {
    banner.className = "banner lose";
    banner.replaceChildren(el("div", {}, t("gameOver", state.players[loserIdx], tot[loserIdx])));
    banner.classList.remove("hidden");
  } else {
    banner.classList.add("hidden");
  }
}

// --- modal (add/edit round) ---
function openModal(idx) {
  editingIdx = (Number.isInteger(idx) && idx >= 0 && idx < state.rounds.length) ? idx : -1;
  if (editingIdx >= 0) {
    draft = JSON.parse(JSON.stringify(state.rounds[editingIdx]));
    $("modalTitlePrefix").textContent = t("editRound");
    $("roundNum").textContent = String(editingIdx + 1);
    $("saveRoundBtn").textContent = t("saveChanges");
  } else {
    draft = {
      declared: { qos: false, ten: false, cjok: false, bjok: false },
      hearts: new Array(NUM_PLAYERS).fill(0),
      takers: { qos: -1, ten: -1, cjok: -1, bjok: -1 },
      noEat: new Array(NUM_PLAYERS).fill(false),
    };
    $("modalTitlePrefix").textContent = t("round");
    $("roundNum").textContent = String(state.rounds.length + 1);
    $("saveRoundBtn").textContent = t("saveRound");
  }
  renderModal();
  $("modal").classList.remove("hidden");
}
function closeModal() {
  $("modal").classList.add("hidden");
  draft = null;
  editingIdx = -1;
}
function updateLive() {
  const raw = rawPositive(draft);
  const final = scoreRound(draft);

  state.players.forEach((p, i) => {
    const scoreEl = $(`pscore-${i}`);
    if (scoreEl) {
      const cls = final[i] < 0 ? "score bonus" : final[i] >= 20 ? "score danger" : "score";
      scoreEl.className = cls;
      scoreEl.textContent = final[i] < 0 ? `${final[i]} ${t("scoreMinus")}` : String(final[i]);
    }
    const box = $(`pbox-${i}`);
    const note = $(`pnote-${i}`);
    const inconsistent = draft.noEat[i] && raw[i] > 0;
    if (box) box.classList.toggle("bad", inconsistent);
    if (note) {
      if (inconsistent) {
        note.textContent = t("inconsistentNote", raw[i]);
        note.classList.remove("hidden");
      } else {
        note.classList.add("hidden");
      }
    }
    const decEl = $(`hdec-${i}`);
    const incEl = $(`hinc-${i}`);
    if (decEl) decEl.disabled = draft.hearts[i] <= 0;
    if (incEl) incEl.disabled = draft.hearts[i] >= TOTAL_HEARTS;
  });

  const heartsSum = draft.hearts.reduce((s, h) => s + h, 0);
  const hs = $("heartsStatus");
  hs.textContent = t("heartsStatus", heartsSum, TOTAL_HEARTS);
  hs.className = "status " + (heartsSum === TOTAL_HEARTS ? "ok" : "bad");

  const pool = raw.reduce((s, x) => s + x, 0);
  const expected = expectedPool(draft);
  const ps = $("poolStatus");
  ps.textContent = t("poolStatus", pool, expected);
  ps.className = "status " + (pool === expected ? "ok" : "bad");

  const errs = validateRound(draft);
  $("saveRoundBtn").disabled = errs.length > 0;
  $("saveRoundBtn").title = errs.join("  •  ");
}

function renderModal() {
  const pb = $("playerBoxes");
  pb.replaceChildren();
  state.players.forEach((p, i) => {
    const box = el("div", { class: "player-box", id: `pbox-${i}`, style: `--pcolor:var(--p${i + 1})` });

    const head = el("div", { class: "player-box-head" });
    head.append(el("div", { class: "name" }, p));
    head.append(el("div", { class: "score", id: `pscore-${i}` }, "0"));
    box.append(head);

    const hRow = el("div", { class: "player-box-row" });
    hRow.append(el("label", { for: `hin-${i}` }, t("heartsLabel")));
    const stepper = el("div", { class: "stepper" });
    stepper.append(el("button", {
      id: `hdec-${i}`,
      type: "button",
      class: "step",
      "aria-label": t("heartsDec", p),
      onclick: () => {
        if (draft.hearts[i] > 0) {
          draft.hearts[i]--;
          $(`hin-${i}`).value = String(draft.hearts[i]);
          updateLive();
        }
      },
    }, "−"));
    stepper.append(el("input", {
      id: `hin-${i}`,
      type: "number",
      inputmode: "numeric",
      min: "0",
      max: String(TOTAL_HEARTS),
      step: "1",
      value: String(draft.hearts[i]),
      "aria-label": t("heartsAria", p),
      oninput: (e) => {
        const v = parseInt(e.target.value, 10);
        draft.hearts[i] = Number.isFinite(v) ? Math.max(0, Math.min(TOTAL_HEARTS, v)) : 0;
        updateLive();
      },
    }));
    stepper.append(el("button", {
      id: `hinc-${i}`,
      type: "button",
      class: "step",
      "aria-label": t("heartsInc", p),
      onclick: () => {
        if (draft.hearts[i] < TOTAL_HEARTS) {
          draft.hearts[i]++;
          $(`hin-${i}`).value = String(draft.hearts[i]);
          updateLive();
        }
      },
    }, "+"));
    hRow.append(stepper);

    const sRow = el("div", { class: "player-box-row" });
    const sChips = el("div", { class: "chips" });
    SPECIALS.forEach((c) => {
      const mine = draft.takers[c.key] === i;
      const declared = mine && draft.declared[c.key];
      const label = declared ? `${t(c.key)} ×2` : t(c.key);
      sChips.append(el("button", {
        class: "chip" + (mine ? " on" : "") + (declared ? " declared" : ""),
        type: "button",
        onclick: () => {
          if (!mine) {
            draft.takers[c.key] = i;
            draft.declared[c.key] = false;
          } else if (!declared) {
            draft.declared[c.key] = true;
          } else {
            draft.takers[c.key] = -1;
            draft.declared[c.key] = false;
          }
          renderModal();
        },
      }, label));
    });
    sChips.append(el("button", {
      class: "chip" + (draft.noEat[i] ? " on" : ""),
      type: "button",
      onclick: () => { draft.noEat[i] = !draft.noEat[i]; renderModal(); },
    }, draft.noEat[i] ? t("minusApplied") : t("minus")));
    sRow.append(sChips);
    box.append(sRow);
    box.append(hRow);

    box.append(el("div", { class: "box-note hidden", id: `pnote-${i}` }));

    pb.append(box);
  });

  updateLive();
}

function resetDraft() {
  if (!draft) return;
  if (!confirm(t("resetConfirm"))) return;
  draft = {
    declared: { qos: false, ten: false, cjok: false, bjok: false },
    hearts: new Array(NUM_PLAYERS).fill(0),
    takers: { qos: -1, ten: -1, cjok: -1, bjok: -1 },
    noEat: new Array(NUM_PLAYERS).fill(false),
  };
  renderModal();
}

function saveRound() {
  const errs = validateRound(draft);
  if (errs.length) return;
  const cloned = JSON.parse(JSON.stringify(draft));
  if (editingIdx >= 0) state.rounds[editingIdx] = cloned;
  else state.rounds.push(cloned);
  save();
  closeModal();
  renderScoreboard();
}

// --- details modal ---
let detailsIdx = -1;
function openDetails(idx) {
  if (idx < 0 || idx >= state.rounds.length) return;
  detailsIdx = idx;
  const r = state.rounds[idx];
  $("detailsRoundNum").textContent = String(idx + 1);

  const dec = $("detailsDeclared");
  dec.replaceChildren();
  const declared = SPECIALS.filter((c) => r.declared[c.key]);
  if (declared.length === 0) {
    dec.append(el("span", { class: "muted small" }, t("none")));
  } else {
    declared.forEach((c) => dec.append(el("button", { class: "chip on", type: "button", disabled: true }, `${t(c.key)} ×2`)));
  }

  const tbl = $("detailsTable");
  tbl.replaceChildren();
  tbl.append(
    el("div", { class: "h name" }, t("player")),
    el("div", { class: "h" }, t("hearts")),
    el("div", { class: "h score" }, t("score")),
  );
  const scores = scoreRound(r);
  state.players.forEach((p, i) => {
    tbl.append(el("div", { class: "name" }, p));
    tbl.append(el("div", {}, String(r.hearts[i])));
    const cls = scores[i] < 0 ? "score bonus" : scores[i] >= 20 ? "score danger" : "score";
    const note = scores[i] < 0 ? "  " + t("scoreMinus") : "";
    tbl.append(el("div", { class: cls }, `${scores[i]}${note}`));

    const took = SPECIALS.filter((c) => r.takers[c.key] === i)
      .map((c) => `${t(c.key)}${r.declared[c.key] ? " ×2" : ""}`);
    if (took.length) {
      tbl.append(el("div", { class: "took" }, t("tookColon") + " " + took.join(", ")));
    }
    tbl.append(el("hr"));
  });

  $("detailsModal").classList.remove("hidden");
}
function closeDetails() {
  $("detailsModal").classList.add("hidden");
  detailsIdx = -1;
}
function editRound() {
  if (detailsIdx < 0) return;
  const idx = detailsIdx;
  closeDetails();
  openModal(idx);
}
function deleteRound() {
  if (detailsIdx < 0) return;
  const n = detailsIdx + 1;
  if (!confirm(t("deleteConfirm", n))) return;
  state.rounds.splice(detailsIdx, 1);
  save();
  closeDetails();
  renderScoreboard();
}

function newGame() {
  if (state.rounds.length && !confirm(t("newGameConfirm"))) return;
  state = { players: state.players.slice(), rounds: [] };
  save();
  renderScoreboard();
}

// --- i18n apply ---
function applyLang(newLang) {
  if (newLang !== "en" && newLang !== "ar") return;
  lang = newLang;
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.title = t("appName");
  if (draft) {
    $("saveRoundBtn").textContent = editingIdx >= 0 ? t("saveChanges") : t("saveRound");
    $("modalTitlePrefix").textContent = editingIdx >= 0 ? t("editRound") : t("round");
    renderModal();
  }
  if (detailsIdx >= 0) openDetails(detailsIdx);
  renderPlayers();
  renderScoreboard();
}
function toggleLang() {
  applyLang(lang === "ar" ? "en" : "ar");
}

// --- wire up ---
$("addRoundBtn").addEventListener("click", () => openModal());
$("closeModalBtn").addEventListener("click", closeModal);
$("saveRoundBtn").addEventListener("click", saveRound);
$("resetRoundBtn").addEventListener("click", resetDraft);
$("newGameBtn").addEventListener("click", newGame);
$("modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
$("closeDetailsBtn").addEventListener("click", closeDetails);
$("deleteRoundBtn").addEventListener("click", deleteRound);
$("editRoundBtn").addEventListener("click", editRound);
$("detailsModal").addEventListener("click", (e) => { if (e.target.id === "detailsModal") closeDetails(); });
$("langToggleBtn").addEventListener("click", toggleLang);

applyLang(lang);
