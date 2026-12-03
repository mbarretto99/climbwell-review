/* ClimbWell website interactions. Vanilla JS, no dependencies. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ---------- Page load / page transitions ---------- */
  function loaded() { requestAnimationFrame(function () { root.classList.add("is-loaded"); }); }
  if (document.readyState === "complete") loaded(); else window.addEventListener("load", loaded);
  setTimeout(loaded, 1400); // never hold the page hidden
  window.addEventListener("pageshow", function (e) { if (e.persisted) { root.classList.remove("leaving"); loaded(); } });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || reduce) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || a.target === "_blank" || /^(mailto|tel|https?):/i.test(href) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    root.classList.add("leaving");
    setTimeout(function () { window.location.href = href; }, 380);
  });

  /* ---------- Header: solid on scroll, hide on scroll down ---------- */
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".progress");
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 20);
      if (!document.body.classList.contains("menu-open")) header.classList.toggle("hide", y > 400 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove("hide");
    }
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var mb = document.querySelector(".menu-btn");
  if (mb) mb.addEventListener("click", function () {
    var open = document.body.classList.toggle("menu-open");
    mb.setAttribute("aria-expanded", open);
    var mm = document.querySelector(".mobile-menu");
    if (mm) mm.setAttribute("aria-hidden", !open);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) mb.click();
  });

  /* ---------- Reveal: fade in, and fade out again when scrolled back past ---------- */
  var revealEls = document.querySelectorAll("[data-reveal],[data-mask]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) en.target.classList.add("in");
        else if (en.boundingClientRect.top > 0) en.target.classList.remove("in"); // only fade out when it drops below the fold
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else revealEls.forEach(function (el) { el.classList.add("in"); });

  /* ---------- Parallax on photos ---------- */
  var px = [].slice.call(document.querySelectorAll("[data-parallax]"));
  if (px.length && !reduce) {
    var ticking = false;
    function para() {
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = "translate3d(0," + (p * -parseFloat(el.dataset.parallax || 40)) + "px,0)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true });
    para();
  }

  /* ---------- Hero arch slideshow (crossfade) ---------- */
  var arch = document.querySelector(".arch-photo");
  if (arch) {
    var imgs = arch.querySelectorAll("img");
    var dots = document.querySelectorAll(".arch-dots button");
    var cur = 0, timer;
    function show(n) {
      imgs[cur].classList.remove("on"); if (dots[cur]) dots[cur].classList.remove("on");
      cur = (n + imgs.length) % imgs.length;
      imgs[cur].classList.add("on"); if (dots[cur]) dots[cur].classList.add("on");
    }
    function start() { if (!reduce) timer = setInterval(function () { show(cur + 1); }, 5200); }
    dots.forEach(function (d, i) { d.addEventListener("click", function () { clearInterval(timer); show(i); start(); }); });
    start();
  }

  /* ---------- Spotlight on pathway cards ---------- */
  document.querySelectorAll(".path-card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- Which fits: desktop column highlight, mobile tabs ---------- */
  document.querySelectorAll(".fit").forEach(function (fit) {
    var tabs = fit.querySelectorAll(".fit-tabs button");
    var pill = fit.querySelector(".fit-tabs .pill");
    function select(i) {
      tabs.forEach(function (t, j) { t.setAttribute("aria-selected", i === j); });
      if (pill) pill.style.transform = "translateX(" + (i * 100) + "%)";
      fit.querySelectorAll(".c").forEach(function (c) { c.classList.toggle("show", +c.dataset.col === i); });
    }
    tabs.forEach(function (t, i) { t.addEventListener("click", function () { select(i); }); });
    select(0);
    // swipe between pathways on phones
    var sx = null;
    fit.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    fit.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) < 60) return;
      var curI = [].findIndex.call(tabs, function (t) { return t.getAttribute("aria-selected") === "true"; });
      select(Math.max(0, Math.min(2, curI + (dx < 0 ? 1 : -1))));
    });
    fit.querySelectorAll(".c").forEach(function (c) {
      c.addEventListener("mouseenter", function () { fit.querySelectorAll('.c[data-col="' + c.dataset.col + '"]').forEach(function (x) { x.classList.add("hl"); }); });
      c.addEventListener("mouseleave", function () { fit.querySelectorAll(".c.hl").forEach(function (x) { x.classList.remove("hl"); }); });
    });
  });

  /* ---------- Route: draw the dotted line and light the holds as you scroll ---------- */
  document.querySelectorAll(".route").forEach(function (route) {
    var svg = route.querySelector("svg.path");
    var steps = route.querySelectorAll(".step");
    var line;
    function build() {
      if (!svg) return;
      var rr = route.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + rr.width + " " + rr.height);
      var pts = [].map.call(steps, function (s) {
        var b = s.getBoundingClientRect();
        return [b.left - rr.left + 44, b.top - rr.top + 2];
      });
      if (!pts.length) return;
      var d = "M" + (pts[0][0] - 40) + "," + (pts[0][1] + 60);
      pts.forEach(function (p, i) {
        var prev = i ? pts[i - 1] : [pts[0][0] - 40, pts[0][1] + 60];
        var mx = (prev[0] + p[0]) / 2;
        d += " C" + mx + "," + prev[1] + " " + mx + "," + (p[1] - 26) + " " + p[0] + "," + (p[1] - 26);
      });
      svg.innerHTML = '<path class="base" d="' + d + '"/><path class="live" d="' + d + '"/>';
      line = svg.querySelector(".live");
      var len = line.getTotalLength();
      line.style.strokeDasharray = len;
      line.dataset.len = len;
      prog();
    }
    function prog() {
      var r = route.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25)));
      if (reduce) p = 1;
      if (line) line.style.strokeDashoffset = (1 - p) * line.dataset.len;
      steps.forEach(function (s, i) { s.classList.toggle("lit", p > (i + 0.6) / (steps.length + 0.4)); });
    }
    window.addEventListener("scroll", prog, { passive: true });
    window.addEventListener("resize", build);
    window.addEventListener("load", build);
    build();
  });

  /* ---------- Testimonials carousel ---------- */
  document.querySelectorAll("[data-quotes]").forEach(function (wrap) {
    var track = wrap.querySelector(".quotes");
    var bar = wrap.querySelector(".q-bar span");
    var items = track.children;
    function step(dir) {
      var w = items[0].getBoundingClientRect().width + 20;
      var max = track.scrollWidth - track.clientWidth;
      var next = track.scrollLeft + dir * w;
      if (next > max + 5) next = 0;
      if (next < -5) next = max;
      track.scrollTo({ left: next, behavior: reduce ? "auto" : "smooth" });
    }
    function upd() {
      var max = track.scrollWidth - track.clientWidth;
      if (bar) bar.style.width = (max > 0 ? Math.max(10, (track.scrollLeft / max) * 100) : 100) + "%";
    }
    track.addEventListener("scroll", upd, { passive: true }); upd();
    var p = wrap.querySelector("[data-prev]"), n = wrap.querySelector("[data-next]");
    if (p) p.addEventListener("click", function () { step(-1); });
    if (n) n.addEventListener("click", function () { step(1); });
    var auto = reduce ? null : setInterval(function () { step(1); }, 7000);
    ["pointerdown", "touchstart", "focusin"].forEach(function (ev) { wrap.addEventListener(ev, function () { clearInterval(auto); }, { passive: true }); });
  });

  /* ---------- FAQ: smooth open and close ---------- */
  document.querySelectorAll(".faq details").forEach(function (d) {
    var s = d.querySelector("summary"), a = d.querySelector(".ans");
    if (!a) return;
    s.addEventListener("click", function (e) {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        a.style.height = a.scrollHeight + "px";
        requestAnimationFrame(function () { a.style.height = "0px"; });
        setTimeout(function () { d.open = false; a.style.height = ""; }, 480);
      } else {
        d.open = true;
        var h = a.scrollHeight; a.style.height = "0px";
        requestAnimationFrame(function () { a.style.height = h + "px"; });
        setTimeout(function () { a.style.height = ""; }, 520);
      }
    });
  });

  /* ---------- Copy support item codes ---------- */
  document.querySelectorAll(".items code").forEach(function (c) {
    c.setAttribute("tabindex", "0"); c.setAttribute("role", "button");
    c.setAttribute("title", "Copy support item number");
    function copy() {
      var t = c.textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () {});
      c.classList.add("copied"); c.textContent = "Copied";
      setTimeout(function () { c.classList.remove("copied"); c.textContent = t; }, 1300);
    }
    c.addEventListener("click", copy);
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copy(); } });
  });

  /* ---------- "Where to start" finder (home) ---------- */
  var finder = document.querySelector("[data-finder]");
  if (finder) {
    var out = finder.querySelector(".finder-out");
    var R = {
      ndis: { t: "NDIS Support", p: "A good first step is a conversation with David. He gets to know the person and their goals, then suggests the right mix of support. It might be individual sessions, Integrated Care or group climbing.", h: "ndis-support.html", l: "About NDIS Support" },
      ep: { t: "Exercise Physiology", p: "An Exercise Physiologist can assess, set goals and build a plan around climbing. This suits injury, a health condition or a more complex physical need.", h: "exercise-physiology.html", l: "About Exercise Physiology" },
      coach: { t: "Private Coaching", p: "One-to-one coaching with a coach matched to the person. Good for confidence, fear, technique or getting ready for a group class.", h: "coaching.html", l: "About Private Coaching" },
      lead: { t: "Private Coaching: lead lessons", p: "Individual lead climbing lessons for climbers who already top rope and belay. Progress is based on demonstrated skill, not a set number of sessions.", h: "coaching.html#lead", l: "About lead lessons" },
      unsure: { t: "Not sure yet? That is fine.", p: "Tell us a little about the person and what you hope for. We will suggest a good place to start.", h: "contact.html", l: "Start a conversation" }
    };
    function decide() {
      var who = (finder.querySelector('input[name="who"]:checked') || {}).value;
      var goal = (finder.querySelector('input[name="goal"]:checked') || {}).value;
      var fund = (finder.querySelector('input[name="fund"]:checked') || {}).value;
      if (!goal && !fund) return;
      var k = "unsure";
      if (goal === "injury") k = "ep";
      else if (goal === "lead") k = "lead";
      else if (fund === "ndis") k = "ndis";
      else if (goal === "confidence" || goal === "technique") k = "coach";
      var r = R[k];
      var extra = "";
      if (fund === "ndisagency") extra = '<p class="small">We are not a registered NDIS provider, so we cannot claim from NDIA-managed funding. We support self-managed and plan-managed participants, and private clients.</p>';
      out.innerHTML = '<div class="res"><span class="eyebrow">A good place to start</span><h4>' + r.t + '</h4><p>' + r.p + '</p>' + extra + '<a class="link-arrow" href="' + r.h + '">' + r.l + '</a></div>';
    }
    finder.addEventListener("change", decide);
  }

  /* ---------- Enquiry form (front end only) ---------- */
  document.querySelectorAll("form[data-enquiry]").forEach(function (form) {
    var steps = form.querySelectorAll(".fstep");
    var ind = form.querySelectorAll(".steps-ind span");
    var cur = 0;
    var params = new URLSearchParams(location.search);
    var pre = params.get("about");
    if (pre) { var r = form.querySelector('input[name="looking"][value="' + pre + '"]'); if (r) r.checked = true; }
    function go(n) {
      steps[cur].classList.remove("on");
      cur = n;
      steps[cur].classList.add("on");
      ind.forEach(function (s, i) { s.classList.toggle("done", i <= cur); });
      var f = steps[cur].querySelector("input,textarea,select");
      if (f && window.innerWidth > 700) f.focus({ preventScroll: true });
    }
    function valid(step) {
      var ok = true;
      step.querySelectorAll("[required]").forEach(function (f) {
        var fld = f.closest(".field");
        var good = f.value.trim().length > 0;
        if (f.name === "contact" && good) good = /@/.test(f.value) || /\d{8,}/.test(f.value.replace(/\D/g, ""));
        if (fld) fld.classList.toggle("err", !good);
        if (!good) ok = false;
      });
      return ok;
    }
    form.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { if (valid(steps[cur])) go(cur + 1); }); });
    form.querySelectorAll("[data-back]").forEach(function (b) { b.addEventListener("click", function () { go(cur - 1); }); });
    form.querySelectorAll("input,textarea").forEach(function (f) { f.addEventListener("input", function () { var fl = f.closest(".field"); if (fl) fl.classList.remove("err"); }); });
    if (ind[0]) ind[0].classList.add("done");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!valid(steps[cur])) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var endpoint = form.getAttribute("data-endpoint");
      var done = function () {
        form.innerHTML = '<div class="done-state" role="status"><svg viewBox="0 0 84 84" fill="none"><circle cx="42" cy="42" r="38" stroke="#0A74FF" stroke-width="4"/><path d="M26 43l11 11 22-24" stroke="#0A4D94" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>Thanks, ' + (data.name ? data.name.split(" ")[0] : "we have it") + '.</h3><p>We will read this properly and come back to you with a suggested next step. If it is easier to talk, call us on 0466 969 829.</p></div>';
      };
      if (endpoint) {
        fetch(endpoint, { method: "POST", headers: { "Accept": "application/json" }, body: new FormData(form) }).then(done).catch(done);
      } else {
        // No backend connected yet: keep a local copy so the flow can be tested.
        try { var all = JSON.parse(localStorage.getItem("cw-enquiries") || "[]"); all.push(Object.assign({ at: new Date().toISOString() }, data)); localStorage.setItem("cw-enquiries", JSON.stringify(all)); } catch (err) {}
        setTimeout(done, 500);
      }
    });
  });

  /* ---------- Review mode toggle for CONFIRM notes ---------- */
  var rt = document.querySelector(".review-toggle");
  if (rt) {
    try { if (localStorage.getItem("cw-clean") === "1") document.body.classList.add("clean"); } catch (e) {}
    rt.addEventListener("click", function () {
      var c = document.body.classList.toggle("clean");
      try { localStorage.setItem("cw-clean", c ? "1" : "0"); } catch (e) {}
      rt.querySelector("span").textContent = c ? "Show review notes" : "Hide review notes";
    });
    if (document.body.classList.contains("clean")) rt.querySelector("span").textContent = "Show review notes";
  }

  var yr = document.querySelector("[data-year]");
  if (yr) yr.textContent = new Date().getFullYear();
})();
