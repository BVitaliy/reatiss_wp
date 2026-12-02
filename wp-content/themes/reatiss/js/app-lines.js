/* global gsap, ScrollTrigger, MotionPathPlugin */
// Running lines (ref: terminal-industries.com/why-terminal).
// A blue dash travels along each thin stepped line on a loop, with a fading
// tail: copies of the dash that run the same path a moment later, each
// fainter and thinner, so the tail follows every bend of the line.
// "Snail" trail (client, Dec 2): the dash drags a blue trail of a set length
// (TRAIL_LEN, paler towards its end) that lives — it breathes and small beads
// creep along it (CSS, _run-line.scss); it fades out at the end of the lap.
// Runs only while the line is on screen.
// Markup (see home-expertise.php):
//   .js-run-line[data-duration][data-start]
//     svg > path.js-run-path
//     span.js-run-dot
(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof MotionPathPlugin === "undefined") return;
  gsap.registerPlugin(MotionPathPlugin, ScrollTrigger);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "none"; // steady speed — an in-out ease doubles the pace mid-line
  var SPEED = 1.3; // client: a bit faster than the data-duration of each line
  var TAIL = 12; // trail copies behind the dash
  var TAIL_LAG = 0.022; // s between two copies (the tail's length follows the speed)
  var TRAIL_W = 1.5; // trail width, screen px
  var TRAIL_LEN = 280; // trail length, screen px (client: the whole line was too long)
  var TRAIL_STEPS = [1, 0.66, 0.33]; // stacked pieces of it — denser near the dash
  var TRAIL_FADE = 1.2; // s — the trail fades after the lap, then the next one starts
  var SVG_NS = "http://www.w3.org/2000/svg";
  var uid = 0;

  // trail: pieces of the line ending at the dash (one dash each — stroke
  // dasharray / offset on a pathLength of 1), stacked so it thins out
  // towards its end, + beads on top, masked to the longest piece
  function makeTrail(path) {
    var svg = path.ownerSVGElement;
    var id = "run-trail-" + ++uid;
    var copy = function (cls) {
      var el = document.createElementNS(SVG_NS, "path");
      el.setAttribute("d", path.getAttribute("d"));
      el.setAttribute("pathLength", "1");
      el.setAttribute("class", cls);
      return el;
    };
    var defs = document.createElementNS(SVG_NS, "defs");
    var mask = document.createElementNS(SVG_NS, "mask");
    mask.setAttribute("id", id);
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    // the paths run past the viewBox on both sides
    ["x", "y"].forEach(function (a) { mask.setAttribute(a, "-4000"); });
    ["width", "height"].forEach(function (a) { mask.setAttribute(a, "10000"); });
    var maskPath = copy("run-line__trail-mask");
    mask.appendChild(maskPath);
    defs.appendChild(mask);

    var group = document.createElementNS(SVG_NS, "g"); // fades at the lap's end
    group.setAttribute("class", "run-line__trail-group");
    var shell = document.createElementNS(SVG_NS, "g"); // hidden with the dash while the line draws in (CSS)
    shell.setAttribute("class", "run-line__trail-shell");
    var body = document.createElementNS(SVG_NS, "g"); // breathes (CSS)
    body.setAttribute("class", "run-line__trail-body");
    var pieces = TRAIL_STEPS.map(function (f) {
      var el = copy("run-line__trail");
      body.appendChild(el);
      return { el: el, f: f };
    });
    pieces.push({ el: maskPath, f: 1, mask: true });
    var glint = copy("run-line__glint");
    glint.setAttribute("mask", "url(#" + id + ")");
    body.appendChild(glint);
    shell.appendChild(body);
    group.appendChild(shell);
    svg.insertBefore(defs, svg.firstChild);
    path.parentNode.insertBefore(group, path.nextSibling);
    return { group: group, pieces: pieces, glint: glint, length: path.getTotalLength() };
  }

  document.querySelectorAll(".js-run-line").forEach(function (line) {
    var path = line.querySelector(".js-run-path");
    var dot = line.querySelector(".js-run-dot");
    if (!path || !dot) return;

    var duration = (parseFloat(line.getAttribute("data-duration")) || 18) / SPEED;
    var visible = false;
    var tl = null;

    // the tail: copies behind the dash, fading out and narrowing
    var tail = [];
    var trail = reduceMotion ? null : makeTrail(path);
    if (!reduceMotion) {
      for (var i = 1; i <= TAIL; i++) {
        var ghost = document.createElement("span");
        var k = 1 - i / (TAIL + 1);
        ghost.className = "run-line__dot run-line__dot--tail";
        ghost.style.setProperty("--tail-o", (0.55 * k * k).toFixed(3));
        ghost.style.setProperty("--tail-s", (0.35 + 0.65 * k).toFixed(3));
        dot.parentNode.insertBefore(ghost, dot);
        tail.push(ghost);
      }
    }

    function run(el, delay) {
      return gsap.to(el, {
        duration: duration,
        ease: EASE,
        motionPath: { path: path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true },
        delay: delay,
      });
    }

    // Alignment is measured when the tween is created, so rebuild on resize
    // and continue from the same point of the loop.
    function build() {
      // start where the mockup draws the dash (data-start, 0–1 along the line)
      var start = parseFloat(line.getAttribute("data-start")) || 0;
      var time = tl ? tl.time() : start * duration;
      if (tl) tl.kill();

      line.classList.add("is-running");
      gsap.set([dot].concat(tail), { clearProps: "transform" });

      // the lap's fade is part of the timeline, so the pause between laps
      // stays ~1.5 s as before
      tl = gsap.timeline({ repeat: -1, repeatDelay: trail ? 0.3 : 1.5, paused: true });
      tl.add(run(dot, 0), 0);
      if (trail) {
        // user units per screen px (preserveAspectRatio slice: the larger scale)
        var svg = path.ownerSVGElement;
        var vb = svg.viewBox.baseVal;
        var box = svg.getBoundingClientRect();
        var k = vb && vb.width && box.width ? 1 / Math.max(box.width / vb.width, box.height / vb.height) : 1;
        // the trail's length as a share of the line (pathLength 1)
        var len = Math.min(1, (TRAIL_LEN * k) / (trail.length || 1));
        trail.glint.style.strokeWidth = TRAIL_W * k * 1.8 + "px";
        tl.set(trail.group, { opacity: 1 }, 0);
        trail.pieces.forEach(function (piece) {
          var l = len * piece.f;
          // the mask a little wider than the trail: the beads keep their ends
          piece.el.style.strokeWidth = TRAIL_W * k * (piece.mask ? 3 : 1) + "px";
          piece.el.style.strokeDasharray = l + " 2"; // one dash, then nothing
          // the dash covers [p - l, p] as the dash runs p 0 → 1; the attribute:
          // CSS px values get rounded by GSAP
          tl.fromTo(piece.el, { attr: { "stroke-dashoffset": l } }, { attr: { "stroke-dashoffset": l - 1 }, duration: duration, ease: EASE, immediateRender: false }, 0);
        });
        tl.to(trail.group, { opacity: 0, duration: TRAIL_FADE, ease: "power1.in" }, duration);
      }
      tail.forEach(function (ghost, n) {
        var lag = (n + 1) * TAIL_LAG;
        // hidden until its own run starts (it would sit at the line's corner)
        tl.set(ghost, { visibility: "hidden" }, 0);
        tl.set(ghost, { visibility: "visible" }, lag);
        tl.add(run(ghost, 0), lag);
      });
      tl.time(time);

      if (reduceMotion) return; // static dash at its mockup position
      if (canRun()) tl.play();
    }

    // on screen and not being drawn in (app-animations.js "trace": the line
    // wipes in first, then the dash sets off with its trail)
    function canRun() {
      return visible && !line.classList.contains("is-tracing");
    }

    line.addEventListener("rts:tracing", function () {
      if (tl) tl.pause();
    });
    line.addEventListener("rts:traced", function () {
      if (tl && canRun()) tl.play();
    });

    build();

    if (!reduceMotion) {
      ScrollTrigger.create({
        trigger: line,
        start: "top bottom",
        end: "bottom top",
        onToggle: function (self) {
          visible = self.isActive;
          if (canRun()) tl.play();
          else tl.pause();
        },
      });
    }

    var lastW = window.innerWidth;
    var timer = null;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(timer);
      timer = setTimeout(build, 200);
    });
  });
})();
