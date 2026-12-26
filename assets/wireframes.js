/* Wireframe drawings for <canvas data-model="…">: a dental implant, an impacted wisdom tooth, and a mountain ridge.
   No libraries. Drawings are decorative; the page text says everything they show. */
(() => {
  const TAU = Math.PI * 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const along = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const around = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n * TAU));

  /* Shapes. Each returns a list of lines; each line is a list of [x, y, z] points, with y pointing up. */

  const squarish = a => (Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3) ** (-1 / 3);

  function crown(base, bulge, bottom, height) {
    // Narrow at the gum, widest just below halfway, rounding in again towards the biting surface
    const wall = h => h < .45
      ? base + (bulge - base) * Math.sin(h / .45 * Math.PI / 2)
      : bulge * (1 - .24 * ((h - .45) / .55) ** 2);
    const cusp = a => .16 * (1 - Math.cos(4 * a)) / 2;
    const side = (h, a) => {
      const r = wall(h) * squarish(a);
      return [Math.cos(a) * r, bottom + height * h + cusp(a) * h ** 5, Math.sin(a) * r];
    };
    const top = (q, a) => {
      const r = wall(1) * squarish(a) * q;
      return [Math.cos(a) * r, bottom + height + cusp(a) * Math.sin(q * 2.2) / .81 - .2 * (1 - q) ** 1.3, Math.sin(a) * r];
    };
    return [
      ...along(8, h => along(48, t => side(h, t * TAU))),
      ...[.75, .5, .25].map(q => along(40, t => top(q, t * TAU))),
      ...around(20, a => [...along(10, h => side(h, a)), ...along(8, q => top(1 - q, a))])
    ];
  }

  function fixture() {
    const turns = 9, length = 2.3;
    const core = t => (.44 - .12 * t) * (t > .86 ? Math.sqrt(1 - ((t - .86) / .16) ** 2) : 1);
    const thread = x => 1 - Math.abs((x - Math.floor(x)) * 2 - 1);
    const at = (t, a, rise = thread(t * turns - a / TAU)) => {
      const r = core(t) + .11 * rise * ease((t - .06) / .06) * ease((1 - t) / .08);
      return [Math.cos(a) * r, -t * length, Math.sin(a) * r];
    };
    const helix = (phase, rise) => along(400, s => {
      const a = s * (turns - phase) * TAU;
      return at((a / TAU + phase) / turns, a, rise);
    });
    return [
      helix(.5, 1), helix(0, 0),
      ...[0, .035, .07].map(t => along(36, s => at(t, s * TAU, 0))),
      ...around(10, a => along(108, t => at(t, a)))
    ];
  }

  function abutment() {
    const profile = [[0, .37], [.1, .41], [.2, .48], [.27, .48], [.31, .32], [.55, .28], [.92, .22], [.96, .17]];
    return [
      ...profile.map(([y, r]) => along(36, t => [Math.cos(t * TAU) * r, y, Math.sin(t * TAU) * r])),
      ...around(10, a => profile.map(([y, r]) => [Math.cos(a) * r, y, Math.sin(a) * r]))
    ];
  }

  function molar() {
    const root = side => {
      const at = (s, a) => {
        const r = .5 * (1 - s) ** .6 + .03;
        return [side * (.4 + .12 * s) + .3 * s * s + Math.cos(a) * r * .82, .32 - 1.95 * s, Math.sin(a) * r * 1.3];
      };
      return [...along(9, s => along(26, t => at(s, t * TAU))), ...around(9, a => along(14, s => at(s, a)))];
    };
    return [...crown(.8, 1.02, .3, 1.05), ...root(-1), ...root(1)];
  }

  // A length of jawbone: arched slices joined by long lines. rise(x) lifts the bone towards the back of the jaw.
  function jaw(from, to, depth, bottom, slices, rise = () => 0) {
    const arch = a => [-.95 + .85 * Math.sin(a), -Math.cos(a) * depth];
    const slice = x => [[x, bottom, -depth], ...along(16, t => { const [y, z] = arch(t * Math.PI); return [x, y + rise(x), z]; }), [x, bottom, depth]];
    const long = (y, z, lift) => along(24, t => { const x = from + (to - from) * t; return [x, y + (lift ? rise(x) : 0), z]; });
    return [
      ...along(slices, t => slice(from + (to - from) * t)),
      ...[0, .25, .5, .75, 1].map(t => { const [y, z] = arch(t * Math.PI); return long(y, z, true); }),
      long(bottom, -depth), long(bottom, depth)
    ];
  }

  const place = (lines, angle, dx, dy) => lines.map(line => line.map(([x, y, z]) =>
    [x * Math.cos(angle) - y * Math.sin(angle) + dx, x * Math.sin(angle) + y * Math.cos(angle) + dy, z]));

  /* Models. tall and wide are the space the drawing needs; centre is the point it turns around.
     from/to say when a part arrives while the model is being put together (0 to 1). */
  const models = {
    implant: {
      tall: 5.1, wide: 3.9, centre: -.62, tilt: .3, reach: 1.7, yaw: t => .5 + t * .32,
      marks: { crown: 1.05, abutment: .1, implant: -1.35 },
      parts: () => [
        { lines: jaw(-1.2, 1.2, .95, -2.5, 5), strength: .34 },
        { lines: fixture(), hot: true, strength: 1, lift: 1.5, turn: 2, from: 0, to: .55 },
        { lines: abutment(), strength: .75, lift: 1.3, from: .3, to: .75 },
        { lines: crown(.5, .92, .27, .98), strength: .8, lift: 1.3, from: .5, to: 1 }
      ]
    },
    wisdom: {
      tall: 5, wide: 6.6, centre: -.35, tilt: .3, reach: 2.7, yaw: t => -.3 + .42 * Math.sin(t * .42),
      parts: () => [
        { lines: jaw(-2.5, 3, 1.15, -2.45, 7, x => x > .4 ? (x - .4) ** 2 * .16 : 0), strength: .34 },
        { lines: place(molar(), 0, -1.2, 0), strength: .75 },
        { lines: place(molar(), .95, 1.38, -.35), hot: true, strength: .95 }
      ]
    }
  };

  const LEVELS = 6; // how many steps of brightness between the far side and the near side

  function project(model, w, h) {
    const scale = Math.min(h / model.tall, w / model.wide);
    const ct = Math.cos(model.tilt), st = Math.sin(model.tilt), cx = w * (model.x || .5);
    return (x, y, z) => {
      y -= model.centre;
      const depth = z * ct + y * st, k = scale * 9 / (9 - depth);
      return [cx + x * k, h / 2 - (y * ct - z * st) * k, depth];
    };
  }

  function drawModel(ctx, w, h, model, parts, time, built, colour) {
    const to2d = project(model, w, h), yaw = model.yaw(time);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const part of parts) {
      const p = part.to ? ease((built - part.from) / (part.to - part.from)) : 1;
      if (!p) continue;
      const lift = (part.lift || 0) * (1 - p), spin = yaw + (part.turn || 0) * TAU * (1 - p);
      const c = Math.cos(spin), s = Math.sin(spin), bins = Array.from({ length: LEVELS }, () => new Path2D());
      for (const line of part.lines) {
        let last;
        for (const [x, y, z] of line) {
          const now = to2d(x * c + z * s, y + lift, z * c - x * s);
          if (last) {
            const near = ((last[2] + now[2]) / 2 + model.reach) / (2 * model.reach);
            const bin = bins[Math.min(LEVELS - 1, Math.floor(clamp(near) * LEVELS))];
            bin.moveTo(last[0], last[1]);
            bin.lineTo(now[0], now[1]);
          }
          last = now;
        }
      }
      ctx.strokeStyle = part.hot ? colour.hot : colour.wire;
      bins.forEach((bin, i) => {
        const alpha = part.strength * p * (.07 + .85 * ((i + .5) / LEVELS) ** 1.7);
        if (part.hot && i > 2) { ctx.globalAlpha = alpha * .16; ctx.lineWidth = 5; ctx.stroke(bin); } // soft glow
        ctx.globalAlpha = alpha;
        ctx.lineWidth = part.hot ? 1.25 : 1;
        ctx.stroke(bin);
      });
    }
    ctx.globalAlpha = 1;
  }

  /* The mountain ridge: rows of peaks, drawn back to front so nearer rows hide the ones behind. */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = ease(x - xi), v = ease(y - yi);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  function peak(x, y) {
    let sum = 0, size = 1, scale = 1, total = 0;
    for (let i = 0; i < 5; i++) {
      sum += size * (1 - Math.abs(2 * noise(x * scale + i * 19, y * scale + i * 7) - 1)) ** 2;
      total += size; size *= .46; scale *= 2.1;
    }
    return sum / total;
  }
  const ROWS = 30;
  function ridgeHeights(w) {
    const points = Math.ceil(w / 5) + 1, spread = Math.min(330, Math.max(130, w / 3)); // narrower peaks on narrower screens
    return Array.from({ length: ROWS }, (_, r) => Float32Array.from({ length: points }, (_, i) => peak(i * 5 / spread + 4, r * .085 + 2)));
  }
  function drawRidge(ctx, w, h, rows, built, colour) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.2;
    ctx.fillStyle = colour.ground;
    ctx.strokeStyle = colour.wire;
    rows.forEach((row, r) => {
      const near = r / (ROWS - 1), base = h * (.62 + .42 * near), size = h * (.78 - .5 * near) * ease(built * 1.5 - near * .5);
      const outline = new Path2D();
      row.forEach((height, i) => outline.lineTo(i * 5, base - height * size));
      const body = new Path2D(outline);
      body.lineTo(w + 5, h + 5);
      body.lineTo(0, h + 5);
      ctx.globalAlpha = 1;
      ctx.fill(body);
      ctx.globalAlpha = .28 + .5 * near;
      ctx.stroke(outline);
    });
    ctx.globalAlpha = 1;
  }

  function start(canvas) {
    const ctx = canvas.getContext('2d'), kind = canvas.dataset.model, ridge = kind === 'mountains';
    const model = models[kind], parts = model && model.parts();
    const style = getComputedStyle(canvas);
    const colour = {
      wire: style.getPropertyValue('--wire').trim(),
      hot: style.getPropertyValue('--wire-hot').trim(),
      ground: getComputedStyle(canvas.closest('section')).backgroundColor
    };
    const BUILD = ridge ? 1.8 : 2.6; // seconds to put the drawing together
    let w = 0, h = 0, rows, began = 0, last = 0, frame = 0;

    const paint = (time, built) => ridge ? drawRidge(ctx, w, h, rows, built, colour) : drawModel(ctx, w, h, model, parts, time, built, colour);

    const tick = now => {
      frame = 0;
      began ||= now;
      const time = (now - began) / 1000, built = clamp(time / BUILD);
      if (built < 1 || now - last > 30) { paint(time, built); last = now; } // about 30 frames a second once assembled
      if (!ridge || built < 1) frame = requestAnimationFrame(tick);
    };

    const fit = () => {
      const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (!box.width || !box.height) return;
      w = box.width; h = box.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ridge) rows = ridgeHeights(w);
      else {
        model.x = canvas.nextElementSibling?.classList.contains('parts') ? .35 : .5; // leave room for labels
        const to2d = project(model, w, h);
        for (const [name, y] of Object.entries(model.marks || {})) {
          const label = canvas.parentElement.querySelector(`[data-mark="${name}"]`);
          if (label) label.style.top = to2d(0, y, 0)[1] + 'px';
        }
      }
      if (still.matches) paint(1.2, 1);
      else paint((last - began) / 1000 || 0, began ? clamp((last - began) / 1000 / BUILD) : 0);
    };

    new ResizeObserver(fit).observe(canvas);
    fit();
    if (still.matches) return;
    new IntersectionObserver(([entry]) => { // only move while it can be seen
      if (entry.isIntersecting && !frame) frame = requestAnimationFrame(tick);
      if (!entry.isIntersecting && frame) { cancelAnimationFrame(frame); frame = 0; }
    }).observe(canvas);
  }

  document.querySelectorAll('canvas[data-model]').forEach(start);
})();
