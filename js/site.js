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

  /* ----- Hand-picked Instagram posts: show arrows when there's more than one ----- */
  var track = document.getElementById("insta-feed");
  if (track && !track.getAttribute("data-feed") && track.querySelectorAll(".insta-slide").length > 1) {
    document.querySelectorAll(".insta-arrow").forEach(function (b) {
      b.hidden = false;
      b.addEventListener("click", function () {
        var slide = track.querySelector(".insta-slide");
        track.scrollBy({ left: +b.getAttribute("data-dir") * ((slide ? slide.getBoundingClientRect().width : 340) + 18) });
      });
    });
  }

  /* ----- Instagram feed (homepage) -----
     Reads a Behold.so JSON feed link from data-feed on #insta-feed.
     With no link, the "See our latest posts" card stays. */
  var insta = document.getElementById("insta-feed");
  var feedUrl = insta && insta.getAttribute("data-feed");
  if (insta && feedUrl) {
    fetch(feedUrl).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
      var imgOf = function (p) {
        var sz = p.sizes || {};
        return (sz.medium && sz.medium.mediaUrl) || p.thumbnailUrl || (p.mediaType !== "VIDEO" && p.mediaUrl) || "";
      };
      var posts = (Array.isArray(data) ? data : data.posts || []).filter(imgOf).slice(0, 12);
      if (!posts.length) return;
      insta.innerHTML = posts.map(function (p) {
        var img = imgOf(p);
        var cap = String(p.prunedCaption || p.caption || "").replace(/\s+/g, " ");
        if (cap.length > 110) cap = cap.slice(0, 107) + "…";
        var kind = p.mediaType === "VIDEO" ? "Video" : p.mediaType === "CAROUSEL_ALBUM" ? "More photos" : "";
        return '<a class="insta-post" href="' + esc(safeUrl(p.permalink)) + '" target="_blank" rel="noopener">' +
          '<img src="' + esc(safeUrl(img)) + '" alt="' + esc(cap || "Instagram post from Sacred Earth Refillery") + '" loading="lazy">' +
          (kind ? '<span class="kind">' + kind + "</span>" : "") +
          (cap ? '<span class="cap">' + esc(cap) + "</span>" : "") + "</a>";
      }).join("");
      var arrows = document.querySelectorAll(".insta-arrow");
      var step = function (dir) {
        var card = insta.querySelector(".insta-post");
        var w = card ? card.getBoundingClientRect().width + 18 : 300;
        var atEnd = insta.scrollLeft + insta.clientWidth >= insta.scrollWidth - 4;
        if (dir > 0 && atEnd) insta.scrollTo({ left: 0 }); else insta.scrollBy({ left: dir * w });
      };
      arrows.forEach(function (b) {
        b.hidden = false;
        b.addEventListener("click", function () { step(+b.getAttribute("data-dir")); });
      });
      // Gentle auto-slide every 5 seconds; pauses while someone is touching or hovering.
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var paused = false;
        ["mouseenter", "touchstart", "focusin"].forEach(function (ev) { insta.addEventListener(ev, function () { paused = true; }, { passive: true }); });
        ["mouseleave", "touchend", "focusout"].forEach(function (ev) { insta.addEventListener(ev, function () { setTimeout(function () { paused = false; }, 4000); }, { passive: true }); });
        setInterval(function () { if (!paused && !document.hidden) step(1); }, 5000);
      }
    }).catch(function () { /* keep the fallback card */ });
  }

  /* ----- Tap a photo to see it big ----- */
  var pics = [];
  document.querySelectorAll(".photo-grid img, .how-photos img, .gallery img, .yoga-card img").forEach(function (img) {
    pics.push(img); img.classList.add("zoomable"); img.setAttribute("tabindex", "0"); img.setAttribute("role", "button");
  });
  if (pics.length) {
    var lb = document.createElement("div");
    lb.className = "lightbox"; lb.hidden = true;
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo");
    lb.innerHTML = '<img alt=""><p></p><button class="lb-close" aria-label="Close">&times;</button>' +
      '<button class="lb-prev" aria-label="Previous photo">&larr;</button><button class="lb-next" aria-label="Next photo">&rarr;</button>';
    document.body.appendChild(lb);
    var big = lb.querySelector("img"), cap = lb.querySelector("p"), cur = 0, last = null;
    var show = function (i) { cur = (i + pics.length) % pics.length; big.src = pics[cur].currentSrc || pics[cur].src; big.alt = pics[cur].alt; cap.textContent = pics[cur].alt; };
    var open = function (i) { last = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); };
    var close = function () { lb.hidden = true; document.body.style.overflow = ""; if (last) last.focus(); };
    pics.forEach(function (img, i) {
      img.addEventListener("click", function () { open(i); });
      img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(cur - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
    // Swipe on phones
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    });
  }

  /* ----- Daisy field video behind the hero -----
     People who ask their device for less motion get the still photo instead. */
  var heroVid = document.querySelector(".hero-video");
  if (heroVid) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroVid.removeAttribute("autoplay"); heroVid.pause();
    } else {
      var p = heroVid.play && heroVid.play();
      if (p && p.catch) p.catch(function () {});
    }
  }
})();
