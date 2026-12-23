/* =========================================
   ADVENTURE HEALTH — SITE SETTINGS
   Change these values, commit, and the whole site uses them.
   ========================================= */

window.AH_CONFIG = {
  // Where forms are sent. Paste the Formspree form address here
  // (it looks like https://formspree.io/f/abcd1234).
  // While this is empty, forms open the visitor's email app instead,
  // so nothing is ever silently lost.
  formEndpoint: "",

  // Ian's email, used for "Talk with Ian" links and as the fallback for forms.
  contactEmail: "iankirk@adventurehealth.info",

  // Booking page for discovery calls (Calendly or Cal.com). Empty = email instead.
  bookingUrl: "",

  // Partner and channel links
  links: {
    holisticUniversity: "https://holistic.university",
    holisticUniversityJoin: "https://holistic.university/join",
    substack: "https://iamadventurehealth.substack.com",
    maestroValley: "https://maestrovalley.com",
    goToRetreats: "https://gotoretreats.com",
    googleReview: "https://g.page/r/CXvfV_fb3k76EBM/review",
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
    return Object.assign({ page: window.location.pathname, submitted_at: new Date().toISOString() }, saved || {});
  };

  /* Send a submission to the form address, trying twice before giving up. */
  window.AH_post = function (payload) {
    var url = (window.AH_CONFIG || {}).formEndpoint;
    function once() {
      return fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) { if (!r.ok) throw new Error("send failed"); return r; });
    }
    return once().catch(function () {
      return new Promise(function (res) { setTimeout(res, 2000); }).then(once);
    });
  };
})();

/* Turns any link marked data-ah="talk" into the booking page or an email to Ian,
   and data-ah-link="key" into the matching partner link above. */
(function () {
  function talkHref(subject) {
    var c = window.AH_CONFIG;
    if (c.bookingUrl) return c.bookingUrl;
    return "mailto:" + c.contactEmail + "?subject=" + encodeURIComponent(subject || "Discovery call with Ian");
  }
  window.AH_talkHref = talkHref;

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-ah="talk"]').forEach(function (a) {
      a.setAttribute("href", talkHref(a.getAttribute("data-subject")));
    });
    document.querySelectorAll("[data-ah-link]").forEach(function (a) {
      var url = window.AH_CONFIG.links[a.getAttribute("data-ah-link")];
      if (url) a.setAttribute("href", url);
    });
  });
})();
