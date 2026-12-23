/* =========================================
   ADVENTURE HEALTH — FORMS
   Any <form data-ah-form="Subject"> on the site is sent to the
   form address in js/config.js. While that is empty, the form opens
   the visitor's email app with everything filled in, so nothing is lost.
   Optional: data-success="element-id" shows that element after a send.
   ========================================= */
(function () {
  function labelFor(form, input) {
    if (input.id) {
      var l = form.querySelector('label[for="' + input.id + '"]');
      if (l) return l.textContent.replace(/\s+/g, " ").trim();
    }
    return input.name;
  }

  function collect(form) {
    var lines = [], data = {}, seen = {};
    Array.prototype.forEach.call(form.elements, function (input) {
      if (!input.name || input.name === "website" || input.type === "submit" || input.type === "button") return;
      if ((input.type === "radio" || input.type === "checkbox") && !input.checked) return;
      var value = (input.value || "").trim();
      if (!value) return;
      var label = input.type === "radio" ? input.name : labelFor(form, input);
      if (seen[input.name]) { data[input.name] += ", " + value; } else { data[input.name] = value; seen[input.name] = true; }
      lines.push(label + ": " + value);
    });
    return { data: data, text: lines.join("\n") };
  }

  function statusEl(form) {
    var s = form.querySelector(".ah-form-status");
    if (!s) { s = document.createElement("p"); s.className = "ah-form-status"; s.setAttribute("role", "status"); form.appendChild(s); }
    return s;
  }

  function mailtoLink(cfg, subject, body) {
    return "mailto:" + cfg.contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("form[data-ah-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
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

        var cfg = window.AH_CONFIG || {};
        var got = collect(form);
        var who = got.data.name || got.data.email || "website visitor";
        var subject = form.getAttribute("data-ah-form") + ": " + who;
        var status = statusEl(form);

        if (cfg.formEndpoint) {
          status.textContent = "Sending\u2026";
          var payload = Object.assign({ _subject: subject, form: form.getAttribute("data-ah-form"), summary: got.text }, got.data, window.AH_source ? window.AH_source() : {});
          window.AH_post(payload).then(function () {
            var ok = form.getAttribute("data-success") && document.getElementById(form.getAttribute("data-success"));
            if (ok) { form.style.display = "none"; ok.style.display = "block"; ok.scrollIntoView({ behavior: "smooth", block: "center" }); }
            else status.textContent = "Thank you. It's on its way to Ian and the team.";
          }).catch(function () {
            status.innerHTML = "";
            status.appendChild(document.createTextNode("Something went wrong sending this. "));
            var a = document.createElement("a"); a.href = mailtoLink(cfg, subject, got.text); a.textContent = "Email it to Ian instead";
            status.appendChild(a);
          });
        } else {
          window.location.href = mailtoLink(cfg, subject, got.text);
          status.innerHTML = "";
          status.appendChild(document.createTextNode("Your email app should open with everything filled in. Press send so Ian receives it. Nothing opened? "));
          var a = document.createElement("a"); a.href = mailtoLink(cfg, subject, got.text); a.textContent = "Try again";
          status.appendChild(a);
          status.appendChild(document.createTextNode(" or email " + cfg.contactEmail + "."));
        }
      });
    });
  });
})();
