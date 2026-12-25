/**
 * Adventure Health — form receiver (Vercel serverless function, sends through Resend)
 *
 * Every form on adventurehealth.info posts here. For each submission it:
 *   1. Emails Ian (and TEAM_EMAILS, if set) with every field. Replying goes to the person.
 *   2. Emails the person their confirmation from Ian's address (their plan, for the evaluation).
 *   3. Adds the person to Resend Contacts when they ticked "Send me follow-up emails".
 *
 * Settings (Vercel project > Settings > Environment Variables). Never put the key in this file.
 *   RESEND_API_KEY   required. A Resend API key with full access (sending + contacts).
 *   NOTIFY_TO        optional. Who gets each submission. Default: iankirk@adventurehealth.info
 *   TEAM_EMAILS      optional. Comma-separated copies of each submission.
 *   FROM_NOTIFY      optional. Default: Adventure Health website <website@adventurehealth.info>
 *   FROM_CONFIRM     optional. Default: Ian Kirk · Adventure Health <iankirk@adventurehealth.info>
 *
 * Without RESEND_API_KEY it answers 503, and the site sends the form through its fallback instead.
 */

const API = "https://api.resend.com";
const ALLOWED = /^https:\/\/(www\.)?adventurehealth\.info$|^https:\/\/[a-z0-9-]+\.vercel\.app$/;

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || "";
  if (ALLOWED.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ success: "false", message: "POST only" });

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ success: "false", message: "Email sending is not set up yet" });

  let data = req.body;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch (e) { data = {}; } }
  data = data || {};
  if (data.website) return res.status(200).json({ success: "true" });   // honeypot: a bot filled the hidden field

  const fields = {};
  Object.keys(data).forEach((k) => {
    if (k.charAt(0) !== "_" && k !== "website") fields[k] = clip(data[k], 5000);
  });
  if (!fields.email && !fields.name && !fields.phone) return res.status(400).json({ success: "false", message: "Empty submission" });

  const notifyTo = (process.env.NOTIFY_TO || "iankirk@adventurehealth.info").split(",").map((s) => s.trim()).filter(Boolean);
  const team = (process.env.TEAM_EMAILS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const fromNotify = process.env.FROM_NOTIFY || "Adventure Health website <website@adventurehealth.info>";
  const fromConfirm = process.env.FROM_CONFIRM || "Ian Kirk · Adventure Health <iankirk@adventurehealth.info>";
  const personEmail = isEmail(fields.email) ? String(fields.email).trim() : "";

  // 1 + 2: Ian's notification and the person's confirmation, sent together
  const emails = [{
    from: fromNotify,
    to: notifyTo,
    cc: team.length ? team : undefined,
    reply_to: personEmail || undefined,
    subject: clip(data._subject || ("New: " + (fields.form || "website form")), 200),
    html: notificationHtml(fields),
    text: notificationText(fields)
  }];
  if (personEmail && data._autoresponse) {
    emails.push({
      from: fromConfirm,
      to: [personEmail],
      reply_to: notifyTo[0],
      subject: confirmSubject(fields.form),
      text: clip(data._autoresponse, 20000),
      html: textToHtml(clip(data._autoresponse, 20000))
    });
  }

  const sent = await call(key, "/emails/batch", emails);
  if (!sent.ok) {
    // Try Ian's notification on its own, so the submission is never lost
    const alone = await call(key, "/emails", emails[0]);
    if (!alone.ok) {
      console.error("Resend send failed", sent.status, sent.body, alone.status, alone.body);
      return res.status(502).json({ success: "false", message: "Could not send" });
    }
    console.error("Confirmation not sent", sent.status, sent.body);
  }

  // 3: the follow-up email list
  if (personEmail && fields.email_updates === "Yes") {
    const first = String(fields.name || "").trim().split(/\s+/)[0] || undefined;
    const added = await call(key, "/contacts", { email: personEmail, first_name: first, unsubscribed: false });
    if (!added.ok && added.status !== 409) console.error("Contact not added", added.status, added.body);
  }

  return res.status(200).json({ success: "true" });
};

async function call(key, path, payload) {
  try {
    const r = await fetch(API + path, {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const body = await r.text();
    return { ok: r.ok, status: r.status, body: body.slice(0, 500) };
  } catch (e) {
    return { ok: false, status: 0, body: String(e) };
  }
}

function confirmSubject(form) {
  const f = String(form || "");
  if (f === "Next step evaluation") return "Your Adventure Health plan";
  if (/waitlist|list$/i.test(f)) return "You're on the " + f.replace(/ waitlist$/i, "") + " list";
  if (f === "Application") return "Your application reached Ian";
  return "Ian received your message";
}

function notificationHtml(fields) {
  const rows = Object.keys(fields).map((k) =>
    "<tr><td style='padding:6px 10px;color:#555;vertical-align:top;white-space:nowrap'>" + esc(k) + "</td>" +
    "<td style='padding:6px 10px;white-space:pre-wrap'>" + esc(fields[k]) + "</td></tr>").join("");
  return "<div style='font-family:Arial,sans-serif;font-size:14px;color:#111'>" +
    "<p style='font-size:15px'><b>" + esc(fields.follow_up || "New website submission") + "</b></p>" +
    "<table style='border-collapse:collapse'>" + rows + "</table>" +
    "<p style='color:#777;font-size:12px'>Reply to this email to answer them directly.</p></div>";
}
function notificationText(fields) {
  return Object.keys(fields).map((k) => k + ": " + fields[k]).join("\n");
}
function textToHtml(t) {
  const linked = esc(t).replace(/(https?:\/\/[^\s<]+)/g, "<a href='$1'>$1</a>");
  return "<div style='font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#111;white-space:pre-wrap'>" + linked + "</div>";
}
function isEmail(s) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(s || "").trim()); }
function clip(v, n) { const s = v == null ? "" : String(v); return s.length > n ? s.slice(0, n) : s; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
