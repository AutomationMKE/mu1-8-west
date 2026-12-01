/* MU 1(8) West - Interaktionen */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = mqReduce.matches;
  if (mqReduce.addEventListener) mqReduce.addEventListener("change", function (e) { reduce = e.matches; });
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  var fmt = new Intl.NumberFormat("de-DE");
  function pad2(n) { return String(n).padStart(2, "0"); }

  // Hintergrund-Inhalte sperren, wenn ein Overlay offen ist
  function setBackgroundInert(on, except) {
    $$("body > *").forEach(function (el) {
      if (el === except || el.tagName === "SCRIPT") return;
      if (except && except.classList.contains("mobile-menu") && el.classList.contains("nav")) return;
      el.inert = on;
    });
  }

  /* ---------- Navigation ---------- */
  var nav = $(".nav");
  var progress = $(".progress");
  var stickyCta = $(".sticky-cta");
  var hero = $(".hero");
  var contact = $("#kontakt");
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    // erst lesen ...
    var y = window.scrollY;
    var heroH = hero ? hero.offsetHeight : 400;
    var max = doc.scrollHeight - window.innerHeight;
    var cTop = contact ? contact.getBoundingClientRect().top : Infinity;
    var vh = window.innerHeight;
    // ... dann schreiben
    nav.classList.toggle("is-solid", y > (window.innerWidth <= 760 ? 60 : heroH - 120));
    var d = y - lastY;
    if (!document.body.classList.contains("nav-open") && !nav.contains(document.activeElement)) {
      if (d > 6 && y > heroH) nav.classList.add("is-hidden");
      else if (d < -6 || y < heroH) nav.classList.remove("is-hidden");
    }
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    if (stickyCta) stickyCta.classList.toggle("is-on", y > heroH * 0.8 && cTop > vh * 0.9);
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  if (nav) nav.addEventListener("focusin", function () { nav.classList.remove("is-hidden"); });
  onScroll();

  // Mobiles Menü
  var toggle = $(".nav__toggle");
  var menu = $(".mobile-menu");
  function setMenu(open) {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    setBackgroundInert(open, menu);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      nav.classList.remove("is-hidden");
      window.requestAnimationFrame(function () { var a = $("a", menu); if (a) a.focus(); });
    }
  }
  if (toggle && menu) {
    menu.inert = true;
    toggle.addEventListener("click", function () { setMenu(!document.body.classList.contains("nav-open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1100 && document.body.classList.contains("nav-open")) setMenu(false);
    });
  }

  // Aktiver Abschnitt in der Navigation
  var navLinks = $$(".nav__links a[href^='#']");
  if ("IntersectionObserver" in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
          map[en.target.id].classList.add("is-active");
          map[en.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- Zähler ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    if (reduce || target < 10) { el.textContent = fmt.format(target); return; }
    var dur = 1600, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt.format(Math.round(target * e));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  /* ---------- Gewerbe-Explorer ---------- */
  var explorer = $("[data-explorer]");
  if (explorer) {
    var svg = $(".building__svg", explorer);
    var tabs = $$("[role='tab']", explorer);
    var panels = $$("[role='tabpanel']", explorer);
    var floors = [
      { key: "7og", label: "7. OG" }, { key: "6og", label: "6. OG" }, { key: "5og", label: "5. OG" },
      { key: "4og", label: "4. OG" }, { key: "3og", label: "3. OG" }, { key: "2og", label: "2. OG" },
      { key: "1og", label: "1. OG  ·  Gewerbe", target: true, h: 1.05 },
      { key: "eg", label: "EG  ·  Läden", target: true, h: 1.25 },
      { key: "ug", label: "UG  ·  Tiefgarage", h: 0.9, under: true }
    ];
    var W = 420, x0 = 20, fh = 38, gap = 4, y = 18;
    floors.forEach(function (f, i) {
      var h = fh * (f.h || 1);
      var setback = (i === 0) ? 46 : 0;
      // Die Geschosse sind ein Maus-Shortcut; per Tastatur dienen die Tabs
      var g = svgEl("g", { "class": "floor" + (f.target ? " is-target" : ""), "data-floor": f.key });
      if (f.under) y += 10;
      g.appendChild(svgEl("rect", { "class": "slab", x: x0 + setback, y: y, width: W - 2 * x0 - setback, height: h, rx: 2 }));
      var cols = f.key === "eg" ? 7 : (f.under ? 0 : 10);
      var startX = x0 + setback + 120, avail = W - x0 - startX - 12;
      for (var c = 0; c < cols; c++) {
        var ww = f.key === "eg" ? 20 : 11;
        var step = avail / cols;
        g.appendChild(svgEl("rect", { "class": "win", x: startX + c * step + (step - ww) / 2, y: y + h * 0.22, width: ww, height: h * (f.key === "eg" ? 0.64 : 0.5), rx: 1 }));
      }
      var tx = svgEl("text", { x: x0 + setback + 14, y: y + h / 2 + 4 });
      tx.textContent = f.label.toUpperCase();
      g.appendChild(tx);
      svg.appendChild(g);
      y += h + gap;
      if (f.key === "eg") svg.appendChild(svgEl("line", { "class": "ground", x1: 0, x2: W, y1: y + 3, y2: y + 3, "stroke-width": 1.5 }));
    });
    svg.setAttribute("viewBox", "0 0 " + W + " " + (y + 10));

    function selectFloor(key, focusTab) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-floor") === key;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focusTab) t.focus();
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-floor") !== key; });
      $$(".floor", svg).forEach(function (g) { g.classList.toggle("is-active", g.getAttribute("data-floor") === key); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectFloor(t.getAttribute("data-floor")); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") n = tabs[(i + tabs.length - 1) % tabs.length];
        else if (e.key === "Home") n = tabs[0];
        else if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); selectFloor(n.getAttribute("data-floor"), true); }
      });
    });
    $$(".floor.is-target", svg).forEach(function (g) {
      g.addEventListener("click", function () { selectFloor(g.getAttribute("data-floor")); });
    });
    selectFloor("eg");

    // 1. OG: G03 und G04 (Schema statisch, Umschalter entfernt)
    var split = $("[data-split]", explorer);
    if (split) {
      var opts = $$("[data-split-opt]", split);
      var views = $$("[data-split-view]", explorer);
      opts.forEach(function (o) {
        o.addEventListener("click", function () {
          var v = o.getAttribute("data-split-opt");
          opts.forEach(function (x) { x.setAttribute("aria-pressed", String(x === o)); });
          views.forEach(function (w) { w.hidden = w.getAttribute("data-split-view") !== v; });
          split.setAttribute("data-mode", v);
        });
      });
      var pressed = $("[data-split-opt][aria-pressed='true']", split);
      split.setAttribute("data-mode", pressed ? pressed.getAttribute("data-split-opt") : "zwei");
    }

    // "Diese Fläche anfragen" belegt das Formular vor
    $$("[data-unit]").forEach(function (b) {
      b.addEventListener("click", function () {
        var sel = $("#f-flaeche");
        if (sel) sel.value = b.getAttribute("data-unit");
      });
    });
  }

  /* ---------- Galerie ---------- */
  var track = $(".gallery__track");
  if (track) {
    var items = $$(".gallery__item", track);
    var prev = $("[data-gal='prev']");
    var next = $("[data-gal='next']");
    var bar = $(".gallery__bar span");
    var counter = $(".gallery__count");
    var padL = 0, raf = 0, lastIdx = -1;

    function measure() { padL = parseFloat(getComputedStyle(track).paddingLeft) || 0; }
    function setDis(btn, on) { if (btn) btn.setAttribute("aria-disabled", String(on)); }
    function currentIndex() {
      var idx = 0, best = Infinity;
      items.forEach(function (it, i) {
        var d = Math.abs(it.offsetLeft - padL - track.scrollLeft);
        if (d < best) { best = d; idx = i; }
      });
      return idx;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 0;
      var vis = track.clientWidth / track.scrollWidth;
      if (bar) { bar.style.width = (vis * 100) + "%"; bar.style.transform = "translateX(" + (p * (1 / vis - 1) * 100) + "%)"; }
      setDis(prev, track.scrollLeft < 8);
      setDis(next, track.scrollLeft > max - 8);
      var idx = currentIndex();
      if (counter && idx !== lastIdx) { lastIdx = idx; counter.textContent = pad2(idx + 1) + " / " + pad2(items.length); }
    }
    function goTo(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      track.scrollTo({ left: items[i].offsetLeft - padL, behavior: reduce ? "auto" : "smooth" });
    }
    track.addEventListener("scroll", function () {
      if (!raf) raf = window.requestAnimationFrame(function () { raf = 0; update(); });
    }, { passive: true });
    window.addEventListener("resize", function () { measure(); update(); });
    if (prev) prev.addEventListener("click", function () { if (prev.getAttribute("aria-disabled") !== "true") goTo(currentIndex() - 1); });
    if (next) next.addEventListener("click", function () { if (next.getAttribute("aria-disabled") !== "true") goTo(currentIndex() + 1); });
    measure();
    update();

    // Ziehen mit der Maus (Touch scrollt nativ)
    var down = false, startX = 0, startL = 0, moved = false;
    track.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      down = true; moved = false; startX = e.pageX; startL = track.scrollLeft;
    });
    window.addEventListener("mousemove", function (e) {
      if (!down) return;
      var dx = e.pageX - startX;
      if (Math.abs(dx) > 5 && !moved) { moved = true; track.classList.add("is-dragging"); }
      if (moved) { e.preventDefault(); track.scrollLeft = startL - dx; }
    });
    window.addEventListener("mouseup", function () {
      if (!down) return;
      down = false;
      if (moved) {
        var target = currentIndex();
        track.classList.remove("is-dragging");
        goTo(target);
      }
    });
    track.addEventListener("click", function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
  }

  /* ---------- Lightbox ---------- */
  var lb = $(".lightbox");
  if (lb) {
    var lbImg = $("img", lb), lbCap = $(".lightbox__cap", lb), lbCount = $(".lightbox__count", lb);
    var lbItems = $$("[data-lightbox]");
    var cur = 0, lastFocus = null;
    lb.inert = true;
    function show(i) {
      cur = (i + lbItems.length) % lbItems.length;
      var it = lbItems[cur];
      lbImg.src = it.getAttribute("data-lightbox");
      lbImg.alt = it.getAttribute("data-alt") || "";
      lbCap.textContent = it.getAttribute("data-caption") || "";
      lbCount.textContent = pad2(cur + 1) + " / " + pad2(lbItems.length);
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      lb.inert = false;
      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      setBackgroundInert(true, lb);
      document.body.style.overflow = "hidden";
      window.requestAnimationFrame(function () { $("[data-lb='close']", lb).focus(); });
    }
    function close() {
      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      lb.inert = true;
      setBackgroundInert(false, lb);
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    lbItems.forEach(function (it, i) { it.addEventListener("click", function () { open(i); }); });
    $("[data-lb='close']", lb).addEventListener("click", close);
    $("[data-lb='prev']", lb).addEventListener("click", function () { show(cur - 1); });
    $("[data-lb='next']", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lightbox__stage")) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(cur - 1);
      else if (e.key === "ArrowRight") show(cur + 1);
      else if (e.key === "Tab") {
        var f = $$("button", lb);
        var first = f[0], last = f[f.length - 1];
        if (!lb.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var tsx = 0;
    lb.addEventListener("touchstart", function (e) { tsx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - tsx;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- Lage im Quartier: 3D / Lageplan ---------- */
  var qmap = $("[data-qmap]");
  if (qmap) {
    var qTabs = $$("[data-qmap-view]", qmap), qPanels = $$("[data-qmap-panel]", qmap);
    qTabs.forEach(function (t) {
      t.addEventListener("click", function () {
        var v = t.getAttribute("data-qmap-view");
        qTabs.forEach(function (o) { o.setAttribute("aria-pressed", String(o === t)); });
        qPanels.forEach(function (pn) { pn.hidden = pn.getAttribute("data-qmap-panel") !== v; });
      });
    });
  }

  /* ---------- Umfeldkarte (Google Maps, lädt erst nach Zustimmung) ---------- */
  var gmap = $("[data-gmap]");
  if (gmap) {
    var CATS = {
      bus: { label: "Bus", color: "#b0742a" },
      schule: { label: "Schule", color: "#4b6a8c" },
      einkauf: { label: "Einkauf", color: "#6b7a5b" },
      gesundheit: { label: "Gesundheit", color: "#a2412f" },
      kita: { label: "Kita", color: "#9c6f90" },
      ubahn: { label: "U-Bahn", color: "#2f5ea8" },
      tram: { label: "Tram", color: "#c4473a" },
      gruen: { label: "Grün", color: "#3f7a4a" }
    };
    // [Kategorie, Name, Meter Luftlinie, Richtung in Grad, Gehminuten]
    var POIS = [
      ["bus", "Bushaltestelle Neufreimann", 53, 245, 1],
      ["schule", "Gymnasium Neufreimann", 128, 227, 2],
      ["einkauf", "Kaufland", 420, 194, 7],
      ["gesundheit", "Domos Apotheke", 469, 190, 8],
      ["schule", "Staatliche Realschule München VI", 544, 50, 9],
      ["einkauf", "Nahkauf", 635, 5, 10],
      ["kita", "Caritas Kindergarten St. Katharina", 658, 356, 11],
      ["einkauf", "Edeka", 692, 56, 11],
      ["kita", "Haus für Kinder Werner-Egk-Bogen", 710, 4, 12],
      ["schule", "Keilberthschule", 728, 15, 12],
      ["kita", "Kinderkrippe Keilberthstraße", 769, 17, 12],
      ["schule", "St. George’s School Munich", 809, 86, 13],
      ["ubahn", "U-Bahn Kieferngarten (U6)", 1229, 61, 20],
      ["ubahn", "U-Bahn Freimann (U6)", 1360, 122, 22],
      ["tram", "Tram Schwabing Nord", 1382, 203, 22],
      ["gruen", "Domagkpark", 1474, 189, 24]
    ];
    var LAT0 = parseFloat(gmap.getAttribute("data-lat")), LNG0 = parseFloat(gmap.getAttribute("data-lng"));
    function toLatLng(m, deg) {
      var b = deg * Math.PI / 180;
      return { lat: LAT0 + m * Math.cos(b) / 111320, lng: LNG0 + m * Math.sin(b) / (111320 * Math.cos(LAT0 * Math.PI / 180)) };
    }
    var list = $(".poi-list");
    var filterWrap = $(".filters");
    var canvas = $(".gmap__canvas", gmap);
    var nodes = [], pinned = null, active = "all", mapObj = null;

    POIS.forEach(function (p) {
      var cat = CATS[p[0]];
      var li = document.createElement("li");
      li.setAttribute("data-cat", p[0]);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = '<i style="background:' + cat.color + '"></i><span></span><span class="cat">' + cat.label + '</span><span class="min">' + p[4] + ' min</span>';
      btn.children[1].textContent = p[1];
      li.appendChild(btn);
      list.appendChild(li);
      var node = { li: li, btn: btn, p: p, cat: cat, pos: toLatLng(p[2], p[3]), el: null };
      nodes.push(node);
      btn.addEventListener("mouseenter", function () { highlight(node); });
      btn.addEventListener("mouseleave", function () { highlight(null); });
      btn.addEventListener("focus", function () { highlight(node); });
      btn.addEventListener("blur", function () { highlight(null); });
      btn.addEventListener("click", function () { highlight(node, true); panTo(node); });
    });

    // Nur Klassen umschalten, nichts neu zeichnen: so bleibt die Karte beim Überfahren ruhig
    function highlight(n, pin) {
      if (pin) pinned = (pinned === n ? null : n);
      var act = n || pinned;
      nodes.forEach(function (o) {
        var on = o === act;
        o.btn.classList.toggle("is-hl", on);
        o.btn.setAttribute("aria-pressed", String(o === pinned));
        if (o.el) { o.el.classList.toggle("is-hl", on); o.el.style.zIndex = on ? 50 : ""; }
      });
    }
    function panTo(n) {
      if (!mapObj || !n) return;
      var b = mapObj.getBounds();
      if (b && !b.contains(n.pos)) mapObj.panTo(n.pos);
    }

    var fBtns = [];
    function addFilter(key, html) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "filter";
      b.innerHTML = html;
      b.setAttribute("aria-pressed", String(key === "all"));
      filterWrap.appendChild(b);
      fBtns.push([b, key]);
    }
    addFilter("all", "Alle");
    Object.keys(CATS).forEach(function (k) { addFilter(k, '<i style="background:' + CATS[k].color + '"></i>' + CATS[k].label); });
    fBtns.forEach(function (fb) {
      fb[0].addEventListener("click", function () {
        active = (active === fb[1] && fb[1] !== "all") ? "all" : fb[1];
        fBtns.forEach(function (o) { o[0].setAttribute("aria-pressed", String(o[1] === active)); });
        nodes.forEach(function (n) {
          var vis = active === "all" || n.p[0] === active;
          n.li.hidden = !vis;
          if (n.el) n.el.hidden = !vis;
        });
        pinned = null; highlight(null);
        fitVisible();
      });
    });

    function fitVisible() {
      if (!mapObj) return;
      var g = window.google.maps, b = new g.LatLngBounds();
      b.extend({ lat: LAT0, lng: LNG0 });
      nodes.forEach(function (n) { if (active === "all" || n.p[0] === active) b.extend(n.pos); });
      mapObj.fitBounds(b, 30);
      window.google.maps.event.addListenerOnce(mapObj, "idle", function () { if (mapObj.getZoom() < 14) mapObj.setZoom(14); });
    }

    window.__muInitMap = function () {
      var g = window.google.maps;
      mapObj = new g.Map(canvas, {
        center: { lat: LAT0, lng: LNG0 }, zoom: 15,
        mapTypeControl: false, streetViewControl: false, fullscreenControl: true, clickableIcons: false,
        gestureHandling: "cooperative",
        styles: [
          { featureType: "poi.business", stylers: [{ visibility: "off" }] },
          { featureType: "poi", elementType: "labels.icon", stylers: [{ visibility: "off" }] }
        ]
      });

      // Eigene HTML-Marker als Overlay
      function Pin(pos, el) { this.pos = new g.LatLng(pos); this.el = el; this.setMap(mapObj); }
      Pin.prototype = new g.OverlayView();
      Pin.prototype.onAdd = function () { this.getPanes().overlayMouseTarget.appendChild(this.el); };
      Pin.prototype.draw = function () {
        var pt = this.getProjection().fromLatLngToDivPixel(this.pos);
        if (pt) { this.el.style.left = pt.x + "px"; this.el.style.top = pt.y + "px"; }
      };
      Pin.prototype.onRemove = function () { if (this.el.parentNode) this.el.parentNode.removeChild(this.el); };

      var home = document.createElement("div");
      home.className = "gpin gpin--home";
      home.innerHTML = '<span class="gpin__dot"></span><span class="gpin__lbl">MU 1(8) West</span>';
      new Pin({ lat: LAT0, lng: LNG0 }, home);

      nodes.forEach(function (n) {
        var el = document.createElement("div");
        el.className = "gpin";
        el.innerHTML = '<span class="gpin__dot" style="background:' + n.cat.color + '"></span><span class="gpin__lbl"><b></b> · ' + n.p[4] + ' min</span>';
        el.querySelector("b").textContent = n.p[1];
        el.hidden = !(active === "all" || n.p[0] === active);
        n.el = el;
        el.addEventListener("mouseenter", function () { highlight(n); });
        el.addEventListener("mouseleave", function () { highlight(null); });
        el.addEventListener("click", function (e) { e.stopPropagation(); highlight(n, true); });
        new Pin(n.pos, el);
      });
      mapObj.addListener("click", function () { pinned = null; highlight(null); });
      fitVisible();
      gmap.classList.remove("is-loading");
      gmap.classList.add("is-loaded");
    };

    var loading = false;
    function loadMap() {
      if (loading) return;
      loading = true;
      gmap.classList.add("is-loading");
      var key = gmap.getAttribute("data-key");
      var sc = document.createElement("script");
      sc.src = "https://maps.googleapis.com/maps/api/js?loading=async&callback=__muInitMap&language=de&region=DE&v=weekly" + (key ? "&key=" + encodeURIComponent(key) : "");
      sc.async = true;
      sc.onerror = function () { loading = false; gmap.classList.remove("is-loading"); };
      document.head.appendChild(sc);
    }
    // Karte direkt laden, sobald der Bereich in die Nähe des Sichtfelds kommt
    if ("IntersectionObserver" in window) {
      var mapObs = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { mapObs.disconnect(); loadMap(); }
      }, { rootMargin: "800px 0px" });
      mapObs.observe(gmap);
    } else {
      loadMap();
    }
  }

  /* ---------- Wohnungsmix ---------- */
  var mixDone = false;
  function animateMix() {
    if (mixDone) return;
    mixDone = true;
    $$(".mix__row .bar span").forEach(function (s) { s.style.width = s.getAttribute("data-w") + "%"; });
  }
  var donut = $(".mix__donut svg");
  if (donut) {
    var rows = $$(".mix__row");
    var total = 0, maxN = 0;
    rows.forEach(function (r) { var n = +r.getAttribute("data-n"); total += n; maxN = Math.max(maxN, n); });
    var cr = 70, circ = 2 * Math.PI * cr, off = 0;
    var colors = ["#e3e8da", "#c9d1bc", "#a9b697", "#8d9c7a", "#6d7c5c", "#4c5a3e"];
    var centerB = $(".mix__center b"), centerS = $(".mix__center span");
    var defB = centerB.textContent, defS = centerS.innerHTML;
    var circles = [];
    rows.forEach(function (r, i) {
      var n = +r.getAttribute("data-n");
      var barSpan = $(".bar span", r);
      barSpan.setAttribute("data-w", (n / maxN * 100).toFixed(1));
      barSpan.style.background = colors[i % colors.length];
      var len = n / total * circ;
      var c = svgEl("circle", { cx: 90, cy: 90, r: cr, stroke: colors[i % colors.length], "stroke-dasharray": Math.max(len - 2, 0.5) + " " + circ, "stroke-dashoffset": -off });
      off += len;
      donut.appendChild(c);
      circles.push(c);
      function on() {
        rows.forEach(function (o) { o.classList.toggle("is-hl", o === r); });
        circles.forEach(function (cc, j) { cc.classList.toggle("is-hl", j === i); cc.classList.toggle("is-dim", j !== i); });
        centerB.textContent = n; centerS.textContent = r.getAttribute("data-label");
      }
      function offF() {
        rows.forEach(function (o) { o.classList.remove("is-hl"); });
        circles.forEach(function (cc) { cc.classList.remove("is-hl", "is-dim"); });
        centerB.textContent = defB; centerS.innerHTML = defS;
      }
      r.addEventListener("mouseenter", on); r.addEventListener("mouseleave", offF);
      r.addEventListener("focus", on); r.addEventListener("blur", offF);
      c.addEventListener("mouseenter", on); c.addEventListener("mouseleave", offF);
    });
  }

  /* ---------- Gebäudemodell-Umschalter ---------- */
  var bimTabs = $$(".bim__tab");
  if (bimTabs.length) {
    var bimImgs = $$(".bim__stage img");
    var bimCap = $(".bim__cap");
    bimTabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        bimTabs.forEach(function (o, j) { o.setAttribute("aria-pressed", String(j === i)); });
        bimImgs.forEach(function (im, j) {
          if (j === i && im.getAttribute("data-src")) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); }
          im.classList.toggle("is-on", j === i);
          im.setAttribute("aria-hidden", String(j !== i));
        });
        if (bimCap) bimCap.textContent = t.getAttribute("data-cap");
      });
    });
  }

  /* ---------- Akkordeon ---------- */
  $$(".acc__btn").forEach(function (b) {
    var panel = document.getElementById(b.getAttribute("aria-controls"));
    if (panel) panel.inert = b.getAttribute("aria-expanded") !== "true";
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      if (panel) panel.inert = open;
    });
  });

  /* ---------- Anfrageformular (mailto, ohne Server) ---------- */
  var form = $("#anfrage");
  if (form) {
    var status = $(".form__status", form);
    var to = form.getAttribute("data-mailto");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.classList.remove("is-error");
      $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
      if (form.website && form.website.value) return; // Honeypot
      if (!form.checkValidity()) {
        $$("input, select, textarea", form).forEach(function (el) {
          if (!el.checkValidity()) el.setAttribute("aria-invalid", "true");
        });
        form.reportValidity();
        status.textContent = "Bitte füllen Sie die markierten Pflichtfelder aus.";
        status.classList.add("is-error");
        return;
      }
      var d = new FormData(form);
      var subject = "Anfrage Gewerbefläche MU 1(8) West - " + (d.get("flaeche") || "allgemein");
      var lines = [
        "Guten Tag,",
        "",
        "ich interessiere mich für eine Gewerbefläche im Projekt MU 1(8) West, Neufreimann.",
        "",
        "Name: " + (d.get("name") || ""),
        "Unternehmen: " + (d.get("firma") || "-"),
        "E-Mail: " + (d.get("email") || ""),
        "Telefon: " + (d.get("telefon") || "-"),
        "Interesse an: " + (d.get("flaeche") || "-"),
        "Nutzung: " + (d.get("nutzung") || "-"),
        "Flächenbedarf: " + (d.get("bedarf") || "-"),
        "",
        "Nachricht:",
        d.get("nachricht") || "-",
        "",
        "Mit freundlichen Grüßen",
        d.get("name") || ""
      ];
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
      status.textContent = "Ihr E-Mail-Programm sollte sich jetzt öffnen. Falls nicht, schreiben Sie bitte an " + to + ".";
    });
  }

  /* ---------- Einblenden beim Scrollen ---------- */
  // Läuft am Ende, damit alle Komponenten (z. B. Mix-Balken) initialisiert sind
  var revealTargets = $$(".reveal, .reveal-img, [data-count], .timeline, [data-mix]");
  function reveal(t) {
    t.classList.add("is-in");
    if (t.hasAttribute("data-count")) countUp(t);
    if (t.hasAttribute("data-mix")) animateMix();
  }
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        reveal(en.target);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealTargets.forEach(function (el) { obs.observe(el); });
  } else {
    revealTargets.forEach(reveal);
  }

  /* ---------- Jahr im Footer ---------- */
  var yr = $("[data-year]");
  if (yr) yr.textContent = new Date().getFullYear();
})();
