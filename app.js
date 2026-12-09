/* AAPDU 2026 — scroll story interactions */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------ animation prep */
  // add stagger / animation classes at runtime so the HTML stays clean
  $$(".chtext").forEach(function (t) { t.classList.add("reveal-group"); });
  $$(".chtext > *").forEach(function (el, i) { el.classList.add("pop"); el.style.setProperty("--d", (i * 140) + "ms"); });
  $$(".tmonth").forEach(function (m) {
    var h = $("h4", m);
    if (h) h.classList.add("pop");
    $$(".chip", m).forEach(function (c, i) { c.classList.add("pop"); c.style.setProperty("--d", Math.min(i * 28, 700) + "ms"); });
  });
  $$(".qgrid .qcard").forEach(function (q, i) { q.style.setProperty("--d", ((i % 3) * 110) + "ms"); });
  $$(".fin-text > *, .letter-inner > *, .pro-text > *").forEach(function (el, i) {
    el.classList.add("pop", "up");
    el.style.setProperty("--d", (i * 150) + "ms");
  });
  $$(".endcard > *").forEach(function (el, i) { el.classList.add("pop", "up"); el.style.setProperty("--d", (i * 180) + "ms"); });
  var endcard = $(".endcard");

  /* ------------------------------------------------------------ reveal */
  var revealEls = $$(".reveal, .pop, .mhead, .chtext, .endcard");
  if ("IntersectionObserver" in window && !reduce) {
    var showObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          showObserver.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { showObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ------------------------------------------------------------ progress */
  var bar = $("#progressbar");
  var topBtn = $("#totop");
  var siteBar = $("#bar");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
    bar.style.width = (p * 100).toFixed(2) + "%";

    siteBar.classList.toggle("show", y > window.innerHeight * 0.7);
    topBtn.classList.toggle("show", y > window.innerHeight * 1.6);

    if (!reduce) {
      $$("[data-parallax]").forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom > -200 && r.top < window.innerHeight + 200) {
          var speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
          var shift = (r.top + r.height / 2 - window.innerHeight / 2) * -speed;
          el.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
        }
      });
    }
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ------------------------------------------------------------ chapter nav */
  var dots = $$(".dot");
  var nowLabel = $("#now");
  var chSections = $$(".chapter");

  function setActive(n) {
    dots.forEach(function (d) {
      d.classList.toggle("active", d.getAttribute("data-ch") === String(n));
    });
    var sec = $("#ch" + n);
    if (sec && nowLabel) nowLabel.textContent = sec.getAttribute("data-name") || "";
  }

  if ("IntersectionObserver" in window) {
    var chObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.getAttribute("data-ch"));
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    chSections.forEach(function (s) { chObserver.observe(s); });

    // sections after the last chapter: keep the bar label honest
    var labelMap = [
      ["#timeline", "Aakho Safar — 64 Divas"],
      ["#quotes", "Yaad Na Pan"],
      ["#finale", "Aakhri Safar"]
    ];
    var restObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        dots.forEach(function (d) { d.classList.remove("active"); });
        var hit = labelMap.filter(function (m) { return m[0] === "#" + e.target.id; })[0];
        if (hit && nowLabel) nowLabel.textContent = hit[1];
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    labelMap.forEach(function (m) {
      var el = $(m[0]);
      if (el) restObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------ menu */
  var menu = $("#menu");
  var menuBtn = $("#menubtn");

  function closeMenu() {
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  menuBtn.addEventListener("click", function () {
    var open = !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  });

  $$("#menu a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ------------------------------------------------------------ enter / top */
  var intro = $("#intro");

  function scrollToEl(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
  }

  $("#enter").addEventListener("click", function () {
    scrollToEl($(".prologue"));
  });
  $("#again").addEventListener("click", function () {
    scrollToEl(intro);
  });
  topBtn.addEventListener("click", function () {
    scrollToEl(intro);
  });

  /* ------------------------------------------------------------ dust */
  var canvas = $("#dust");
  if (canvas && !reduce) {
    var ctx = canvas.getContext("2d");
    var dotsArr = [];
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var running = true;

    function size() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      dotsArr = [];
      var count = Math.round(Math.min(70, Math.max(24, w / 16)));
      for (var i = 0; i < count; i++) {
        dotsArr.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + Math.random() * 1.7,
          v: 0.12 + Math.random() * 0.34,
          d: Math.random() * Math.PI * 2,
          a: 0.16 + Math.random() * 0.4
        });
      }
    }

    function frame(t) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dotsArr.length; i++) {
        var p = dotsArr[i];
        p.y -= p.v;
        p.x += Math.sin(t / 2600 + p.d) * 0.16;
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(241,201,122," + p.a + ")";
        ctx.fill();
      }
      window.requestAnimationFrame(frame);
    }

    size();
    seed();
    window.requestAnimationFrame(frame);
    window.addEventListener("resize", function () { size(); seed(); });

    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) window.requestAnimationFrame(frame);
    });
  }

  /* ------------------------------------------------------------ ambient music */
  var musicBtn = $("#music");
  var audio = null;
  var playing = false;
  var master = null;
  var bellTimer = null;

  function buildAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio = new AC();

    master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);

    var filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.4;
    filter.connect(master);

    // soft sustained pad (A major-ish, warm)
    [110, 164.81, 220, 277.18].forEach(function (f, i) {
      var osc = audio.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      osc.detune.value = (i % 2 ? 4 : -4);

      var g = audio.createGain();
      g.gain.value = 0.05 / (1 + i * 0.35);

      var lfo = audio.createOscillator();
      lfo.frequency.value = 0.045 + i * 0.017;
      var lg = audio.createGain();
      lg.gain.value = 0.018;
      lfo.connect(lg);
      lg.connect(g.gain);
      lfo.start();

      osc.connect(g);
      g.connect(filter);
      osc.start();
    });

    // occasional soft bell note
    var scale = [523.25, 587.33, 659.25, 783.99, 880];
    bellTimer = window.setInterval(function () {
      if (!playing) return;
      var f = scale[Math.floor(Math.random() * scale.length)];
      var o = audio.createOscillator();
      var g = audio.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0, audio.currentTime);
      g.gain.linearRampToValueAtTime(0.055, audio.currentTime + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, audio.currentTime + 4.5);
      o.connect(g);
      g.connect(master);
      o.start();
      o.stop(audio.currentTime + 4.7);
    }, 4200);

    return true;
  }

  musicBtn.addEventListener("click", function () {
    if (!audio && !buildAudio()) return;

    if (audio.state === "suspended") audio.resume();
    playing = !playing;

    master.gain.cancelScheduledValues(audio.currentTime);
    master.gain.setTargetAtTime(playing ? 0.5 : 0, audio.currentTime, 0.6);

    musicBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    musicBtn.setAttribute("aria-label", playing ? "Sangeet band karo" : "Sangeet chalu karo");
    musicBtn.querySelector(".icon-txt").textContent = playing ? "Band Karo" : "Sangeet";
  });

  /* ------------------------------------------------------------ year in the story */
  // keep the nav label in sync when the reader jumps straight to a chapter
  window.addEventListener("load", function () {
    if (location.hash && /^#ch\d$/.test(location.hash)) {
      setActive(location.hash.slice(3));
    }
  });
})();
