/* =========================================
   ADVENTURE HEALTH — SITE SETTINGS
   Change these values, commit, and the whole site uses them.
   ========================================= */

window.AH_CONFIG = {
  // Where forms are sent. For now every form goes by email to Ian through
  // FormSubmit (formsubmit.co). The first submission sends Ian an
  // "Activate form" email; once he clicks it, every form arrives in his inbox.
  // To switch to Ventari's system later, paste its address here instead.
  formEndpoint: "https://formsubmit.co/ajax/iankirk@adventurehealth.info",

  // Ian's email, used as the fallback if a form can't be sent.
  contactEmail: "iankirk@adventurehealth.info",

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

  /* Send a submission to the form address, trying twice before giving up.
     Resolves only when the service confirms it was delivered. */
  window.AH_post = function (payload) {
    var url = (window.AH_CONFIG || {}).formEndpoint;
    var body = Object.assign({ _template: "table", _captcha: "false" }, payload);
    function once() {
      return fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      }).then(function (r) {
        if (!r.ok) throw new Error("send failed");
        return r.json().catch(function () { return {}; });
      }).then(function (data) {
        if (data && (data.success === false || data.success === "false")) throw new Error(data.message || "not delivered");
        return data;
      });
    }
    return once().catch(function () {
      return new Promise(function (res) { setTimeout(res, 2000); }).then(once);
    });
  };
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
