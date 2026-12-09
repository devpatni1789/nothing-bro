/* AAPDU 2026 — extra animations (ambient sparkle, split titles, count-up, ticker, tilt) */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* split titles into animated words */
  var k;
  function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(" ")); return; }
          var w = document.createElement("span"), i = document.createElement("i");
          w.className = "w"; i.textContent = t; i.style.setProperty("--k", k++);
          w.appendChild(i); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1) { split(n); }
    });
  }
  var titles = $$(".mtitle, .chtext h2, .pro-text h2, .sec, .letter h2, .fin-text h2");
  titles.forEach(function (t) { k = 0; split(t); t.classList.add("split"); });
  if ("IntersectionObserver" in window && !reduce) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); so.unobserve(e.target); } });
    }, { threshold: 0.2 });
    titles.forEach(function (t) { so.observe(t); });
  } else { titles.forEach(function (t) { t.classList.add("in"); }); }

  /* count-up numbers */
  var meta = document.querySelector(".pro-meta");
  if (meta && !reduce && "IntersectionObserver" in window) {
    var orig = meta.textContent;
    var co = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      co.disconnect();
      var t0 = performance.now();
      (function step(now) {
        var p = Math.min(1, (now - t0) / 1800), e = 1 - Math.pow(1 - p, 3);
        meta.textContent = orig.replace(/\d[\d,]*/g, function (m) {
          var v = parseInt(m.replace(/,/g, ""), 10);
          return Math.round(v * e).toLocaleString("en-US");
        });
        if (p < 1) requestAnimationFrame(step); else meta.textContent = orig;
      })(t0);
    }, { threshold: 0.6 });
    co.observe(meta);
  }

  /* gold ticker strip, moves with scroll */
  var main = document.querySelector("main");
  var tick = null;
  if (main) {
    tick = document.createElement("div");
    tick.className = "ticker"; tick.setAttribute("aria-hidden", "true");
    var s = document.createElement("span");
    s.textContent = new Array(14).join("Be loko \u2022 Hajaro vato \u2022 Yaadgar palo \u2022 ");
    tick.appendChild(s); main.parentNode.insertBefore(tick, main);
  }

  /* scroll-linked: ticker slide + chapter background zoom */
  function onScroll() {
    var vh = window.innerHeight;
    if (tick) {
      var r = tick.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) tick.firstChild.style.transform = "translate3d(" + (-(r.top * 0.9) - 200).toFixed(0) + "px,0,0)";
    }
    if (!reduce) {
      $$(".chopen").forEach(function (c) {
        var r = c.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          var p = 1 - (r.top + r.height) / (vh + r.height);
          c.style.setProperty("--zs", (1.28 - p * 0.18).toFixed(3));
        }
      });
    }
  }
  var tk = false;
  window.addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(function () { onScroll(); tk = false; }); } }, { passive: true });
  onScroll();

  if (reduce) return;

  /* 3D tilt on comic panels (mouse devices) */
  if (window.matchMedia("(hover: hover)").matches) {
    $$(".panel").forEach(function (p) {
      var c = p.querySelector(".crop");
      p.addEventListener("mousemove", function (e) {
        var r = p.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(1000px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 4).toFixed(2) + "deg) scale(1.012)";
      });
      p.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* ambient golden sparkles over the whole page */
  var cv = document.createElement("canvas");
  cv.id = "ambient"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), P = [];
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    P = []; var n = W < 700 ? 22 : 44;
    for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.8, v: 0.15 + Math.random() * 0.4, d: Math.random() * 6.28, a: 0.15 + Math.random() * 0.5 });
  }
  resize(); window.addEventListener("resize", resize);
  var vis = true;
  document.addEventListener("visibilitychange", function () { vis = !document.hidden; if (vis) requestAnimationFrame(draw); });
  function draw(t) {
    if (!vis) return;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      p.y -= p.v; p.x += Math.sin(t / 2500 + p.d) * 0.25;
      if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
      var tw = 0.5 + 0.5 * Math.sin(t / 700 + p.d);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = "rgba(231,192,122," + (p.a * (0.4 + tw * 0.6)).toFixed(3) + ")";
      ctx.shadowColor = "rgba(231,192,122,.8)"; ctx.shadowBlur = 8;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
