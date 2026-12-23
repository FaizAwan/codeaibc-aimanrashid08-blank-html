// BusinessNest — app entry: routing, auth modal, view mounting
(function () {
  "use strict";

  var state = { view: "dashboard", calDate: null };
  var TITLES = {
    dashboard: "Dashboard", crm: "CRM / Customers", sales: "Sales & Invoices", inventory: "Inventory",
    projects: "Projects & Tasks", team: "Team / HR", calendar: "Calendar", analytics: "Analytics", settings: "Settings"
  };

  function rerender() {
    var view = document.getElementById("view");
    var v = window.V1[state.view] || window.V2[state.view];
    var out = v();
    view.innerHTML = out.html;
    if (out.after) out.after();
    document.getElementById("view-title").textContent = TITLES[state.view];
    document.getElementById("view").focus({ preventScroll: true });
  }

  // ---------- Sign-in modal ----------
  function signIn() {
    UI.openModal({
      title: "Sign in to BusinessNest",
      subtitle: "Use any name and email — this demo runs fully in your browser.",
      saveLabel: "Enter BusinessNest",
      body: '<label for="lg-name">Your name</label><input id="lg-name" name="name" required autocomplete="name">' +
        '<label for="lg-email">Email</label><input id="lg-email" name="email" type="email" required autocomplete="email">' +
        '<label for="lg-pass">Password</label><input id="lg-pass" name="pass" type="password" required minlength="4" autocomplete="current-password">',
      onSubmit: function (form) {
        if (!form.name.value.trim()) { UI.formError(form, "name", "Please enter your name."); return false; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.value)) { UI.formError(form, "email", "Enter a valid email."); return false; }
        if (form.pass.value.length < 4) { UI.formError(form, "pass", "Password must be at least 4 characters."); return false; }
        DB.save("user", { name: form.name.value.trim(), email: form.email.value.trim() });
        enterApp();
      }
    });
  }

  function enterApp() {
    document.getElementById("landing").hidden = true;
    document.getElementById("app").hidden = false;
    var u = DB.load("user") || { name: "BusinessNest user" };
    document.getElementById("user-name").textContent = u.name;
    document.getElementById("user-avatar").textContent = u.name.charAt(0).toUpperCase();
    UI.toast("Welcome back, " + u.name.split(" ")[0] + "!", "success");
    rerender();
  }

  function signOut() {
    document.getElementById("app").hidden = true;
    document.getElementById("landing").hidden = false;
    document.getElementById("main").focus && document.getElementById("main").focus();
    UI.toast("Signed out. Your data stays saved in this browser.", "success");
  }

  // ---------- Wiring ----------
  function init() {
    DB.seed();
    document.getElementById("yr").textContent = new Date().getFullYear();
    var settings = DB.load("settings") || {};
    document.body.classList.toggle("dark", !!settings.dark);

    ["enter-app", "enter-app-2", "enter-app-3"].forEach(function (id) {
      document.getElementById(id).addEventListener("click", function () {
        DB.load("user") ? enterApp() : signIn();
      });
    });
    document.getElementById("logout").addEventListener("click", signOut);

    document.getElementById("date-chip").textContent = new Date().toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });

    document.querySelectorAll("#nav button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.view = b.dataset.view;
        document.querySelectorAll("#nav button").forEach(function (x) { x.classList.toggle("active", x === b); });
        document.getElementById("sidebar").classList.remove("open");
        document.getElementById("menu-btn").setAttribute("aria-expanded", "false");
        rerender();
      });
    });

    var menuBtn = document.getElementById("menu-btn");
    menuBtn.addEventListener("click", function () {
      var sb = document.getElementById("sidebar");
      var open = sb.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    // auto-enter if signed in before
    if (DB.load("user")) enterApp();
  }

  document.addEventListener("DOMContentLoaded", init);
})();