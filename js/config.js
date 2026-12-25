/* =========================================
   ADVENTURE HEALTH — SITE SETTINGS
   Change these values, commit, and the whole site uses them.
   ========================================= */

window.AH_CONFIG = {
  // Where forms are sent: the site's own sender (api/submit.js), which emails Ian,
  // sends each person their confirmation through Resend, and adds opted-in people
  // to Resend Contacts. It needs RESEND_API_KEY set in the Vercel project.
  formEndpoint: "/api/submit",

  // Used only while the site's own sender (above) isn't set up yet: it answers
  // "not set up" until the Resend key is added in Vercel, and forms then go here.
  fallbackEndpoint: "https://formsubmit.co/ajax/iankirk@adventurehealth.info",

  // Ian's email, used as the fallback if a form can't be sent.
  contactEmail: "iankirk@adventurehealth.info",

  // Team members who also get a copy of every new submission, separated by
  // commas, e.g. "name@adventurehealth.info, other@adventurehealth.info".
  // Empty = only Ian is notified.
  teamEmails: "",

  // Send each person an automatic confirmation email (with their plan, for the
  // evaluation). Set to false to turn confirmations off.
  sendConfirmations: true,

  // The live site's address, used for links inside confirmation emails.
  siteUrl: "https://www.adventurehealth.info",

  // Booking page for discovery calls (Calendly or Cal.com).
  // Empty = "Talk with Ian" opens a short form that is emailed to Ian.
  bookingUrl: "",

  // Partner and channel links
  links: {
    holisticUniversity: "https://holistic.university",
    holisticUniversityJoin: "https://holistic.university/join",
    substack: "https://iamadventurehealth.substack.com",
    maestroValley: "https://maestrovalley.com",
    goToRetreats: "https://gotoretreats.com",
    googleReview: "https://g.page/r/CXvfV_fb3k76EBM/review",
    googleReviews: "https://maps.google.com/?cid=18036598593994350459",
    instagram: "https://instagram.com/iamadventurehealth",
    instagramPersonal: "https://instagram.com/yourehealed"
  }
};

/* Where the visitor came from: ad or post tags (utm_*), the page that sent them,
   and the page they landed on. Kept for the visit so it travels with every form. */
(function () {
  var KEY = "ah_source";
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
  var params = new URLSearchParams(window.location.search);
  var tags = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"].forEach(function (k) {
    if (params.get(k)) tags[k] = params.get(k);
  });
  if (!saved || Object.keys(tags).length) {
    saved = Object.assign({
      landing_page: window.location.pathname,
      referrer: document.referrer && document.referrer.indexOf(window.location.host) === -1 ? document.referrer : ""
    }, tags);
    try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
  }
  window.AH_source = function () {
    var now = new Date();
    var local = "";
    try { local = now.toLocaleString("en-US", { timeZone: "America/Guatemala", dateStyle: "full", timeStyle: "short" }) + " (Guatemala time)"; } catch (e) { local = now.toString(); }
    return Object.assign({ page: window.location.pathname, date: local, submitted_at: now.toISOString() }, saved || {});
  };

  /* The confirmation email each person receives after sending a form.
     intro: what they did and what happens next; extra: lines added before the sign-off. */
  window.AH_confirmText = function (name, intro, extra) {
    var c = window.AH_CONFIG || {}, L = c.links || {};
    var lines = [
      "Hi " + (name || "there") + ",",
      "",
      intro,
      ""
    ];
    if (extra && extra.length) lines = lines.concat(extra, [""]);
    lines = lines.concat([
      "WHILE YOU WAIT, PICK ONE OR BOTH",
      "Follow @iamadventurehealth on Instagram: " + (L.instagram || "https://instagram.com/iamadventurehealth"),
      "Join Holistic University, free to start: " + (L.holisticUniversityJoin || "https://holistic.university/join"),
      "",
      "Ian replies personally, as soon as he can, but reply times aren't guaranteed. In a crisis or emergency, please call your local emergency number.",
      "Questions? Write to " + (c.contactEmail || "iankirk@adventurehealth.info") + ".",
      "",
      "Ian Kirk, RN",
      "Adventure Health",
      c.siteUrl || "https://www.adventurehealth.info"
    ]);
    return lines.join("\n");
  };

  /* Send a submission in the background.
     - Saved on the visitor's device first, so nothing is lost if the page closes
       or the connection drops; removed as soon as it is delivered.
     - Each try gives up after 20 seconds; three tries (now, after 3s, after 10s).
     - Anything left over is sent again the next time any page on the site opens.
     Resolves when delivered; rejects only when every try failed. */
  var OUTBOX = "ah_outbox";
  function readBox() { try { return JSON.parse(localStorage.getItem(OUTBOX) || "[]"); } catch (e) { return []; } }
  function writeBox(items) { try { localStorage.setItem(OUTBOX, JSON.stringify(items)); } catch (e) {} }
  function dropFromBox(id) { writeBox(readBox().filter(function (x) { return x.id !== id; })); }

  function deliver(body, url) {
    var google = /script\.google\.com/.test(url || "");   // Ian's Google account: plain text, no preflight
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
    return fetch(url, {
      method: "POST",
      keepalive: JSON.stringify(body).length < 60000,
      signal: ctrl ? ctrl.signal : undefined,
      headers: google ? { "Content-Type": "text/plain;charset=utf-8" } : { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (r.status === 404 || r.status === 405 || r.status === 503) { var e = new Error("not set up"); e.notSetUp = true; throw e; }
      if (!r.ok) throw new Error("send failed");
      return r.json().catch(function () { return {}; });
    }).then(function (data) {
      if (data && (data.success === false || data.success === "false")) throw new Error(data.message || "not delivered");
      return data;
    }).finally(function () { if (timer) clearTimeout(timer); });
  }

  function withRetries(body) {
    var cfg = window.AH_CONFIG || {};
    var url = cfg.formEndpoint;
    var waits = [3000, 10000];
    function attempt(i) {
      return deliver(body, url).catch(function (err) {
        // The site's own sender isn't set up: switch to the fallback, nothing was sent
        if (err.notSetUp && cfg.fallbackEndpoint && url !== cfg.fallbackEndpoint) { url = cfg.fallbackEndpoint; return attempt(i); }
        if (i >= waits.length) throw err;
        return new Promise(function (res) { setTimeout(res, waits[i]); }).then(function () { return attempt(i + 1); });
      });
    }
    return attempt(0);
  }

  window.AH_post = function (payload) {
    var cfg = window.AH_CONFIG || {};
    var body = Object.assign({ _template: "table", _captcha: "false" }, payload);
    if (cfg.teamEmails && !body._cc) body._cc = cfg.teamEmails.replace(/\s+/g, "");
    if (!cfg.sendConfirmations) delete body._autoresponse;
    var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    writeBox(readBox().concat([{ id: id, t: Date.now(), body: body }]));
    return withRetries(body).then(function (data) { dropFromBox(id); return data; });
  };

  // Send anything a visitor submitted on an earlier visit that never arrived (kept up to 7 days)
  function flushOutbox() {
    var now = Date.now();
    var items = readBox().filter(function (x) { return now - x.t < 7 * 864e5; });
    writeBox(items);
    items.forEach(function (x) {
      if (now - x.t < 60000) return;            // still being sent by the page that made it
      withRetries(x.body).then(function () { dropFromBox(x.id); }).catch(function () {});
    });
  }
  if (document.readyState === "complete") setTimeout(flushOutbox, 1500);
  else window.addEventListener("load", function () { setTimeout(flushOutbox, 1500); });
})();

/* Turns data-ah-link="key" into the matching partner link above, and
   data-ah="talk" into the booking page (when one is set). */
(function () {
  window.AH_talkHref = function () {
    var c = window.AH_CONFIG;
    return c.bookingUrl ? c.bookingUrl : "#talk";
  };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-ah="talk"]').forEach(function (a) {
      a.setAttribute("href", window.AH_talkHref());
    });
    document.querySelectorAll("[data-ah-link]").forEach(function (a) {
      var url = window.AH_CONFIG.links[a.getAttribute("data-ah-link")];
      if (url) a.setAttribute("href", url);
    });
  });
})();
