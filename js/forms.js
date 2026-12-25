/* =========================================
   ADVENTURE HEALTH — FORMS
   - Any <form data-ah-form="Subject"> is sent to the form address in
     js/config.js (for now: an email to Ian). Optional data-success="id"
     shows that element after a send.
   - Any link with data-ah="talk" or data-ah-modal="Subject" opens a short
     pop-up form (name, email, phone, message) instead of an email app.
   - Every finished form ends with a next step: follow on Instagram,
     join Holistic University, or both.
   ========================================= */
(function () {
  var cfg = function () { return window.AH_CONFIG || { links: {} }; };

  /* ---------- the next step shown after every form ---------- */
  function nextSteps(title) {
    var links = cfg().links || {};
    var box = document.createElement("div");
    box.className = "ah-next-steps";
    box.innerHTML =
      '<p class="ah-next-title"></p>' +
      '<p class="ah-next-text">While Ian gets back to you, pick one or both:</p>' +
      '<div class="ah-next-actions">' +
      '<a class="btn btn-primary" target="_blank" rel="noopener" data-k="ig">Follow @iamadventurehealth</a>' +
      '<a class="btn btn-outline" target="_blank" rel="noopener" data-k="hu">Join Holistic University free</a>' +
      "</div>";
    box.querySelector(".ah-next-title").textContent = title || "Your next step";
    box.querySelector('[data-k="ig"]').href = links.instagram || "https://instagram.com/iamadventurehealth";
    box.querySelector('[data-k="hu"]').href = links.holisticUniversityJoin || "https://holistic.university/join";
    return box;
  }
  window.AH_nextSteps = nextSteps;

  /* ---------- reading a form ---------- */
  function labelFor(form, input) {
    if (input.id) {
      var l = form.querySelector('label[for="' + input.id + '"]');
      if (l) return l.textContent.replace(/\s+/g, " ").trim();
    }
    return input.getAttribute("data-label") || input.name;
  }

  function collect(form) {
    var lines = [], data = {};
    Array.prototype.forEach.call(form.elements, function (input) {
      if (!input.name || input.name === "website" || input.type === "submit" || input.type === "button") return;
      if ((input.type === "radio" || input.type === "checkbox") && !input.checked) return;
      var value = (input.value || "").trim();
      if (!value) return;
      var label = input.type === "radio" ? (input.getAttribute("data-label") || input.name) : labelFor(form, input);
      data[input.name] = data[input.name] ? data[input.name] + ", " + value : value;
      lines.push(label + ": " + value);
    });
    var opt = form.querySelector('input[name="email_updates"]');
    if (opt && !opt.checked) { data.email_updates = "No"; lines.push("Follow-up emails: No"); }
    return { data: data, text: lines.join("\n") };
  }

  function statusEl(form) {
    var s = form.querySelector(".ah-form-status");
    if (!s) { s = document.createElement("p"); s.className = "ah-form-status"; s.setAttribute("role", "status"); form.appendChild(s); }
    return s;
  }

  function mailtoLink(subject, body) {
    return "mailto:" + cfg().contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  /* ---------- what the person is told, and what Ian or the team should do ---------- */
  function followUp(form, d) {
    var f = (form || "").toLowerCase();
    if (f.indexOf("waitlist") > -1 || f.indexOf("expeditions list") > -1) return {
      person: "You're on the " + form.replace(/ waitlist$/i, "") + " waitlist. Ian will reach out to you personally to talk through your pathway and let you know when a spot opens.",
      team: "Ian: reach out personally to discuss their pathway (" + form + ")"
    };
    if (f === "application") return {
      person: "Your application" + (d.tier ? " (" + d.tier + ")" : "") + " reached Ian. He reads every application personally and will reach out to talk through your pathway. No payment is collected at this stage.",
      team: "Ian: review the application and reach out personally" + (d.health_now && d.health_now !== "Feeling well" ? ". Health answers need review first." : "")
    };
    if (f === "complex health needs") return {
      person: "Your request for health guidance reached Ian. As a registered nurse, he'll read it personally and reach out to talk it through privately. Please keep working with your own doctor in the meantime.",
      team: "Ian: reach out personally (complex health needs). Keep health details private."
    };
    if (f === "join the network") return {
      person: "Thank you for offering to join the Adventure Health network. Ian and the team will review what you sent and reach out personally about next steps.",
      team: "Team: review this network application, then Ian reaches out"
    };
    if (f.indexOf("invest") > -1 || f.indexOf("building") > -1) return {
      person: "Thank you for your interest in building or investing in the network. Ian will reach out to you personally to start the conversation.",
      team: "Ian: reach out personally (building or investing)"
    };
    return {
      person: "Your message reached Ian. He'll reach out to you personally, as soon as he can.",
      team: "Ian: reply personally (" + form + ")"
    };
  }

  /* ---------- sending a form ---------- */
  function handleSubmit(form, e) {
    e.preventDefault();
    var trap = form.querySelector('[name="website"]');
    if (trap && trap.value) return;
    if (!form.reportValidity()) return;
    var tel = form.querySelector('input[type="tel"][required]');
    if (tel && (tel.value.match(/\d/g) || []).length < 7) {
      tel.setCustomValidity("Please add a phone or WhatsApp number, with your country code.");
      tel.reportValidity();
      tel.addEventListener("input", function () { tel.setCustomValidity(""); }, { once: true });
      return;
    }

    var got = collect(form);
    var name = form.getAttribute("data-ah-form");
    var who = got.data.name || got.data.email || "website visitor";
    var subject = name + ": " + who;
    if (form.getAttribute("data-sent")) return;          // a double tap sends once
    form.setAttribute("data-sent", "1");
    var plan = followUp(name, got.data);
    if (got.data.email_updates === "Yes") {
      plan.person += "\n\nYou also asked for follow-up emails from Adventure Health, so you'll hear from us now and then. You can unsubscribe anytime.";
      plan.team += ". Wants follow-up emails: add to the email list.";
    }
    var payload = Object.assign({ _subject: subject, form: name, follow_up: plan.team }, got.data, window.AH_source ? window.AH_source() : {});
    if (got.data.email) {
      payload._replyto = got.data.email;
      if (window.AH_confirmText) payload._autoresponse = window.AH_confirmText((got.data.name || "").split(" ")[0], plan.person);
    }

    var okId = form.getAttribute("data-success");
    var ok = okId && document.getElementById(okId);
    var shown;
    if (ok) {
      form.style.display = "none";
      ok.style.display = "block";
      if (!ok.querySelector(".ah-next-steps")) ok.appendChild(nextSteps("Your next step"));
      ok.scrollIntoView({ behavior: "smooth", block: "center" });
      shown = ok;
    } else {
      var done = document.createElement("div");
      done.className = "ah-form-done";
      var p = document.createElement("p");
      p.className = "ah-form-thanks";
      p.textContent = form.getAttribute("data-thanks") || ("Thank you. It's on its way to Ian, and he'll reach out personally." + (got.data.email ? " A confirmation is on its way to " + got.data.email + " (check spam or promotions if you don't see it)." : ""));
      done.appendChild(p);
      done.appendChild(nextSteps("Your next step"));
      form.replaceWith(done);
      shown = done;
    }

    // Sent quietly in the background; only a real failure is ever mentioned
    window.AH_post(payload).catch(function () {
      if (!document.body.contains(shown)) return;
      var note = document.createElement("p");
      note.className = "ah-form-status ah-send-trouble";
      note.appendChild(document.createTextNode("Ian's inbox is slow to answer right now. We'll keep trying, or you can "));
      var a = document.createElement("a");
      a.href = mailtoLink(subject, got.text);
      a.textContent = "email it to him directly";
      note.appendChild(a);
      note.appendChild(document.createTextNode("."));
      shown.insertBefore(note, shown.querySelector(".ah-next-steps"));
    });
  }

  document.addEventListener("submit", function (e) {
    var form = e.target.closest && e.target.closest("form[data-ah-form]");
    if (form) handleSubmit(form, e);
  });

  /* ---------- pop-up forms (waitlists, talk with Ian, investing) ---------- */
  var lastFocus = null;
  function closeModal() {
    var m = document.querySelector(".ah-modal");
    if (m) m.remove();
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  function openForm(subject, intro) {
    closeModal();
    lastFocus = document.activeElement;
    var m = document.createElement("div");
    m.className = "ah-modal";
    m.innerHTML =
      '<div class="ah-modal-backdrop" data-close></div>' +
      '<div class="ah-modal-box" role="dialog" aria-modal="true" aria-labelledby="ah-modal-title">' +
      '<button type="button" class="ah-modal-close" aria-label="Close" data-close>&times;</button>' +
      '<h2 id="ah-modal-title" class="ah-modal-title"></h2>' +
      '<p class="ah-modal-intro"></p>' +
      '<form class="ah-form ah-modal-form" novalidate>' +
      '<div><label for="m-name">Your name</label><input class="portal-input" id="m-name" name="name" type="text" autocomplete="name" required></div>' +
      '<div><label for="m-email">Email</label><input class="portal-input" id="m-email" name="email" type="email" autocomplete="email" required></div>' +
      '<div><label for="m-phone">Phone or WhatsApp, with country code</label><input class="portal-input" id="m-phone" name="phone" type="tel" autocomplete="tel" required></div>' +
      '<div><label for="m-msg">Anything you\'d like Ian to know? (optional)</label><textarea class="portal-input" id="m-msg" name="message" rows="3"></textarea></div>' +
      '<label class="portal-consent ah-optin"><input type="checkbox" name="email_updates" value="Yes"><span>Send me follow-up emails from Adventure Health: next steps, retreats and practical tips. Unsubscribe anytime.</span></label>' +
      '<input type="text" name="website" class="honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div><button type="submit" class="btn btn-primary">Send to Ian</button></div>' +
      '<p class="ah-form-status" role="status"></p>' +
      '<p class="portal-small">Ian replies personally, as soon as he can. In a crisis or emergency, call your local emergency number.</p>' +
      "</form></div>";
    m.querySelector(".ah-modal-title").textContent = subject;
    m.querySelector(".ah-modal-intro").textContent = intro || "Leave your details and Ian will reach out to you personally.";
    m.querySelector("form").setAttribute("data-ah-form", subject);
    m.addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) closeModal(); });
    document.body.appendChild(m);
    document.body.style.overflow = "hidden";
    m.querySelector("#m-name").focus();
  }
  window.AH_openForm = openForm;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.querySelector(".ah-modal")) closeModal();
  });

  /* ---------- menu groups: tap to open on touch screens ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".nav-group-btn");
    document.querySelectorAll(".nav-group.open").forEach(function (g) {
      if (!btn || g !== btn.parentNode) { g.classList.remove("open"); g.querySelector(".nav-group-btn").setAttribute("aria-expanded", "false"); }
    });
    if (btn) {
      var open = btn.parentNode.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('[data-ah="talk"], [data-ah-modal]');
    if (!a) return;
    if (a.getAttribute("data-ah") === "talk" && cfg().bookingUrl) return;
    e.preventDefault();
    openForm(a.getAttribute("data-ah-modal") || a.getAttribute("data-subject") || "Talk with Ian", a.getAttribute("data-intro"));
  });
})();
