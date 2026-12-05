(function () {
  "use strict";
  var P = window.PROFILE;
  if (!P) return;
  var me = P.person;

  // ---------- helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function chips(list) {
    return '<div class="chips">' + list.map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("") + "</div>";
  }
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = "IntersectionObserver" in window && !reduce;

  // ---------- experience, counted from career.start so it never needs a manual update ----------
  var Experience = {
    // Whole months from "YYYY-MM" to `now`, or null if the start is missing or in the future.
    monthsSince: function (start, now) {
      var m = /^(\d{4})-(\d{2})$/.exec(start || "");
      if (!m || +m[2] < 1 || +m[2] > 12) return null;
      var total = (now.getFullYear() - +m[1]) * 12 + (now.getMonth() + 1 - +m[2]);
      return total < 0 ? null : total;
    },
    long: function (total) {
      var y = Math.floor(total / 12), r = total % 12, parts = [];
      if (y) parts.push(y + (y === 1 ? " year" : " years"));
      if (r) parts.push(r + (r === 1 ? " month" : " months"));
      return parts.join(" ") || "Under a month";
    },
  };
  window.Experience = Experience; // used by the tests

  var months = Experience.monthsSince(me.career && me.career.start, new Date());
  var exp = months == null ? me.career.fallback : Experience.long(months);
  function fill(text) {
    return String(text).replace(/\{experience\}/g, exp);
  }

  // ---------- simple bindings ----------
  var binds = {
    name: me.name,
    headline: me.headline,
    company: me.company,
    tagline: me.tagline,
    summary: me.summary,
    where: me.where,
    focusLower: me.focus.charAt(0).toLowerCase() + me.focus.slice(1),
  };
  $all("[data-bind]").forEach(function (el) {
    var v = binds[el.getAttribute("data-bind")];
    if (v != null) el.textContent = fill(v);
  });

  // ---------- links: a URL shows the button, "" or null hides it ----------
  $all("[data-link]").forEach(function (el) {
    var key = el.getAttribute("data-link");
    var url = me.links[key];
    if (!url) { el.remove(); return; }
    el.href = key === "email" ? "mailto:" + url : url;
  });
  // A row of buttons always keeps one solid button: if the main one is hidden, the next one takes its place.
  $all(".cta-row").forEach(function (row) {
    if (row.querySelector(".btn:not(.btn-ghost)")) return;
    var next = row.querySelector(".btn-ghost");
    if (next) next.classList.remove("btn-ghost");
  });

  // ---------- at a glance: small cards with line icons ----------
  var ICONS = {
    domain: '<path d="M3 9.5 12 4.5l9 5"/><path d="M5.5 10.5v7M10 10.5v7M14 10.5v7M18.5 10.5v7"/><path d="M3.5 20h17"/>',
    experience: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    focus: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.9" fill="currentColor"/>',
    education: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.8V16c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.2"/><path d="M21.5 9.5v5"/>',
    locations: '<path d="M12 20.5s-6.5-5.6-6.5-10.4a6.5 6.5 0 0 1 13 0c0 4.8-6.5 10.4-6.5 10.4z"/><circle cx="12" cy="10" r="2.4"/>',
  };
  function icon(label) {
    var p = ICONS[String(label).toLowerCase()];
    return p ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>" : "";
  }
  $("#glance").innerHTML = me.glance.map(function (g, i) {
    return '<div style="--i:' + i + '"><dt>' + icon(g.label) + "<span>" + esc(g.label) + "</span></dt><dd>" + esc(fill(g.value)) + "</dd></div>";
  }).join("");

  // ---------- achievements ----------
  // A number whose digits roll into place like an odometer when the card scrolls into view.
  var digitIndex = 0;
  function rolling(n) {
    var strip = "";
    for (var k = 0; k <= 9; k++) strip += "<span>" + k + "</span>";
    return String(n).split("").map(function (d) {
      return '<span class="digit" style="--d:' + d + ";--k:" + digitIndex++ + '">' +
        '<span class="digit-final">' + d + '</span><span class="digit-strip">' + strip + "</span></span>";
    }).join("");
  }
  // Before → after figure: the headline number, two bars on one baseline, and the change worked out from the profile.
  function beforeAfter(f) {
    var less = Math.round(((f.from - f.to) / f.from) * 100);
    var said = f.caption + ": about " + f.from + " " + f.unit + " before, " + f.to + " " + f.unit + " after, about " + less + "% less.";
    function bar(name, value, cls) {
      return '<div class="bar-row ' + cls + '"><span class="bar-name">' + name + "</span>" +
        '<span class="bar-plot"><span class="bar" style="--f:' + (value / f.from).toFixed(3) + '"></span></span></div>';
    }
    return (
      '<div class="fig" role="img" aria-label="' + esc(said) + '">' +
        '<p class="fig-num">' + rolling(f.from) + '<span class="fig-arrow">→</span>' + rolling(f.to) +
          '<span class="fig-unit">' + esc(f.unit) + "</span></p>" +
        '<div class="bars">' + bar("Before", f.from, "is-before") + bar("After", f.to, "is-after") + "</div>" +
        '<p class="fig-caption">' + esc(f.caption) + " · about " + less + "% less</p>" +
      "</div>"
    );
  }
  var projectTitle = {};
  P.projects.forEach(function (p) { projectTitle[p.id] = p.title; });
  $("#achievement-grid").innerHTML = (P.achievements || []).map(function (a, i) {
    var link = a.project
      ? '<a class="ach-link" href="#project-' + esc(a.project) + '" aria-label="See the project: ' + esc(projectTitle[a.project] || a.title) + '">See the project <span class="arrow down" aria-hidden="true">↓</span></a>'
      : '<a class="ach-link" href="#experience">See the role <span class="arrow down" aria-hidden="true">↓</span></a>';
    return (
      '<article class="achievement' + (i === 0 ? " is-featured" : "") + '" style="--i:' + i + '">' +
        '<p class="ach-kind">' + esc(a.label) + "</p>" +
        "<h3>" + esc(a.title) + "</h3>" +
        '<p class="ach-text">' + esc(fill(a.text)) + "</p>" +
        (a.figure ? beforeAfter(a.figure) : "") +
        link +
      "</article>"
    );
  }).join("");

  // Awards and certifications appear only once the profile lists some.
  var recognition = [["Awards", P.awards], ["Certifications", P.certifications]].filter(function (g) { return g[1] && g[1].length; });
  if (!recognition.length) $("#recognition").remove();
  else $("#recognition").innerHTML = recognition.map(function (g) {
    return '<div class="recog"><h3>' + esc(g[0]) + "</h3><ul>" + g[1].map(function (r) {
      return "<li><strong>" + esc(r.title) + "</strong><span>" + [r.by, r.year].filter(Boolean).map(esc).join(" · ") + "</span></li>";
    }).join("") + "</ul></div>";
  }).join("");

  // ---------- experience + education ----------
  var jobs = P.experience.map(function (j) {
    return (
      '<li class="job">' +
        '<div class="job-head">' +
          (j.domain ? '<p class="job-kind">' + esc(j.domain) + "</p>" : "") +
          "<h3>" + esc(j.role) + ' <span class="org">· ' + esc(j.org) + "</span></h3>" +
          (j.period ? '<span class="when">' + esc(j.period) + "</span>" : "") +
        "</div>" +
        "<ul>" + j.brief.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
        chips(j.stack) +
      "</li>"
    );
  });
  var edu = P.education.map(function (e) {
    return (
      '<li class="job edu">' +
        '<div class="job-head"><p class="job-kind">Education</p><h3>' + esc(e.degree) + "</h3>" +
        '<p class="edu-school">' + esc(e.school) + "</p></div>" +
        (e.year ? '<p class="edu-year">' + esc(e.year) + "</p>" : "") +
      "</li>"
    );
  });
  $("#timeline").innerHTML = jobs.concat(edu).join("");

  // ---------- projects ----------
  $("#projects").innerHTML = P.projects.map(function (p) {
    return (
      '<li class="project" id="project-' + esc(p.id) + '">' +
        '<p class="project-kind">' + esc(p.label) + "</p>" +
        "<h3>" + esc(p.title) + "</h3>" +
        '<p class="project-summary">' + esc(p.summary) + "</p>" +
        chips(p.tech) +
      "</li>"
    );
  }).join("");

  // ---------- skills ----------
  $("#skills-grid").innerHTML = P.skills.map(function (g) {
    return '<div class="skill-group"><h3>' + esc(g.group) + "</h3>" + chips(g.items) + "</div>";
  }).join("");

  // ---------- tools band (the second copy keeps the band full while it slides) ----------
  var tools = [];
  P.skills.forEach(function (g) {
    if (/^(automation|languages|mobile|tools)$/i.test(g.group)) {
      g.items.forEach(function (t) { if (tools.indexOf(t) < 0 && !/execution/i.test(t)) tools.push(t); });
    }
  });
  var toolList = tools.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  $("#ticker").innerHTML = "<ul>" + toolList + '</ul><ul aria-hidden="true">' + toolList + "</ul>";

  // ---------- local time in India, for remote and overseas recruiters ----------
  var clock = $("#clock");
  function tick() {
    var t = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date());
    clock.textContent = "Local time in India · " + t + " IST";
  }
  tick();
  setInterval(tick, 30000);

  // ---------- roles ----------
  $("#roles").innerHTML = me.roles.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("");

  $("#year").textContent = new Date().getFullYear();

  // ---------- light / charcoal picker: only where the page sets window.PALETTE_PICKER (the preview) ----------
  var PALETTES = [
    { id: "light", name: "Light", swatch: "linear-gradient(135deg,#f5f5f7 50%,#c41b37 50%)" },
    { id: "dark", name: "Charcoal", swatch: "linear-gradient(135deg,#1c1d20 50%,#ff5c77 50%)" },
  ];
  if (window.PALETTE_PICKER) {
    var root = document.documentElement;
    var picker = document.createElement("div");
    picker.className = "palette-picker";
    picker.setAttribute("role", "group");
    picker.setAttribute("aria-label", "Colour theme");
    picker.innerHTML = PALETTES.map(function (p) {
      return '<button type="button" data-p="' + p.id + '" aria-pressed="' + (root.getAttribute("data-palette") === p.id) + '">' +
        '<i style="background:' + p.swatch + '"></i>' + esc(p.name) + "</button>";
    }).join("");
    picker.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      root.setAttribute("data-palette", b.getAttribute("data-p"));
      $all(".palette-picker button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
    document.body.appendChild(picker);
  }

  // ---------- shelves: arrow buttons, disabled at either end ----------
  $all("[data-shelf]").forEach(function (shelf) {
    var track = shelf.querySelector(".shelf-track");
    var prev = shelf.querySelector('[data-dir="-1"]'), next = shelf.querySelector('[data-dir="1"]');
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      shelf.classList.toggle("is-static", max <= 2);
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    }
    function step(dir) {
      var card = track.firstElementChild;
      var by = Math.max(card ? card.getBoundingClientRect().width + 20 : 320, track.clientWidth * 0.7);
      track.scrollBy({ left: dir * by, behavior: reduce ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  // ---------- motion ----------
  // Section headlines rise word by word, keeping their two tones. Screen readers get the plain sentence.
  if (motion) {
    $all("main h2").forEach(function (h) {
      var plain = h.textContent.replace(/\s+/g, " ").trim();
      var i = 0, words = [];
      Array.prototype.forEach.call(h.childNodes, function (node) {
        var cls = node.nodeType === 1 ? node.getAttribute("class") : "";
        node.textContent.split(/\s+/).filter(Boolean).forEach(function (w) {
          words.push('<span class="w"><span' + (cls ? ' class="' + esc(cls) + '"' : "") + ' style="--i:' + i++ + '">' + esc(w) + "</span></span>");
        });
      });
      h.innerHTML = '<span class="sr-only">' + esc(plain) + '</span><span class="words" aria-hidden="true">' + words.join(" ") + "</span>";
    });
  }

  // Blocks fade up as they scroll into view; blocks that arrive together cascade, and shelf cards slide in from the right.
  // Once a block has settled, the reveal classes come off so hover effects run at their own speed.
  if (motion) {
    var targets = $all(".section-head, .shelf, .recog, .job, .project, .skill-group, .ai-card, .contact-card, .roles, .contact .cta-row");
    targets.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, delay = Math.min(n++, 6) * 90;
        io.unobserve(el);
        el.style.setProperty("--delay", delay + "ms");
        el.classList.add("in");
        setTimeout(function () {
          el.classList.remove("reveal", "in");
          el.style.removeProperty("--delay");
        }, delay + 2600);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  }

  // On scroll: the nav's progress line, the hero drifting apart, and the tools band sliding sideways.
  var nav = $(".nav"), hero = $(".hero"), band = $(".ticker"), bandTrack = $("#ticker"), queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      var y = window.scrollY, vh = window.innerHeight;
      var max = document.documentElement.scrollHeight - vh;
      nav.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
      nav.classList.toggle("is-scrolled", y > 8);
      if (!motion) return;
      hero.style.setProperty("--hp", Math.min(1, Math.max(0, y / (hero.offsetHeight || 1))).toFixed(4));
      var r = band.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        // Slides at about half the scroll speed, from the moment the band comes into view (or from the top, if it starts in view).
        var from = Math.max(0, r.top + y - vh);
        bandTrack.style.setProperty("--shift", (-0.5 * Math.max(0, y - from)).toFixed(1) + "px");
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // The nav underlines the section in view.
  if ("IntersectionObserver" in window) {
    var navLinks = $all('.nav-links a[href^="#"]');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (e.target.id && a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $all(".hero, main > .section").forEach(function (el) { spy.observe(el); });
  }
})();
