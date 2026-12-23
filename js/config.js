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
    instagram: "https://instagram.com/yourehealed"
  }
};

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
