(function () {
  "use strict";

  /* ---- Contact form: put your Formspree form ID here (the part after /f/) ---- */
  var FORMSPREE_ID = "YOUR_FORM_ID";
  var CONTACT_EMAIL = "soton.digital@gmail.com";

  var header = document.getElementById("site-header");
  var sticky = document.querySelector(".sticky");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 16);
    if (sticky) sticky.classList.toggle("show", window.scrollY > 560);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var btn = document.getElementById("menu-btn");
  var links = document.getElementById("nav-links");
  function setMenu(open) {
    if (!btn || !header) return;
    header.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (btn && links) {
    btn.addEventListener("click", function () {
      setMenu(btn.getAttribute("aria-expanded") !== "true");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setMenu(false); btn.focus(); }
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  document.querySelectorAll("form.enquiry").forEach(function (form) {
    var status = form.querySelector(".status");
    var submit = form.querySelector("button[type=submit]");
    function say(kind, html) {
      status.className = "status show " + kind;
      status.innerHTML = html;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(form);
      if (f.get("_gotcha")) return;
      var name = String(f.get("name") || "").trim();
      var email = String(f.get("email") || "").trim();
      var message = String(f.get("message") || "").trim();
      if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        say("err", "Please add your name, a valid email and a short message so I can reply properly.");
        return;
      }
      var waiting = FORMSPREE_ID && FORMSPREE_ID !== "YOUR_FORM_ID";
      if (!waiting) {
        /* Form service not connected yet: open an email draft instead of losing the enquiry. */
        var body = "Name: " + name + "\nEmail: " + email +
          "\nService: " + (f.get("service") || "") +
          "\nBudget: " + (f.get("budget") || "") +
          "\nBest time to talk: " + (f.get("when") || "") +
          "\n\n" + message;
        window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" +
          encodeURIComponent("Strategy call enquiry from " + name) + "&body=" + encodeURIComponent(body);
        say("ok", "Your email app should open with the enquiry ready to send. If nothing opens, email me at <a href=\"mailto:" + CONTACT_EMAIL + "\">" + CONTACT_EMAIL + "</a>.");
        return;
      }
      submit.disabled = true;
      submit.textContent = "Sending...";
      fetch("https://formspree.io/f/" + FORMSPREE_ID, {
        method: "POST",
        body: f,
        headers: { Accept: "application/json" }
      }).then(function (r) {
        if (!r.ok) throw new Error("bad response");
        form.reset();
        say("ok", "Thanks, " + name.split(" ")[0] + ". I have your enquiry and I will reply personally, usually the same day.");
      }).catch(function () {
        say("err", "That did not go through. Please message me on WhatsApp or email <a href=\"mailto:" + CONTACT_EMAIL + "\">" + CONTACT_EMAIL + "</a> and I will pick it up there.");
      }).then(function () {
        submit.disabled = false;
        submit.textContent = "Send my enquiry";
      });
    });
  });
})();
