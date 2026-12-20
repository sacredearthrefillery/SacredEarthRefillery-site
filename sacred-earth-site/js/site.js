/* Sacred Earth Refillery — small helpers.
   Reads content/hours.json and content/events.json and fills the page.
   You shouldn't need to edit this file to change the schedule or events. */

document.documentElement.classList.add("js");

(function () {
  // Base path for content files ("" on the homepage, "../" on /events/)
  var base = document.body.getAttribute("data-base") || "";
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^(https?:|mailto:|tel:)/i.test(u || "") ? u : "#"; }
  function getJSON(path) {
    return fetch(base + path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }
  function parseDate(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function upcoming(events) {
    var t = today();
    return (events || [])
      .filter(function (e) { return e && e.title && e.date && parseDate(e.date) >= t; })
      .sort(function (a, b) { return parseDate(a.date) - parseDate(b.date); });
  }
  function mapUrl(e) {
    if (e.mapLink) return e.mapLink;
    if (e.address) return "https://maps.google.com/?q=" + encodeURIComponent(e.address);
    return "";
  }

  /* ----- Mobile nav ----- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") nav.classList.remove("open"); });
  }

  /* ----- Reveal on scroll ----- */
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  /* ----- Shop hours (homepage) ----- */
  var hoursEl = document.getElementById("hours");
  if (hoursEl) {
    getJSON("content/hours.json").then(function (data) {
      var set = function (id, text, href) {
        var el = document.getElementById(id);
        if (!el) return;
        if (text) el.textContent = text;
        if (href) el.setAttribute("href", safeUrl(href));
      };
      var map = data.mapLink || (data.address ? "https://maps.google.com/?q=" + encodeURIComponent(data.address) : "");
      set("shop-address", data.address, map);
      set("shop-directions", null, map);
      if (data.phone) set("shop-phone", data.phone, "tel:" + data.phone.replace(/[^0-9+]/g, ""));
      set("hours-note", data.note);
      var todayName = DAYS[new Date().getDay()];
      hoursEl.innerHTML = (data.hours || []).filter(function (h) { return h && h.day; }).map(function (h) {
        var closed = /closed/i.test(h.hours || "");
        return '<li class="' + (h.day === todayName ? "today" : "") + (closed ? " closed" : "") + '">' +
          '<span class="day">' + esc(h.day) + '</span><span class="where">' + esc(h.hours || "") + "</span></li>";
      }).join("");
    }).catch(function () {});
  }

  /* ----- Next-event banner (homepage) ----- */
  var banner = document.getElementById("event-banner");
  if (banner) {
    getJSON("content/events.json").then(function (data) {
      var next = upcoming(data.events)[0];
      if (!next) return;
      var d = parseDate(next.date);
      banner.querySelector("h2").textContent = next.title;
      banner.querySelector("p").textContent =
        DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate() +
        (next.time ? " · " + next.time : "") + (next.location ? " · " + next.location : "");
      banner.classList.add("show");
    }).catch(function () {});
  }

  /* ----- Events page ----- */
  var list = document.getElementById("event-list");
  if (list) {
    getJSON("content/events.json").then(function (data) {
      var evs = upcoming(data.events);
      if (!evs.length) return; // the "no events" message stays
      list.innerHTML = evs.map(function (e) {
        var d = parseDate(e.date);
        var url = mapUrl(e);
        var when = [e.time, e.location].filter(Boolean).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("");
        var links = (e.links || []).filter(function (l) { return l && l.url; }).map(function (l, i) {
          return '<a class="btn ' + (i === 0 ? "btn--solid" : "btn--ghost") + '" href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener">' + esc(l.label || "Learn more") + "</a>";
        });
        if (url) links.push('<a class="btn btn--ghost" href="' + esc(safeUrl(url)) + '" target="_blank" rel="noopener">Directions</a>');
        return '<article class="event reveal in">' +
          '<div class="date"><div class="mon">' + MONTHS[d.getMonth()] + '</div><div class="num">' + d.getDate() + '</div><div class="dow">' + DAYS[d.getDay()] + "</div></div>" +
          "<div><h2>" + esc(e.title) + "</h2>" +
          (when ? '<div class="when">' + when + "</div>" : "") +
          (e.address ? '<div class="when">' + esc(e.address) + "</div>" : "") +
          (e.description ? '<p class="desc">' + esc(e.description) + "</p>" : "") +
          (links.length ? '<div class="links">' + links.join("") + "</div>" : "") +
          "</div></article>";
      }).join("");
    }).catch(function () {});
  }

  /* ----- Footer year ----- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
