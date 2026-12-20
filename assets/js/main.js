(function () {
  "use strict";

  /* ---- Contact form: enquiries are emailed to this address via FormSubmit ---- */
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
      submit.disabled = true;
      submit.textContent = "Sending...";
      fetch("https://formsubmit.co/ajax/" + CONTACT_EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: name,
          email: email,
          service: f.get("service") || "",
          budget: f.get("budget") || "",
          "best time to talk": f.get("when") || "",
          message: message,
          _subject: "Strategy call enquiry from " + name,
          _template: "table",
          _captcha: "false"
        })
      }).then(function (r) {
        return r.json().then(function (data) {
          if (!r.ok || !(data.success === true || data.success === "true")) throw new Error("bad response");
        });
      }).then(function () {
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
