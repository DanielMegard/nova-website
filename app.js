/* ==========================================================================
   NOVA Signature Auto Detailing — app.js
   Progressive enhancement only. The site works fully without JavaScript.
   All motion respects prefers-reduced-motion.
   ========================================================================== */
(function () {
  "use strict";

  var cfg = window.NOVA_CONFIG || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Hydrate contact + booking from config -------------------- */
  // Static fallbacks already live in the HTML; this keeps config the one
  // source of truth and flips booking mode in a single edit.
  function sms() {
    var b = cfg.smsBody ? ("?&body=" + encodeURIComponent(cfg.smsBody)) : "";
    return (cfg.smsHref || "sms:") + b;
  }
  $$("[data-tel]").forEach(function (a) { if (cfg.phoneHref) a.setAttribute("href", cfg.phoneHref); });
  $$("[data-sms]").forEach(function (a) { a.setAttribute("href", sms()); });
  $$("[data-email]").forEach(function (a) { if (cfg.email) a.setAttribute("href", "mailto:" + cfg.email); });
  $$("[data-phone-text]").forEach(function (el) { if (cfg.phoneDisplay) el.textContent = cfg.phoneDisplay; });
  $$("[data-email-text]").forEach(function (el) { if (cfg.email) el.textContent = cfg.email; });

  var bk = cfg.booking || {};
  $$("[data-book]").forEach(function (a) {
    if (bk.enabled && bk.url) {
      a.setAttribute("href", bk.url);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
      if (!a.hasAttribute("data-book-keeplabel") && bk.label) a.textContent = bk.label;
    } else {
      var target = a.getAttribute("data-book");
      if (!target) {
        // Offline: scroll in-page if the booking section is on this page,
        // otherwise route to it on the home page.
        var anchor = bk.anchor || "/#book";
        var hash = anchor.indexOf("#") > -1 ? anchor.split("#")[1] : "book";
        target = document.getElementById(hash) ? "#" + hash : anchor;
      }
      a.setAttribute("href", target);
    }
  });

  /* ---------- Footer year ---------------------------------------------- */
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Masthead condense on scroll ------------------------------ */
  var mast = $("#mast");
  if (mast) {
    var onScroll = function () { mast.classList.toggle("is-scrolled", window.scrollY > 20); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------------------------------------------- */
  var toggle = $("#navToggle"), mob = $("#mobnav");
  if (toggle && mast && mob) {
    var setOpen = function (open) {
      mast.setAttribute("data-open", String(open));
      mob.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", function () { setOpen(mast.getAttribute("data-open") !== "true"); });
    mob.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mast.getAttribute("data-open") === "true") { setOpen(false); toggle.focus(); }
    });
  }

  /* ---------- Scroll reveal -------------------------------------------- */
  // [data-reveal] fades in itself; [data-reveal-group] fades in its children.
  // Items that enter the screen together are staggered. .is-done hands the
  // element back to its normal styles (hover states and so on).
  var reveals = $$("[data-reveal], [data-reveal-group] > *");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in", "is-done"); });
  } else {
    var ro = new IntersectionObserver(function (es) {
      var n = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, wait = Math.min(n++, 5) * 70;
        ro.unobserve(el);
        el.style.setProperty("--d", wait + "ms");
        el.classList.add("is-in");
        setTimeout(function () { el.classList.add("is-done"); el.style.removeProperty("--d"); }, wait + 1400);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  /* ---------- Count-up stats ------------------------------------------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    if (reduce) { el.textContent = prefix + target.toLocaleString() + suffix; return; }
    // Hold the final width so the numbers beside it don't move
    el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + "px";
    var t0 = performance.now(), dur = 1500;
    (function tick(now) {
      var p = Math.min((now - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.floor(e * target).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else { el.textContent = prefix + target.toLocaleString() + suffix; el.style.minWidth = ""; }
    })(performance.now());
  }
  var counters = $$("[data-count]");
  if (counters.length) {
    if (!("IntersectionObserver" in window)) counters.forEach(countUp);
    else {
      var co = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }

  /* ---------- Before / After slider ------------------------------------ */
  var ba = $("#ba");
  if (ba) {
    var handle = $(".ba__handle", ba);
    var dragging = false, demo = 0, touched = false;
    function place(pct) { ba.style.setProperty("--x", pct.toFixed(2)); }
    function set(pct) {
      cancelAnimationFrame(demo); touched = true; // the visitor always wins over the demo
      pct = Math.max(0, Math.min(100, pct));
      place(pct);
      handle.setAttribute("aria-valuenow", String(Math.round(pct)));
    }
    function pctFrom(x) { var r = ba.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; }
    ba.addEventListener("pointerdown", function (e) { dragging = true; ba.setPointerCapture && ba.setPointerCapture(e.pointerId); set(pctFrom(e.clientX)); handle.focus(); });
    ba.addEventListener("dragstart", function (e) { e.preventDefault(); }); // or the browser drags the photo instead
    ba.addEventListener("pointermove", function (e) { if (dragging) set(pctFrom(e.clientX)); });
    ["pointerup", "pointercancel"].forEach(function (n) { window.addEventListener(n, function () { dragging = false; }); });
    handle.addEventListener("keydown", function (e) {
      var n = parseFloat(handle.getAttribute("aria-valuenow")) || 50;
      if (e.key === "ArrowLeft") { set(n - 4); e.preventDefault(); }
      else if (e.key === "ArrowRight") { set(n + 4); e.preventDefault(); }
      else if (e.key === "Home") { set(0); e.preventDefault(); }
      else if (e.key === "End") { set(100); e.preventDefault(); }
    });

    // Once, when it is well in view: glide the handle both ways to show it can be dragged
    if (!reduce && "IntersectionObserver" in window) {
      var bo = new IntersectionObserver(function (es) {
        if (!es[es.length - 1].isIntersecting) return;
        bo.disconnect();
        ba.classList.add("is-shown");
        if (touched) return;
        var t0 = performance.now() + 500, dur = 2600;
        (function glide(now) {
          var p = Math.max(0, Math.min((now - t0) / dur, 1));
          // One soft wave that starts and ends still, in the middle
          place(50 + 20 * Math.sin(p * 2 * Math.PI) * Math.sin(p * Math.PI));
          if (p < 1) demo = requestAnimationFrame(glide);
        })(performance.now());
      }, { threshold: 0.55 });
      bo.observe(ba);
    }
  }
})();

/* ---------- Design pass v3: sub-nav highlight + dock auto-hide ---------- */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;

  // Highlight the in-page section currently being read
  var links = Array.prototype.slice.call(document.querySelectorAll(".subnav a[href^='#']"));
  if (links.length) {
    var map = {};
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) map[t.id] = a; });
    var current = null;
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = map[e.target.id];
        if (!a || a === current) return;
        if (current) current.removeAttribute("aria-current");
        a.setAttribute("aria-current", "true");
        current = a;
        var bar = a.parentElement;
        if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) { so.observe(document.getElementById(id)); });
  }

  // Hide the floating Call/Text bar while the page's own contact section is visible
  var dock = document.querySelector(".dock");
  var cta = document.querySelector(".cta");
  if (dock && cta) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { dock.classList.toggle("is-hidden", e.isIntersecting); });
    }, { threshold: 0.25 }).observe(cta);
  }

  // Floating back-to-top circle: appears after scrolling down a screen
  var totop = document.querySelector(".totop");
  if (totop) {
    totop.hidden = false;
    var onScroll = function () {
      totop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    totop.addEventListener("click", function (e) {
      e.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  // Hero video: the still photo shows first, and stays if motion or data is turned down.
  // Loaded whole, because the host doesn't send files in parts and Safari needs that to play a linked video.
  var film = document.querySelector(".hero__video");
  var saving = navigator.connection && navigator.connection.saveData;
  if (film && window.fetch && !saving && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var hold = document.querySelector(".hero__pause");
    var stopped = false, inView = true;
    var run = function () {
      if (stopped || !inView) { film.pause(); return; }
      var p = film.play();
      // Some browsers refuse at first, such as in a background tab or to save power, so this tries again below.
      if (p) p.catch(function () {});
    };
    var again = function () { if (film.src && film.paused && !document.hidden) run(); };
    ["visibilitychange", "pointerdown", "keydown", "scroll"].forEach(function (n) { document.addEventListener(n, again, { passive: true }); });
    var getFilm = function () {
      fetch("/assets/video/hero-" + (window.innerWidth <= 800 ? "720" : "1080") + ".mp4").then(function (r) {
        if (!r.ok) throw new Error("No video");
        return r.blob();
      }).then(function (b) {
        film.muted = true;
        film.src = URL.createObjectURL(b);
        film.addEventListener("playing", function () { film.classList.add("is-on"); hold.hidden = false; }, { once: true });
        new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; run(); }).observe(film);
        run();
      }).catch(function () {});
    };
    hold.addEventListener("click", function () {
      stopped = !stopped;
      hold.classList.toggle("is-stopped", stopped);
      hold.setAttribute("aria-label", stopped ? "Play background video" : "Pause background video");
      run();
    });
    if (document.readyState === "complete") getFilm(); else window.addEventListener("load", getFilm);
  }
})();
