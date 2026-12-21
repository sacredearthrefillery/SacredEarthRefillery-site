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
      if (!evs.length) return; // nothing dated coming up: the section stays hidden
      var sec = document.getElementById("upcoming");
      if (sec) sec.hidden = false;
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

  /* ----- Wildflower meadow behind the hero logo -----
     Three layers of flowers and grasses sway in the breeze; the layers shift a little
     with the mouse and with scrolling, so the meadow feels deep. Butterflies drift by. */
  var meadow = document.querySelector(".hero-meadow");
  if (meadow && meadow.getContext) {
    var ctx = meadow.getContext("2d");
    var COLORS = ["#E59A45", "#CE5531", "#9D3122", "#E59A45", "#CE5531", "#9BBEA3", "#897D31", "#F6E2C6"];
    var STEMS = ["#897D31", "#6F7A3A", "#9BBEA3", "#5E6B32"];
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var W = 0, H = 0, plants = [], flies = [], mx = 0, tmx = 0, sy = 0, running = false, raf = 0;
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

    var build = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = meadow.clientWidth; H = meadow.clientHeight;
      meadow.width = W * dpr; meadow.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      plants = [];
      // depth: 0 = far (small, pale, slow), 2 = near (big, bold)
      [0, 1, 2].forEach(function (d) {
        var count = Math.round(W / [9, 14, 22][d]);
        for (var i = 0; i < count; i++) {
          var kind = Math.random();
          plants.push({
            d: d, x: rnd(-20, W + 20),
            h: H * rnd([0.3, 0.4, 0.45][d], [0.5, 0.62, 0.8][d]),
            phase: rnd(0, Math.PI * 2), speed: rnd(0.5, 0.9) * [0.7, 0.85, 1][d],
            sway: rnd(4, 10) * [0.6, 0.9, 1.3][d],
            type: kind < 0.22 ? "grass" : kind < 0.5 ? "daisy" : kind < 0.82 ? "poppy" : "bud",
            r: rnd(3.5, 6.5) * [0.9, 1.5, 2.4][d],
            color: pick(COLORS), stem: pick(STEMS), lean: rnd(-0.15, 0.15)
          });
        }
      });
      plants.sort(function (a, b) { return a.d - b.d; });
      flies = [];
      for (var k = 0; k < Math.max(2, Math.round(W / 420)); k++) {
        flies.push({ x: rnd(0, W), y: rnd(H * 0.15, H * 0.6), vx: rnd(0.25, 0.5) * (Math.random() < 0.5 ? -1 : 1), phase: rnd(0, 6), color: pick(["#E59A45", "#CE5531", "#255556"]) });
      }
    };

    var drawFlower = function (p, x, y) {
      ctx.save(); ctx.translate(x, y);
      if (p.type === "daisy") {
        ctx.fillStyle = p.d === 0 ? "#FBF3E4" : "#FFFDF7";
        for (var i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4);
          ctx.beginPath(); ctx.ellipse(p.r * 1.1, 0, p.r * 0.95, p.r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#E59A45"; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.55, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === "poppy") {
        ctx.fillStyle = p.color;
        for (var j = 0; j < 5; j++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath(); ctx.arc(p.r * 0.75, 0, p.r * 0.85, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#3B2210"; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.35, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.55, p.r * 0.95, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    var frame = function (t) {
      t = (t || 0) / 1000;
      mx += (tmx - mx) * 0.05;
      ctx.clearRect(0, 0, W, H);
      var breeze = Math.sin(t * 0.35) * 0.6 + 0.4; // gusts come and go
      var hillDrawn = -1;
      var hill = function (d) {
        var base = H * [0.72, 0.84, 0.95][d] + sy * (d + 1) * 0.08, amp = H * [0.07, 0.05, 0.035][d], off = mx * (d + 1) * 6;
        ctx.globalAlpha = [0.35, 0.45, 0.55][d];
        ctx.fillStyle = ["#DCE6D2", "#C9D9C3", "#F6E2C6"][d];
        ctx.beginPath(); ctx.moveTo(0, H);
        for (var x = 0; x <= W + 20; x += 20) ctx.lineTo(x, base - Math.sin((x + off) * [0.004, 0.006, 0.009][d] + d * 2) * amp);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      };
      for (var i = 0; i < plants.length; i++) {
        var p = plants[i];
        if (p.d !== hillDrawn) { hill(p.d); hillDrawn = p.d; }
        var depthShift = (p.d + 1) * 6;
        var bx = p.x + mx * depthShift, by = H + sy * (p.d + 1) * 0.08;
        var bend = Math.sin(t * p.speed + p.phase + p.x * 0.01) * p.sway * (0.6 + breeze * 0.6) + p.lean * p.h;
        var tx = bx + bend, ty = by - p.h;
        ctx.globalAlpha = [0.5, 0.75, 1][p.d];
        ctx.strokeStyle = p.stem; ctx.lineCap = "round";
        if (p.type === "grass") {
          ctx.lineWidth = [1, 1.4, 2][p.d];
          for (var g = -1; g <= 1; g++) {
            ctx.beginPath(); ctx.moveTo(bx + g * 3, by);
            ctx.quadraticCurveTo(bx + g * 4 + bend * 0.3, by - p.h * 0.55, tx + g * 6 + bend * 0.4, ty + Math.abs(g) * p.h * 0.18);
            ctx.stroke();
          }
        } else {
          ctx.lineWidth = [1.1, 1.6, 2.4][p.d];
          ctx.beginPath(); ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx + bend * 0.25, by - p.h * 0.5, tx, ty); ctx.stroke();
          // a leaf partway up
          ctx.fillStyle = p.stem;
          ctx.beginPath(); ctx.ellipse(bx + bend * 0.15 + 5, by - p.h * 0.35, p.r * 0.9, p.r * 0.3, -0.6, 0, Math.PI * 2); ctx.fill();
          drawFlower(p, tx, ty);
        }
      }
      ctx.globalAlpha = 0.9;
      flies.forEach(function (f) {
        if (!reduce) {
          f.x += f.vx; f.y += Math.sin(t * 1.3 + f.phase) * 0.35;
          if (f.x > W + 30) f.x = -30; if (f.x < -30) f.x = W + 30;
        }
        var flap = Math.abs(Math.sin(t * 9 + f.phase)) * 0.8 + 0.2;
        ctx.save(); ctx.translate(f.x + mx * 20, f.y); ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.ellipse(-4 * flap, -2, 5 * flap, 4, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(4 * flap, -2, 5 * flap, 4, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#3B2210"; ctx.fillRect(-0.8, -5, 1.6, 8);
        ctx.restore();
      });
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(frame);
    };

    var start = function () { if (!running && !reduce) { running = true; raf = requestAnimationFrame(frame); } };
    var stop = function () { running = false; cancelAnimationFrame(raf); };
    build(); frame(4000);
    if (!reduce) {
      window.addEventListener("mousemove", function (e) { tmx = (e.clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
      window.addEventListener("scroll", function () { sy = window.scrollY; }, { passive: true });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(meadow);
      } else { start(); }
      document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    }
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (!running) frame(4000); }, 200); });
  }

  /* ----- Closed-loop diagram (refillery page) -----
     A dot travels around the circle; the step it is on lights up in the diagram and the list.
     Tapping a step (or a number) jumps the dot there. Reduced motion: no travelling, tapping still works. */
  var loopSvg = document.querySelector(".loop-diagram");
  if (loopSvg) {
    var dot = loopSvg.querySelector(".loop-dot");
    var nodes = loopSvg.querySelectorAll(".loop-node");
    var stepEls = document.querySelectorAll(".loop-step");
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var LAP = 16000, t0 = performance.now(), offset = 0, current = -1, loopRunning = false;
    var setActive = function (i) {
      if (i === current) return; current = i;
      for (var k = 0; k < nodes.length; k++) nodes[k].classList.toggle("is-active", k === i);
      for (var m = 0; m < stepEls.length; m++) stepEls[m].classList.toggle("is-active", m === i);
    };
    var place = function (frac) {
      var a = frac * Math.PI * 2 - Math.PI / 2;
      dot.setAttribute("cx", (200 + 140 * Math.cos(a)).toFixed(1));
      dot.setAttribute("cy", (200 + 140 * Math.sin(a)).toFixed(1));
      setActive(Math.floor(((frac + 0.125) % 1) * 4));
    };
    var loopTick = function (now) {
      if (!loopRunning) return;
      place((((now - t0) / LAP) + offset) % 1);
      requestAnimationFrame(loopTick);
    };
    var jump = function (i) {
      offset = i / 4 - ((performance.now() - t0) / LAP) % 1;
      if (offset < 0) offset += 1;
      place(i / 4);
    };
    for (var n = 0; n < nodes.length; n++) (function (i) { nodes[i].addEventListener("click", function () { jump(i); }); })(n);
    for (var q = 0; q < stepEls.length; q++) (function (i) {
      stepEls[i].querySelector("button").addEventListener("click", function () { jump(i); });
    })(q);
    place(0);
    if (!still) {
      var loopStart = function () { if (!loopRunning) { loopRunning = true; requestAnimationFrame(loopTick); } };
      var loopStop = function () { loopRunning = false; };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { en[0].isIntersecting ? loopStart() : loopStop(); }).observe(loopSvg);
      } else { loopStart(); }
    }
  }
})();
