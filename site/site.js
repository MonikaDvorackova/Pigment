var root = document.documentElement;
var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
function all(q, f) { document.querySelectorAll(q).forEach(f); }
function keep(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

//glide between sections, but only once the fonts are in. they change how tall the page is, n a link
//straight to a section would glide to where it was before that
addEventListener("load", function () { document.fonts.ready.then(function () { root.classList.add("smooth"); }); });

//dark / light
all("#flip", function (b) {
  function label() {
    b.setAttribute("aria-label", root.dataset.theme === "light" ? "Switch to dark mode" : "Switch to light mode");
    document.querySelector("meta[name=theme-color]").content = getComputedStyle(document.body).backgroundColor;
  }
  label();
  b.addEventListener("click", function () {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    keep("pigment-theme", root.dataset.theme); label(); dust.paint();
  });
});

//the back button can bring back a page from before u switched colours
addEventListener("pageshow", function (e) {
  if (e.persisted) ["theme", "paint"].forEach(function (k) {
    try { if ((localStorage.getItem("pigment-" + k) || root.dataset[k]) !== root.dataset[k]) location.reload(); } catch (x) {}
  });
});

all(".copy", function (b, i) {
  var code = b.parentNode.querySelector("code");
  code.id = "cmd-" + i; b.setAttribute("aria-describedby", code.id); //else screen readers just say "copy" 3 times
  b.setAttribute("aria-live", "polite");
  b.addEventListener("click", function () {
    function say(t) { b.textContent = t; clearTimeout(b.t); b.t = setTimeout(function () { b.textContent = "copy"; b.classList.remove("done"); }, 1500); }
    //no clipboard (plain http, old browser)? select it so ctrl+c works
    function byHand() { getSelection().selectAllChildren(code); say("ctrl+c"); }
    if (!navigator.clipboard) return byHand();
    navigator.clipboard.writeText(code.textContent.replace(/\s+/g, " ")).then(function () { b.classList.add("done"); say("copied"); }, byHand);
  });
});

//a normal link to youtube turns into a player. nothing loads from there before u press it
all("[data-yt]", function (a) {
  a.addEventListener("click", function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + a.dataset.yt + "?autoplay=1&rel=0";
    f.title = a.dataset.title;
    f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.allowFullscreen = true;
    a.parentNode.replaceChildren(f); f.focus();
  });
});

//specks of pigment, tilted like the logo. a new colour spreads out from where u clicked
var dust = (function () {
  var c = document.getElementById("dust"), g = c && c.getContext("2d");
  if (!g || !g.roundRect) return { paint: function () {} };
  var bits = [], w, h, now = [], was = [], wave = null, last = 0, on = false;
  function colours() {
    var s = getComputedStyle(root), l = root.dataset.theme === "light" ? "--pl" : "--pd";
    return [s.getPropertyValue(l).trim(), s.getPropertyValue(l + "2").trim()];
  }
  function speck() {
    var z = Math.random();
    return { x: Math.random(), y: Math.random(), z: z, s: 2.5 + z * z * 6, v: 5 + z * 13, a: .14 + Math.random() * .34,
             r: .26 + (Math.random() - .5) * .9, vr: (Math.random() - .5) * .35, p: Math.random() * 6.28, c: Math.random() < .62 ? 0 : 1 };
  }
  function draw(t) {
    var d = c.width / w, up = scrollY * .14;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    bits.forEach(function (b) {
      var x = b.x * w + Math.sin(t / 4200 + b.p) * 12, span = h + 40;
      var y = (((b.y * span - up * b.z) % span) + span) % span - 20;
      var late = wave && Math.hypot(x - wave.x, y - wave.y) > (t - wave.t) * 1.5;
      var cos = Math.cos(b.r) * d, sin = Math.sin(b.r) * d;
      g.setTransform(cos, sin, -sin, cos, x * d, y * d);
      g.globalAlpha = b.a; g.fillStyle = (late ? was : now)[b.c];
      g.beginPath(); g.roundRect(-b.s / 2, -b.s / 2, b.s, b.s, b.s * .22); g.fill();
    });
  }
  function tick(t) {
    if (!(on = c.clientWidth > 0)) return; //the docs hide it on phones
    var dt = Math.min(60, t - last) / 1000; last = t;
    bits.forEach(function (b) { b.y = (b.y + b.v * dt / (h + 40)) % 1; b.r += b.vr * dt; });
    draw(t); requestAnimationFrame(tick);
  }
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d;
    var n = Math.min(95, Math.round(w * h / 15000));
    while (bits.length < n) bits.push(speck());
    bits.length = n;
    if (calm) draw(0); else if (!on) { on = true; requestAnimationFrame(tick); }
  }
  now = was = colours(); size();
  addEventListener("resize", size);
  return { paint: function (x, y) {
    was = now; now = colours();
    wave = x === undefined || calm ? null : { x: x, y: y, t: performance.now() };
    if (calm) draw(0);
  } };
})();
