/* =========================================
   ADVENTURE HEALTH — FIND YOUR NEXT STEP
   The quick evaluation on start.html.

   Everything a non-developer might want to change is in the three
   lists at the top: QUESTIONS, DESTINATIONS and the scoring in RULES.
   Nothing here is stored on the site; answers only leave the page
   when the visitor sends them (see js/config.js).
   ========================================= */

(function () {
"use strict";

/* ---------- 1. QUESTIONS (shown in this order) ---------- */
const QUESTIONS = [
  {
    id: "want",
    title: "What are you looking for most?",
    help: "Pick all that apply.",
    type: "multi",
    options: [
      { value: "rest", label: "Rest and recovery" },
      { value: "direction", label: "Direction and purpose" },
      { value: "adventure", label: "Adventure" },
      { value: "community", label: "Community and land" },
      { value: "learn", label: "Learning a practice" },
      { value: "someone", label: "Working with someone" },
      { value: "involved", label: "Getting involved or building" },
      { value: "invest", label: "Investing" }
    ]
  },
  {
    id: "tank",
    title: "How full is your tank right now?",
    type: "single",
    options: [
      { value: "empty", label: "Running on empty" },
      { value: "getting", label: "Getting by" },
      { value: "ready", label: "Ready for more" }
    ]
  },
  {
    id: "health",
    count: 4,
    title: "How is your current health?",
    help: "This keeps your next step safe. Your answers are only seen by Ian and the people who need them.",
    type: "group",
    parts: [
      { id: "healthNow", label: "Right now I am", options: [
        { value: "well", label: "Feeling well" },
        { value: "managing", label: "Managing an ongoing condition" },
        { value: "unwell", label: "Unwell right now" }
      ]},
      { id: "meds", label: "Do you take regular medications?", options: [
        { value: "no", label: "No" }, { value: "yes", label: "Yes" }, { value: "private", label: "Prefer not to say" }
      ]},
      { id: "chronic", label: "Do you live with a chronic illness or condition?", options: [
        { value: "no", label: "No" }, { value: "yes", label: "Yes" }, { value: "private", label: "Prefer not to say" }
      ]},
      { id: "acute", label: "Are you acutely ill, or recovering from a recent injury, surgery or hospital stay?", options: [
        { value: "no", label: "No" }, { value: "yes", label: "Yes" }
      ]}
    ]
  },
  {
    id: "urgent",
    title: "Do you need urgent support right now?",
    help: "For example, you feel unsafe, or you are in crisis.",
    type: "single",
    options: [
      { value: "no", label: "No" },
      { value: "yes", label: "Yes" }
    ]
  },
  {
    id: "life",
    title: "What does your life look like now?",
    help: "Pick all that apply.",
    type: "multi",
    options: [
      { value: "healthcare", label: "Healthcare worker" },
      { value: "executive", label: "Executive or business owner" },
      { value: "family", label: "Family" },
      { value: "practitioner", label: "Practitioner or healer" },
      { value: "transition", label: "In transition" },
      { value: "other", label: "Something else" }
    ]
  },
  {
    id: "timing",
    title: "How soon do you want to act?",
    type: "single",
    options: [
      { value: "exploring", label: "Just exploring" },
      { value: "months", label: "In the next few months" },
      { value: "now", label: "Now" }
    ]
  },
  {
    id: "support",
    title: "How do you like to be supported?",
    type: "single",
    options: [
      { value: "own", label: "At my own pace" },
      { value: "group", label: "In a group" },
      { value: "oneToOne", label: "One-to-one" }
    ]
  },
  {
    id: "travel",
    title: "Could you travel to Guatemala or another project?",
    type: "single",
    options: [
      { value: "no", label: "Not now" },
      { value: "maybe", label: "Maybe" },
      { value: "yes", label: "Yes" }
    ]
  },
  {
    id: "contact",
    count: 0,
    title: "Your plan is ready. Where should we send it?",
    help: "We'll send your plan to you, and Ian and the team can follow up personally when it helps.",
    type: "contact"
  }
];

/* ---------- 2. DESTINATIONS (places in the network) ----------
   physical: involves fasting, altitude, cold or hard physical effort
   inPerson: needs travel
   href "talk": the booking page, or an email to Ian (see config.js) */
const L = (window.AH_CONFIG && window.AH_CONFIG.links) || {};
const DESTINATIONS = {
  b2a:          { title: "Burnout to Adventure", blurb: "Ian's free, self-paced course inside Holistic University. Phase 1 is rest and recovery, at your own pace.", action: "Join Holistic University free and start Phase 1", href: L.holisticUniversityJoin },
  hu:           { title: "Learn and train at Holistic University", blurb: "Courses, live sessions and practitioner training in bodywork, Chinese medicine, sound healing and building a holistic practice. Free to start.", action: "Start free at Holistic University", href: L.holisticUniversityJoin },
  practitioners:{ title: "Practitioners and health centers", blurb: "Practitioners and healing centers in the Holistic University network.", action: "Explore Holistic University", href: L.holisticUniversity },
  care:         { title: "Health guidance with Ian", blurb: "For complex or ongoing health needs. Ian, a registered nurse, talks through your whole situation, works alongside your own doctors, and finds the practitioners and places that fit you.", action: "Start with a health conversation", href: "care.html" },
  call:         { title: "A conversation with Ian", blurb: "A short call to talk through where you are and what will serve you next.", action: "Book a call with Ian", href: "talk", subject: "Discovery call with Ian" },
  oneToOne:     { title: "1:1 with Ian", blurb: "Personal guidance for people ready to act: recovery, direction, and building a life with more adventure in it.", action: "See how 1:1 works", href: "work-with-me.html" },
  group:        { title: "Group coaching", blurb: "Learn and practise alongside others, with Ian, Key or other practitioners in the network.", action: "See group options", href: "group-cohort.html" },
  bodywork:     { title: "Bodywork at Lake Atitl\u00e1n", blurb: "In-person sessions with Ian when he is at the lake.", action: "About bodywork", href: "bodywork.html", inPerson: true },
  retreats:     { title: "Retreats at Maestro Valley", blurb: "Retreats on Lake Atitl\u00e1n, hosted with Bioculture Retreats, plus more through GoToRetreats.", action: "See retreats", href: "retreats.html", inPerson: true, physical: true },
  expeditions:  { title: "Guided expeditions", blurb: "Adventures in Guatemala and beyond, being planned now.", action: "Join the expeditions list", href: "retreats.html#expeditions", inPerson: true, physical: true },
  live:         { title: "Residencies, ecovillages and farms", blurb: "Ways to stay, learn and live in community on regenerative land projects.", action: "Explore living differently", href: "live.html", inPerson: true },
  involved:     { title: "Get involved", blurb: "Volunteer, work-trade, build or partner on projects across the network.", action: "See ways to get involved", href: "live.html#involved", inPerson: true },
  invest:       { title: "Build or invest", blurb: "For people who want to put capital or skills into regenerative projects. Every conversation starts with Ian.", action: "Start a conversation with Ian", href: "talk", subject: "Building or investing in the network" },
  join:         { title: "Join the network", blurb: "For practitioners, retreat centers, farms and ecovillages that want to welcome people from the network.", action: "Tell us about your work", href: "join.html" },
  writing:      { title: "Ian's writing and field guides", blurb: "Essays on health, burnout and stepping into a bigger life, plus the field guides ($8 a month).", action: "Read on Substack", href: L.substack }
};

/* ---------- 3. RULES (points per answer; highest scores win) ---------- */
const RULES = {
  want: {
    rest:      { b2a: 5, writing: 2, call: 1 },
    direction: { call: 4, oneToOne: 4, retreats: 2 },
    adventure: { expeditions: 4, retreats: 3 },
    community: { live: 5, retreats: 3, involved: 2 },
    learn:     { hu: 5, practitioners: 2, b2a: 2 },
    someone:   { oneToOne: 3, group: 2, practitioners: 2, call: 2 },
    involved:  { involved: 5, live: 3, join: 1 },
    invest:    { invest: 6, call: 1 }
  },
  life: {
    healthcare:   { b2a: 3 },
    executive:    { oneToOne: 2, call: 1 },
    family:       { live: 3 },
    practitioner: { join: 4, hu: 2 },
    transition:   { call: 2, retreats: 1 },
    other:        {}
  },
  timing: {
    exploring: { writing: 2, hu: 1 },
    months:    {},
    now:       { call: 2, oneToOne: 1 }
  },
  support: {
    own:      { b2a: 2, hu: 2, writing: 1, oneToOne: -2 },
    group:    { group: 3 },
    oneToOne: { oneToOne: 3, call: 2 }
  },
  travel: {
    no:    {},
    maybe: { retreats: -1, expeditions: -1, live: -1, involved: -1, bodywork: -1 },
    yes:   { retreats: 1, live: 1 }
  },
  phase1: { b2a: 4, expeditions: -4, retreats: -1 },
  // The main place for each answer to "What are you looking for most?"
  primary: { rest: "b2a", direction: "call", adventure: "expeditions", community: "live", learn: "hu", someone: "oneToOne", involved: "involved", invest: "invest" }
};

const PHASES = {
  1: { name: "Phase 1: Returning to Safety", text: "Rest, recovery and steadying your system from a place of safety. When you are depleted, this is the foundation and the only place to start." },
  2: { name: "Phase 2: Skill Building and Integration", text: "Building the daily practices and capacity that keep you steady, and bringing them into your work, relationships and life." },
  3: { name: "Phase 3: Leadership, Edgework and Stewardship", text: "Taking on bigger challenges, adventure and service from a resourced, regulated place." }
};

/* =========================================
   ENGINE (no need to edit below this line)
   ========================================= */
const answers = {};
let stepIndex = 0;
let crisisShown = false;

const $ = (sel) => document.querySelector(sel);
const el = (tag, attrs, ...kids) => {
  const n = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (v === null || v === undefined) return;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  });
  kids.flat().forEach((k) => k && n.appendChild(typeof k === "string" ? document.createTextNode(k) : k));
  return n;
};

function labelOf(q, value) {
  const opt = (q.options || []).find((o) => o.value === value);
  return opt ? opt.label : value;
}

function renderStep() {
  const q = QUESTIONS[stepIndex];
  const box = $("#portal-step");
  box.innerHTML = "";
  const sizeOf = (x) => (x.count === undefined ? 1 : x.count);
  const total = QUESTIONS.reduce((n, x) => n + sizeOf(x), 0);
  const before = QUESTIONS.slice(0, stepIndex).reduce((n, x) => n + sizeOf(x), 0);
  $("#portal-progress-bar").style.width = Math.round((before / total) * 100) + "%";
  $("#portal-count").textContent = sizeOf(q) === 0 ? "Last step" :
    sizeOf(q) > 1 ? "Questions " + (before + 1) + "\u2013" + (before + sizeOf(q)) + " of " + total :
    "Question " + (before + 1) + " of " + total;

  box.appendChild(el("h2", { class: "portal-q", text: q.title, tabindex: "-1" }));
  if (q.help) box.appendChild(el("p", { class: "portal-help", text: q.help }));

  if (q.type === "single") {
    const list = el("div", { class: "portal-options", role: "group", "aria-label": q.title });
    q.options.forEach((o) => {
      const on = answers[q.id] === o.value;
      list.appendChild(el("button", {
        type: "button", class: "portal-option" + (on ? " is-on" : ""), "aria-pressed": on ? "true" : "false",
        onclick: () => { answers[q.id] = o.value; next(); }
      }, o.label));
    });
    box.appendChild(list);
  }

  if (q.type === "multi") {
    const chosen = answers[q.id] || [];
    const list = el("div", { class: "portal-options portal-options-grid", role: "group", "aria-label": q.title });
    q.options.forEach((o) => {
      const on = chosen.includes(o.value);
      list.appendChild(el("button", {
        type: "button", class: "portal-option" + (on ? " is-on" : ""), "aria-pressed": on ? "true" : "false",
        onclick: () => {
          let c = (answers[q.id] || []).slice();
          if (c.includes(o.value)) c = c.filter((v) => v !== o.value);
          else { c.push(o.value); if (q.max && c.length > q.max) c.shift(); }
          answers[q.id] = c;
          renderStep();
        }
      }, o.label));
    });
    box.appendChild(list);
    box.appendChild(navRow(chosen.length > 0));
  }

  if (q.type === "group") {
    q.parts.forEach((p) => {
      const row = el("div", { class: "portal-part" }, el("p", { class: "portal-part-label", text: p.label }));
      const list = el("div", { class: "portal-options portal-options-row", role: "group", "aria-label": p.label });
      p.options.forEach((o) => {
        const on = answers[p.id] === o.value;
        list.appendChild(el("button", {
          type: "button", class: "portal-option" + (on ? " is-on" : ""), "aria-pressed": on ? "true" : "false",
          onclick: () => { answers[p.id] = o.value; renderStep(); }
        }, o.label));
      });
      row.appendChild(list);
      box.appendChild(row);
    });
    box.appendChild(navRow(q.parts.every((p) => answers[p.id])));
  }

  if (q.type === "contact") renderContact(box);
  else if (q.type === "single" && stepIndex > 0) box.appendChild(navRow(null));

  const h = box.querySelector(".portal-q");
  if (h && stepIndex > 0) h.focus({ preventScroll: true });
}

function navRow(canGoOn) {
  const row = el("div", { class: "portal-nav" });
  if (stepIndex > 0) row.appendChild(el("button", { type: "button", class: "portal-back", onclick: back }, "Back"));
  if (canGoOn !== null) {
    const b = el("button", { type: "button", class: "btn btn-primary", onclick: next }, "Next");
    if (!canGoOn) b.setAttribute("disabled", "disabled");
    row.appendChild(b);
  }
  return row;
}

function next() {
  const q = QUESTIONS[stepIndex];
  if (q.id === "urgent" && answers.urgent === "yes" && !crisisShown) { crisisShown = true; showCrisis(); return; }
  stepIndex = Math.min(stepIndex + 1, QUESTIONS.length - 1);
  renderStep();
  window.scrollTo({ top: $("#portal").offsetTop - 80, behavior: "smooth" });
}

function back() {
  stepIndex = Math.max(stepIndex - 1, 0);
  renderStep();
}

function showCrisis() {
  const box = $("#portal-step");
  box.innerHTML = "";
  box.appendChild(el("div", { class: "portal-crisis" },
    el("h2", { class: "portal-q", text: "Please get help now", tabindex: "-1" }),
    el("p", { text: "If you are in danger or thinking about harming yourself, call your local emergency number now (911 in the US). In the US you can also call or text 988, the Suicide and Crisis Lifeline, any time." }),
    el("p", { text: "Please get help right now from emergency services or a crisis line. Ian cannot respond quickly or reliably enough to help in an emergency, and this page is not an emergency service." }),
    el("div", { class: "portal-nav" },
      el("button", { type: "button", class: "portal-back", onclick: () => { stepIndex++; renderStep(); } }, "I'm not in crisis, continue")
    )
  ));
  box.querySelector(".portal-q").focus();
}

/* ---------- scoring ---------- */
function computeResult() {
  const healthStop = answers.healthNow === "unwell" || answers.acute === "yes";
  const healthReview = answers.meds === "yes" || answers.chronic === "yes" || answers.healthNow === "managing";
  let phase = answers.tank === "empty" ? 1 : answers.tank === "getting" ? 2 : 3;
  if (healthStop) phase = 1;

  const score = {};
  Object.keys(DESTINATIONS).forEach((k) => (score[k] = 0));
  const add = (table) => Object.entries(table || {}).forEach(([k, v]) => (score[k] += v));

  (answers.want || []).forEach((w) => add(RULES.want[w]));
  (answers.life || []).forEach((l) => add(RULES.life[l]));
  add(RULES.timing[answers.timing]);
  add(RULES.support[answers.support]);
  add(RULES.travel[answers.travel]);
  if (phase === 1) add(RULES.phase1);
  if ((answers.want || []).includes("adventure") && phase === 1) score.b2a += 4;

  let keys = Object.keys(score).filter((k) => score[k] > 0);
  if (answers.travel === "no") keys = keys.filter((k) => !DESTINATIONS[k].inPerson);
  if (healthStop) {
    keys = keys.filter((k) => !DESTINATIONS[k].inPerson && !DESTINATIONS[k].physical);
  }
  keys = keys.filter((k) => k !== "care");
  keys.sort((a, b) => score[b] - score[a]);
  if (keys.length === 0) keys = ["b2a", "call"];
  // Complex health needs: the nurse-led path always comes first
  const complex = healthStop || healthReview;
  // What someone asked for directly always makes the list, if it is safe and open to them
  // (highest score first, so picking many keeps the best fits at the top)
  const asked = (answers.want || []).map((w) => RULES.primary[w])
    .filter((k, i, all) => keys.includes(k) && all.indexOf(k) === i)
    .sort((a, b) => score[b] - score[a]);
  const first = (complex ? ["care"] : []).concat(asked);
  // Show 3 matches, or up to 5 when someone picked several things
  const howMany = Math.min(5, Math.max(3, first.length));
  const matches = first.concat(keys.filter((k) => !first.includes(k) && !(complex && k === "call"))).slice(0, howMany);

  const flags = [];
  if (answers.urgent === "yes") flags.push("Asked for urgent support");
  if (healthStop) flags.push("Unwell or acutely ill: doctor first, gentle paths only");
  if (healthReview) flags.push("Health review before any in-person or physical placement");
  if (healthStop || healthReview) flags.push("Complex health needs: sent to the health guidance path");
  if ((answers.want || []).includes("invest")) flags.push("Interested in investing");
  if (answers.timing === "now" && answers.support === "oneToOne") flags.push("Ready now for 1:1");
  if ((answers.life || []).includes("family") && (answers.want || []).includes("community")) flags.push("Family looking to relocate");

  return { phase, matches, flags, healthStop, healthReview };
}

/* ---------- contact step and sending ---------- */
function renderContact(box) {
  const form = el("form", { class: "portal-form", novalidate: "novalidate" });
  form.appendChild(field("Your first name", "text", "name", "given-name"));
  form.appendChild(field("Email", "email", "email", "email"));
  form.appendChild(field("Phone or WhatsApp, with country code", "tel", "phone", "tel"));
  const consent = el("label", { class: "portal-consent" },
    el("input", { type: "checkbox", name: "consent" }),
    el("span", { text: "Email me my plan. Ian and the team can contact me about it, and see my health answers to keep my next step safe." })
  );
  form.appendChild(consent);
  form.appendChild(el("label", { class: "portal-consent ah-optin" },
    el("input", { type: "checkbox", name: "email_updates", value: "Yes" }),
    el("span", { text: "Send me follow-up emails from Adventure Health: next steps, retreats and practical tips. Unsubscribe anytime." })
  ));
  form.appendChild(el("input", { type: "text", name: "website", class: "honeypot", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" }));
  const err = el("p", { class: "portal-error", role: "alert" });
  form.appendChild(err);

  const row = el("div", { class: "portal-nav" });
  row.appendChild(el("button", { type: "button", class: "portal-back", onclick: back }, "Back"));
  row.appendChild(el("button", { type: "submit", class: "btn btn-primary" }, "Send me my plan"));
  form.appendChild(row);
  form.appendChild(el("p", { class: "portal-small", text: "Your plan appears on the next screen and arrives by email. Your details go only to Ian and the team." }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (form.website.value) return;
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    if (!form.name.value.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "Please add your first name and a valid email."; return; }
    if ((phone.match(/\d/g) || []).length < 7) { err.textContent = "Please add a phone or WhatsApp number, with your country code."; return; }
    if (!form.consent.checked) { err.textContent = "Please tick the box so Ian and the team can reach you."; return; }
    if (form.getAttribute("data-sent")) return;          // a double tap sends once
    form.setAttribute("data-sent", "1");
    answers.emailUpdates = form.email_updates.checked ? "Yes" : "No";
    answers.name = form.name.value.trim();
    answers.email = email;
    answers.phone = phone;
    showResults(true);
  });
  box.appendChild(form);
}

function field(label, type, name, autocomplete) {
  const id = "pf-" + name;
  return el("div", { class: "portal-field" },
    el("label", { for: id, text: label }),
    el("input", { id, type, name, autocomplete, class: "portal-input" })
  );
}

function summaryText(result) {
  const q = (id) => QUESTIONS.find((x) => x.id === id);
  const hp = q("health").parts;
  const part = (id) => { const p = hp.find((x) => x.id === id); return labelOf(p, answers[id]); };
  const lines = [
    "Name: " + (answers.name || "-"),
    "Email: " + (answers.email || "-"),
    "Phone or WhatsApp: " + (answers.phone || "-"),
    "",
    "Starting point: " + PHASES[result.phase].name,
    "Matches: " + result.matches.map((k) => DESTINATIONS[k].title).join(", "),
    "Needs Ian: " + (result.flags.length ? result.flags.join("; ") : "no flags"),
    "",
    "Tank: " + labelOf(q("tank"), answers.tank),
    "Health now: " + part("healthNow") + " | Medications: " + part("meds") + " | Chronic condition: " + part("chronic") + " | Acutely ill: " + part("acute"),
    "Urgent support: " + labelOf(q("urgent"), answers.urgent),
    "Looking for: " + (answers.want || []).map((v) => labelOf(q("want"), v)).join(", "),
    "Life: " + (answers.life || []).map((v) => labelOf(q("life"), v)).join(", "),
    "Timing: " + labelOf(q("timing"), answers.timing),
    "Support: " + labelOf(q("support"), answers.support),
    "Travel: " + labelOf(q("travel"), answers.travel)
  ];
  return lines.join("\n");
}

/* The plan, written as the email the person receives */
function abs(href) {
  const base = ((window.AH_CONFIG || {}).siteUrl || "").replace(/\/$/, "");
  return /^https?:/.test(href || "") ? href : base + "/" + (href || "").replace(/^\//, "");
}
function linkLine(d) {
  return d.href === "talk" ? "Ian will reach out to you personally about this." : d.action + ": " + abs(d.href);
}
function planText(result) {
  const phase = PHASES[result.phase];
  const first = DESTINATIONS[result.matches[0]];
  const lines = [];
  if (result.healthStop) {
    lines.push("YOUR HEALTH COMES FIRST",
      "Because you are unwell or recovering right now, please check in with your own doctor before anything physical. Ian, a registered nurse, can help you think it through privately.", "");
  }
  lines.push("WHERE YOU ARE", phase.name, phase.text, "",
    "ONE ACTION TODAY", linkLine(first), "",
    "WHAT WILL SERVE YOU BEST");
  result.matches.forEach((k, i) => {
    const d = DESTINATIONS[k];
    lines.push((i + 1) + ". " + d.title, "   " + d.blurb, "   " + linkLine(d));
    if (result.healthReview && (d.inPerson || d.physical)) lines.push("   Ian will check this is a safe fit for your health before you go.");
  });
  lines.push("", "WHAT HAPPENS NEXT",
    "Ian and the team have your details and will follow up personally where it helps. You can take the evaluation again any time: " + abs("start.html"),
    "", "This is a guide to next steps, not a medical or psychological assessment.");
  if (answers.emailUpdates === "Yes") lines.push("", "You also asked for follow-up emails from Adventure Health, so you'll hear from us now and then. You can unsubscribe anytime.");
  return lines;
}
function teamFollowUp(result) {
  const list = answers.emailUpdates === "Yes" ? ". Wants follow-up emails: add to the email list." : "";
  if (result.flags.length) return "Ian: reach out personally (" + result.flags.join("; ") + ")" + list;
  return "Team: send a personal welcome by WhatsApp or email, and check they started: " + DESTINATIONS[result.matches[0]].action + list;
}

function send(result, statusEl) {
  const cfg = window.AH_CONFIG || {};
  const text = summaryText(result);
  const subject = (result.flags.length ? "Needs Ian: " : "New: ") + "next step evaluation from " + (answers.name || "a visitor");
  if (cfg.formEndpoint) {
    statusEl.textContent = "Your plan is on its way to " + answers.email + ". If you don't see it in a few minutes, check your spam or promotions folder. Ian and the team have your details and will follow up where it helps.";
    window.AH_post(payloadFor(result, subject, text)).catch(() => {
      statusEl.appendChild(el("span", { text: " Ian's inbox is slow to answer right now. We'll keep trying, or you can " }));
      statusEl.appendChild(el("a", { href: mailto(cfg, subject, text), text: "email your results to him directly" }));
      statusEl.appendChild(el("span", { text: "." }));
    });
  } else {
    statusEl.textContent = "";
    statusEl.appendChild(el("span", { text: "One last step so Ian receives them: " }));
    statusEl.appendChild(el("a", { class: "btn btn-outline", href: mailto(cfg, subject, text), text: "Send my results to Ian" }));
    statusEl.appendChild(el("span", { class: "portal-small", text: " This opens your email app with everything filled in. Just press send." }));
  }
}

/* Everything Ventari's system needs to store one evaluation, as flat fields */
function payloadFor(result, subject, text) {
  const q = (id) => QUESTIONS.find((x) => x.id === id);
  const hp = q("health").parts;
  const part = (id) => labelOf(hp.find((x) => x.id === id), answers[id]);
  const many = (id) => (answers[id] || []).map((v) => labelOf(q(id), v)).join(", ");
  return Object.assign({
    _subject: subject,
    _replyto: answers.email,
    _autoresponse: window.AH_confirmText ? window.AH_confirmText(answers.name,
      "Thank you for taking the Adventure Health evaluation. Here is your plan, so you can come back to it any time.",
      planText(result)) : undefined,
    form: "Next step evaluation",
    name: answers.name, email: answers.email, phone: answers.phone,
    follow_up: teamFollowUp(result),
    phase: PHASES[result.phase].name,
    matches: result.matches.map((k) => DESTINATIONS[k].title).join(", "),
    first_action: DESTINATIONS[result.matches[0]].action,
    needs_ian: result.flags.length ? "yes" : "no",
    flags: result.flags.join("; "),
    tank: labelOf(q("tank"), answers.tank),
    health_now: part("healthNow"), medications: part("meds"), chronic_condition: part("chronic"), acutely_ill: part("acute"),
    urgent_support: labelOf(q("urgent"), answers.urgent),
    looking_for: many("want"),
    life: many("life"),
    timing: labelOf(q("timing"), answers.timing),
    support: labelOf(q("support"), answers.support),
    travel: labelOf(q("travel"), answers.travel),
    consent: "yes",
    email_updates: answers.emailUpdates || "No",
    summary: text
  }, window.AH_source ? window.AH_source() : {});
}

function mailto(cfg, subject, body) {
  return "mailto:" + (cfg.contactEmail || "") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

/* ---------- results ---------- */
function showResults(withContact) {
  const result = computeResult();
  $("#portal-progress-bar").style.width = "100%";
  $("#portal-count").textContent = "Your results";
  const box = $("#portal-step");
  box.innerHTML = "";

  const hello = answers.name ? answers.name + ", here is your next step" : "Here is your next step";
  box.appendChild(el("h2", { class: "portal-q", text: hello, tabindex: "-1" }));

  if (result.healthStop) {
    box.appendChild(el("div", { class: "portal-note portal-note-strong" },
      el("strong", { text: "Your health comes first. " }),
      el("span", { text: "Because you are unwell or recovering right now, please check in with your own doctor before anything physical. Ian, a registered nurse, can help you think it through privately. Until then, these are gentle steps you can take from home." })
    ));
  }

  const phase = PHASES[result.phase];
  box.appendChild(el("div", { class: "portal-phase" },
    el("p", { class: "portal-eyebrow", text: "Where you are" }),
    el("h3", { text: phase.name }),
    el("p", { text: phase.text })
  ));

  const first = DESTINATIONS[result.matches[0]];
  box.appendChild(el("div", { class: "portal-today" },
    el("p", { class: "portal-eyebrow", text: "One action today" }),
    el("a", { class: "btn btn-primary", href: hrefOf(first), target: isExternal(first) ? "_blank" : null, rel: isExternal(first) ? "noopener" : null, "data-ah": first.href === "talk" ? "talk" : null, "data-subject": first.subject || null, text: first.action })
  ));

  box.appendChild(el("p", { class: "portal-eyebrow", text: "What will serve you best" }));
  const list = el("div", { class: "portal-matches" });
  result.matches.forEach((k) => {
    const d = DESTINATIONS[k];
    const card = el("div", { class: "portal-match" },
      el("h3", { text: d.title }),
      el("p", { text: d.blurb })
    );
    if (result.healthReview && (d.inPerson || d.physical)) {
      card.appendChild(el("p", { class: "portal-small", text: "Ian will check this is a safe fit for your health before you go." }));
    }
    card.appendChild(el("a", { class: "btn-ghost", href: hrefOf(d), target: isExternal(d) ? "_blank" : null, rel: isExternal(d) ? "noopener" : null, "data-ah": d.href === "talk" ? "talk" : null, "data-subject": d.subject || null, text: d.action }));
    list.appendChild(card);
  });
  box.appendChild(list);

  const nextBox = el("div", { class: "portal-next" },
    el("p", { class: "portal-eyebrow", text: "What happens next" })
  );
  const status = el("p", { class: "portal-status", role: "status" });
  nextBox.appendChild(status);
  send(result, status);
  nextBox.appendChild(el("p", { text: "Not sure about any of this? " }, el("a", { href: window.AH_talkHref(), "data-ah": "talk", "data-subject": "Talking through my next step", text: "Talk with Ian" })));
  nextBox.appendChild(el("p", { class: "portal-small", text: "Ian replies as soon as he can, but reply times aren't guaranteed. In a crisis or emergency, call your local emergency number." }));
  box.appendChild(nextBox);

  if (window.AH_nextSteps) box.appendChild(window.AH_nextSteps("Two things you can do right now"));
  box.appendChild(el("p", { class: "portal-small", text: "This is a guide to next steps, not a medical or psychological assessment." }));
  box.appendChild(el("button", { type: "button", class: "portal-skip", onclick: restart }, "Start again"));
  box.querySelector(".portal-q").focus();
  window.scrollTo({ top: $("#portal").offsetTop - 80, behavior: "smooth" });
}

function hrefOf(d) { return d.href === "talk" ? window.AH_talkHref(d.subject) : d.href; }
function isExternal(d) { return /^https?:/.test(hrefOf(d) || ""); }

function restart() {
  Object.keys(answers).forEach((k) => delete answers[k]);
  stepIndex = 0;
  crisisShown = false;
  prefill();
  renderStep();
}

function prefill() {
  const want = new URLSearchParams(window.location.search).get("want");
  const q = QUESTIONS.find((x) => x.id === "want");
  if (want && q.options.some((o) => o.value === want)) answers.want = [want];
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("portal")) return;
  prefill();
  renderStep();
});
})();
