/* Work v3 (/next/v3/work/): a figure beside each area's lead, each its own
   device and each saying one sentence at a glance, in the house materials
   (line, amber, mono numbers):
     radar    detection: what you watch, you see; the one that matters
              comes in through the slice nobody covers.
     rewind   investigations: the cause started years before the incident.
              Several timelines, in turn.
     runbook  preparedness: the plan meets the first thing it didn't expect;
              everything after it waits. Several runbooks, in turn.
     web      third-party: a failure somewhere you don't control reaches you.
     patch    culture: something happens and the team turns up for each
              other, in a chat, the team's patch behind it.
   Colours come from the figure's section; each runs only while on screen;
   with reduced motion each is drawn once, still. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R = Math.random, PI2 = Math.PI * 2;
  function rnd(a, b) { return a + R() * (b - a); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  var FIGS = {
    /* investigations: the incident plays out in clock times, close together;
       then time runs back past a break in the line into years, and the
       decisions that mattered light up and tie back to it. Only numbers. */
    rewind: function (c, g) {
      var t, T = 12, times, years, hits, L = 2, TX = [.67, .795, .92], turn = -1;
      var y0 = new Date().getFullYear() - 1;
      var SETS = [
        { near: ['14:02', '14:17', '14:31'], far: [y0, y0 - 2, y0 - 4, y0 - 7] },
        { near: ['02:14', '02:51', '03:07'], far: ['Sep', 'May', 'Jan', y0 - 2] },
        { near: ['Mon', 'Tue', 'Wed'], far: [y0, y0 - 1, y0 - 3, y0 - 6] },
        { near: ['09:41', '09:44', '09:52'], far: [y0 - 1, y0 - 4, y0 - 9, y0 - 15] },
        { near: ['23:10', '23:58', '00:20'], far: ['Nov', 'Jul', 'Mar', y0 - 3] }
      ];
      function reset() {
        t = 0; turn = (turn + 1) % SETS.length;
        var set = SETS[turn];
        times = set.near;
        years = [.47, .34, .21, .08].map(function (x, i) { return { x: x, y: set.far[i] }; });
        var h = [[1, 3], [0, 2], [2, 3], [0, 3], [1, 2]]; hits = h[Math.floor(R() * h.length)];
      }
      function head() { var ix = TX[L] * g.W; return ix - (ix - g.W * .05) * ease((t - 3) / 4.6); }
      function step(dt) {
        t += dt; if (t > T) reset();
        var hx = head();
        if (t > 3) years.forEach(function (yr) { if (yr.at == null && hx <= yr.x * g.W) yr.at = t; });
      }
      function label(txt, x, y, col, a) {
        c.globalAlpha = a; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'bottom';
        c.font = '500 ' + (g.W < 420 ? 10 : 11) + 'px "IBM Plex Mono", ui-monospace, Menlo, monospace';
        c.fillText(txt, x, y);
      }
      function draw() {
        var W = g.W, H = g.H, k = g.col, ay = Math.round(H * .62) + .5, ix = TX[L] * W, bx = .575 * W;
        c.clearRect(0, 0, W, H);
        var fade = t > T - .8 ? (T - t) / .8 : 1;
        /* the line, broken where hours become years */
        c.globalAlpha = .5 * fade; c.strokeStyle = k.muted; c.lineWidth = 1;
        c.beginPath(); c.moveTo(W * .04, ay); c.lineTo(bx - 6, ay); c.moveTo(bx + 6, ay); c.lineTo(W * .96, ay); c.stroke();
        c.beginPath(); c.moveTo(bx - 9, ay + 6); c.lineTo(bx - 3, ay - 6); c.moveTo(bx + 3, ay + 6); c.lineTo(bx + 9, ay - 6); c.stroke();
        /* the incident, minute by minute */
        times.forEach(function (s, i) {
          var a = ease((t - i * .7) / .4) * fade; if (a <= 0) return;
          var x = TX[i] * W, last = i === L;
          c.globalAlpha = a; c.strokeStyle = last ? k.amber : k.fg;
          c.beginPath(); c.moveTo(x, ay - 6); c.lineTo(x, ay + 6); c.stroke();
          label(s, x, ay - 12, last ? k.amber : k.fg, a);
          if (last) { c.globalAlpha = a; c.fillStyle = k.amber; c.beginPath(); c.arc(x, ay, 5 + Math.max(0, 1 - (t - 1.5)) * 5, 0, PI2); c.fill(); }
        });
        /* running back */
        var p = ease((t - 3) / 4.6), hx = head();
        if (t > 3 && p < 1) { c.globalAlpha = .8 * fade; c.strokeStyle = k.amber; c.beginPath(); c.moveTo(hx, ay - 26); c.lineTo(hx, ay + 14); c.stroke(); }
        years.forEach(function (yr, i) {
          var x = yr.x * W; if (yr.at == null) return;
          var a = Math.min(1, (t - yr.at) / .4 + .2) * fade, hit = hits.indexOf(i) > -1;
          c.globalAlpha = a; c.strokeStyle = hit ? k.amber : k.fg;
          c.beginPath(); c.moveTo(x, ay - 6); c.lineTo(x, ay + 6); c.stroke();
          label(String(yr.y), x, ay - 12, hit ? k.amber : k.fg, a);
          if (hit) {
            var q = ease((t - yr.at) / 1.1);
            c.globalAlpha = fade; c.strokeStyle = k.amber; c.lineWidth = 1.3;
            c.beginPath();
            for (var s = 0; s <= q; s += .02) {
              var u = s, px = x + (ix - x) * u, py = ay + 8 + Math.sin(u * Math.PI) * H * .26;
              if (s === 0) c.moveTo(px, py); else c.lineTo(px, py);
            }
            c.stroke(); c.lineWidth = 1;
            c.fillStyle = k.amber; c.beginPath(); c.arc(x, ay, 3.5, 0, PI2); c.fill();
          }
        });
        c.globalAlpha = 1;
      }
      return { reset: reset, step: step, draw: draw, warm: 9 };
    },

    /* detection, in one sentence: what you watch, you see; what you don't,
       you don't. A radar sweeps; everything it passes over lights up and is
       counted, except in the slices nobody covers, where the contacts that
       matter (amber) walk in unseen: one, or several, a different picture
       each time round. */
    radar: function (c, g) {
      var t, T = 12, blips, foes, gaps, seen, ang, turn = -1;
      var SETS = [{ g: [.75], f: 1 }, { g: [.9], f: 3 }, { g: [.6, .5], f: 2 }, { g: [1.2], f: 5 }, { g: [.5, .45, .4], f: 4 }];
      function reset() {
        t = 0; blips = []; seen = 0; ang = -Math.PI / 2;
        turn = (turn + 1) % SETS.length; var set = SETS[turn], a0 = rnd(0, PI2);
        gaps = set.g.map(function (w, i) { return { a: a0 + i * PI2 / set.g.length + rnd(-.2, .2), w: w }; });
        for (var i = 0; i < 26; i++) {
          var a = rnd(0, PI2), n = 0; while (inGap(a) && n++ < 20) a = rnd(0, PI2);
          if (!inGap(a)) blips.push({ a: a, r: rnd(.18, .95), lit: -9, drift: rnd(-.02, .02) });
        }
        foes = [];
        for (i = 0; i < set.f; i++) { var gp = gaps[i % gaps.length]; foes.push({ a: gp.a + gp.w * rnd(.2, .8), r: 1.02, v: rnd(.75, 1.15), d: i * .7 }); }
      }
      function inGap(a) { return gaps.some(function (gp) { var d = ((a - gp.a) % PI2 + PI2) % PI2; return d < gp.w; }); }
      function step(dt) {
        t += dt; if (t > T) reset();
        var prev = ang; ang += dt * 1.6;
        blips.forEach(function (b) {
          b.a += b.drift * dt;
          var d = ((b.a - prev) % PI2 + PI2) % PI2;
          if (d < (ang - prev)) { b.lit = t; seen++; }
        });
        foes.forEach(function (f) { f.r = Math.max(.08 + f.d * .03, 1.02 - Math.max(0, t - 1 - f.d) * f.v / (T - 2.5)); });
      }
      function draw() {
        var W = g.W, H = g.H, k = g.col, R0 = Math.min(W * .34, H * .44), span = Math.min(W * .94, 2 * R0 + Math.max(110, R0 * 1.1)), left = (W - span) / 2, cx = left + R0, cy = H * .5;
        var mono = 'px "IBM Plex Mono", ui-monospace, Menlo, monospace', fs = W < 420 ? 10 : 11;
        c.clearRect(0, 0, W, H);
        var fade = t > T - .8 ? (T - t) / .8 : 1;
        c.globalAlpha = fade;
        /* the scope */
        c.strokeStyle = k.muted; c.lineWidth = 1;
        [1, .66, .33].forEach(function (f) { c.globalAlpha = .45 * fade; c.beginPath(); c.arc(cx, cy, R0 * f, 0, PI2); c.stroke(); });
        c.beginPath(); c.moveTo(cx - R0, cy); c.lineTo(cx + R0, cy); c.moveTo(cx, cy - R0); c.lineTo(cx, cy + R0); c.stroke();
        /* the slice nobody covers */
        gaps.forEach(function (gp) {
          c.globalAlpha = .9 * fade; c.fillStyle = k.bg;
          c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R0 + 1, gp.a, gp.a + gp.w); c.closePath(); c.fill();
          c.setLineDash([3, 4]); c.strokeStyle = k.muted; c.globalAlpha = .7 * fade;
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(gp.a) * R0, cy + Math.sin(gp.a) * R0);
          c.moveTo(cx, cy); c.lineTo(cx + Math.cos(gp.a + gp.w) * R0, cy + Math.sin(gp.a + gp.w) * R0); c.stroke(); c.setLineDash([]);
        });
        /* the sweep and its afterglow, dark over the slice */
        for (var i = 0; i < 24; i++) {
          var a0 = ang - i * .045;
          if (inGap(a0)) continue;
          c.globalAlpha = (1 - i / 24) * .22 * fade; c.fillStyle = k.fg;
          c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R0, a0 - .045, a0); c.closePath(); c.fill();
        }
        if (!inGap(ang)) { c.globalAlpha = .9 * fade; c.strokeStyle = k.fg; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * R0, cy + Math.sin(ang) * R0); c.stroke(); }
        /* everything it passes over */
        blips.forEach(function (b) {
          var age = t - b.lit; if (age > 3) return;
          c.globalAlpha = Math.max(0, 1 - age / 3) * fade; c.fillStyle = k.fg;
          c.beginPath(); c.arc(cx + Math.cos(b.a) * b.r * R0, cy + Math.sin(b.a) * b.r * R0, 2.6, 0, PI2); c.fill();
        });
        /* the one that matters, walking in where nobody looks */
        foes.forEach(function (f) {
          if (t < 1 + f.d) return;
          var fx = cx + Math.cos(f.a) * f.r * R0, fy = cy + Math.sin(f.a) * f.r * R0;
          c.globalAlpha = fade; c.fillStyle = k.amber; c.beginPath(); c.arc(fx, fy, 3.4, 0, PI2); c.fill();
          c.strokeStyle = k.amber; c.globalAlpha = .5 * fade; c.setLineDash([2, 3]);
          c.beginPath(); c.moveTo(cx + Math.cos(f.a) * 1.02 * R0, cy + Math.sin(f.a) * 1.02 * R0); c.lineTo(fx, fy); c.stroke(); c.setLineDash([]);
        });
        /* the count beside it */
        var tx = left + span; c.textAlign = 'right'; c.textBaseline = 'middle'; c.globalAlpha = fade;
        c.font = '300 ' + (fs * 2.4) + mono; c.fillStyle = k.fg; c.fillText(String(seen), tx, cy - fs * 1.6);
        c.font = '500 ' + fs + mono; c.fillStyle = k.muted; c.fillText('detected ✓', tx, cy + fs * .4);
        c.fillStyle = k.amber; c.font = '600 ' + fs + mono; c.fillText(foes.filter(function (f) { return t >= 1 + f.d; }).length + ' unseen', tx, cy + fs * 2.4);
        c.globalAlpha = 1;
      }
      return { reset: reset, step: step, draw: draw, warm: 9 };
    },

    /* preparedness, in one sentence: the plan meets the first thing it
       didn't expect. A runbook ticks itself off until one step meets
       reality; everything after it waits. A different runbook each time. */
    runbook: function (c, g) {
      var t, T = 11, turn = -1, rb;
      var BOOKS = [
        [['declare incident', '✓'], ['page on-call', '✓'], ['reach the CISO', '✕ no answer'], ['legal sign-off', ''], ['notify customers', '']],
        [['isolate host', '✓'], ['restore from backup', '✕ backups encrypted'], ['call vendor support', ''], ['update status page', ''], ['brief executives', '']],
        [['open the bridge', '✓'], ['share indicators', '✓'], ['approve shutdown', '✕ who decides?'], ['brief the board', ''], ['press statement', '']],
        [['declare incident', '✓'], ['update status page', '✕ hosted on the affected system'], ['notify customers', ''], ['call vendor support', ''], ['brief executives', '']],
        [['page on-call', '✓'], ['revoke credentials', '✓'], ['call vendor support', '✕ ticket queued: 3 days'], ['restore service', ''], ['notify customers', '']]
      ];
      function reset() { t = 0; turn = (turn + 1) % BOOKS.length; rb = BOOKS[turn]; }
      function step(dt) { t += dt; if (t > T) reset(); }
      function draw() {
        var W = g.W, H = g.H, k = g.col, mono = 'px "IBM Plex Mono", ui-monospace, Menlo, monospace', fs = W < 420 ? 11 : 12;
        c.clearRect(0, 0, W, H);
        var fade = t > T - .8 ? (T - t) / .8 : 1, x0 = W * .06, lh = Math.min(H * .15, fs * 2.6), y0 = H * .5 - lh * 2;
        var broke = rb.findIndex(function (r) { return r[1].charAt(0) === '✕'; }), per = 1.1;
        var mins = Math.min(broke, Math.max(0, (t - .3) / per)) * 9 + Math.max(0, t - .3 - broke * per - .5) * 14;
        var hh = Math.floor(mins / 60), mm = Math.floor(mins % 60);
        c.textBaseline = 'middle'; c.globalAlpha = fade; c.font = '500 ' + fs + mono; c.fillStyle = k.muted; c.textAlign = 'right';
        c.fillText('T+' + hh + ':' + (mm < 10 ? '0' : '') + mm, W * .94, y0 - lh);
        rb.forEach(function (r, i) {
          var y = y0 + i * lh, q = ease((t - .3 - i * .2) / .4); if (q <= 0) return;
          var at = .3 + i * per, done = t > at + .6, fail = i === broke, after = i > broke;
          c.globalAlpha = q * fade * (after ? .4 : 1);
          /* the box */
          c.strokeStyle = fail && done ? k.amber : k.fg; c.lineWidth = 1.2; c.strokeRect(x0 + .5, y - fs * .55, fs * 1.1, fs * 1.1);
          if (!after && done && !fail) { c.beginPath(); c.moveTo(x0 + fs * .25, y); c.lineTo(x0 + fs * .5, y + fs * .3); c.lineTo(x0 + fs * .95, y - fs * .35); c.stroke(); }
          c.lineWidth = 1;
          c.textAlign = 'left'; c.font = '500 ' + fs + mono; c.fillStyle = fail && done ? k.amber : k.fg;
          c.fillText(r[0], x0 + fs * 2, y);
          /* its status: working on it, then done, or not */
          c.textAlign = 'right';
          if (after) { if (t > broke * per + 1.2) { c.fillStyle = k.muted; c.fillText('waiting', W * .94, y); } return; }
          if (t > at && !done) { c.fillStyle = k.muted; c.fillText('.'.repeat(1 + Math.floor((t - at) * 6) % 3), W * .94, y); }
          if (done && !fail) { c.fillStyle = k.muted; c.fillText('done', W * .94, y); }
          if (done && fail) { c.fillStyle = k.amber; c.font = '600 ' + fs + mono; c.fillText(r[1], W * .94, y); }
        });
        c.globalAlpha = 1;
      }
      return { reset: reset, step: step, draw: draw, warm: 7 };
    },

    /* culture, in one sentence: something happens, and the team turns up for
       each other. A chat at an odd hour: one person asks, the others answer
       one by one, and the last word is the team's motto, which everyone
       reacts to. The team's patch is worked in four ways, to compare
       (?team=a|b|c|d, or ?team=patch for the patch alone):
         b  (the one) the patch sits behind the chat, faint, and comes up at the motto
         a  everyone's avatar wears the team's mark
         c  the chat, then the patch stitched in once everyone is there
         d  roll call: the patch with a place for each person round it, filled
            as they answer; the banner goes on with the motto
       (Channel names, people's initials, lines and mottos are drafts.) */
    patch: function (c, g) {
      var qv = new URLSearchParams(location.search).get('team');
      var mode = /^(a|b|c|d|patch)$/.test(qv) ? qv : 'b';
      var t, T, Tc, turn = -1, team, msgs, people, scroll = 0;
      var TEAMS = [
        { name: 'night shift', chan: 'night-shift', clock: '02:47', motto: 'we were up anyway.', mark: 'mug',
          chat: [['mk', 'weird logins on the vpn. anyone up?'], ['jr', 'here'], ['sa', 'pulling the logs'], ['dt', "I'll take comms"], ['jr', "coffee's on"], ['mk', 'we were up anyway.']] },
        { name: 'blue team', chan: 'blue-team', clock: '09:12', motto: "it's always dns.", mark: 'shield',
          chat: [['al', "prod is down. who's around?"], ['pk', 'on it'], ['rn', "not the firewall"], ['al', 'not the certs either'], ['pk', 'so…'], ['rn', "it's always dns."]] },
        { name: 'detection eng', chan: 'detection-eng', clock: '16:40', motto: "logs or it didn't happen.", mark: 'eye',
          chat: [['ti', 'did we catch tuesday’s thing?'], ['bo', 'yes. 14:02'], ['ti', 'says who?'], ['ev', 'alert, query, timeline ↓'], ['bo', "logs or it didn't happen."]] }
      ];
      function reset() {
        t = 0; scroll = 0; turn = (turn + 1) % TEAMS.length; team = TEAMS[turn];
        var at = .6;
        msgs = team.chat.map(function (m, i, all) {
          if (i) at += m[1].length > 12 ? 1.45 : 1.05;
          return { who: m[0], text: m[1], at: at, alert: !i, motto: i === all.length - 1 };
        });
        people = []; team.chat.forEach(function (m) { if (people.indexOf(m[0]) < 0) people.push(m[0]); });
        Tc = at + 2.4;
        T = mode === 'patch' ? 9.5 : mode === 'c' ? Tc + 6.8 : Tc + 2.6;
      }
      function step(dt) { t += dt; if (t > T) reset(); }
      function arcText(txt, r, fs, n) {
        var each = fs * .8 / r, span = each * (txt.length - 1);
        for (var i = 0; i < Math.min(n, txt.length); i++) {
          var a = -Math.PI / 2 - span / 2 + i * each;
          c.save(); c.rotate(a); c.translate(r, 0); c.rotate(Math.PI / 2); c.fillText(txt[i], 0, 0); c.restore();
        }
      }
      function star(x, y, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .42 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
      function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
      /* each mark at unit size r, centred; amber fill, ink detail */
      var MARKS = {
        mug: function (r, A, D) {
          c.fillStyle = A; c.strokeStyle = A; c.lineWidth = r * .14;
          c.beginPath(); c.moveTo(-r * .55, -r * .2); c.lineTo(r * .35, -r * .2); c.lineTo(r * .3, r * .7); c.quadraticCurveTo(r * .28, r * .8, r * .18, r * .8); c.lineTo(-r * .43, r * .8); c.quadraticCurveTo(-r * .53, r * .8, -r * .5, r * .7); c.closePath(); c.fill();
          c.beginPath(); c.arc(r * .42, r * .25, r * .24, -Math.PI / 2, Math.PI / 2); c.stroke();
          c.lineWidth = r * .08; c.lineCap = 'round';
          [-.35, -.1, .15].forEach(function (x) { c.beginPath(); c.moveTo(r * x, -r * .32); c.bezierCurveTo(r * (x + .12), -r * .5, r * (x - .12), -r * .62, r * x, -r * .82); c.stroke(); });
          c.fillStyle = D; c.fillRect(-r * .38, r * .08, r * .56, r * .08);
        },
        shield: function (r, A, D) {
          c.fillStyle = A; c.beginPath(); c.moveTo(0, -r * .85); c.lineTo(r * .7, -r * .55); c.lineTo(r * .62, r * .2); c.quadraticCurveTo(r * .45, r * .65, 0, r * .9); c.quadraticCurveTo(-r * .45, r * .65, -r * .62, r * .2); c.lineTo(-r * .7, -r * .55); c.closePath(); c.fill();
          c.fillStyle = D; c.beginPath(); c.arc(0, -r * .12, r * .17, 0, PI2); c.fill();
          c.beginPath(); c.moveTo(-r * .1, -r * .02); c.lineTo(r * .1, -r * .02); c.lineTo(r * .15, r * .42); c.lineTo(-r * .15, r * .42); c.closePath(); c.fill();
        },
        eye: function (r, A, D) {
          c.fillStyle = A; c.beginPath(); c.moveTo(-r * .85, 0); c.quadraticCurveTo(0, -r * .75, r * .85, 0); c.quadraticCurveTo(0, r * .75, -r * .85, 0); c.fill();
          c.fillStyle = D; c.beginPath(); c.arc(0, 0, r * .3, 0, PI2); c.fill();
          c.fillStyle = A; c.beginPath(); c.arc(0, 0, r * .13, 0, PI2); c.fill();
          c.strokeStyle = A; c.lineWidth = r * .07; c.lineCap = 'round';
          [-.5, -.17, .17, .5].forEach(function (x) { c.beginPath(); c.moveTo(r * x, -r * .44 + Math.abs(x) * r * .2); c.lineTo(r * x * 1.25, -r * .68 + Math.abs(x) * r * .2); c.stroke(); });
        }
      };
      var k, mono = '"IBM Plex Mono", ui-monospace, Menlo, monospace', sans;

      /* the patch, embroidered in over tt seconds; bt: seconds since the banner started (< 0: none) */
      function drawPatch(cx, cy, R0, tt, fade, bwMax, bt) {
        c.save(); c.translate(cx, cy); c.rotate(Math.sin(t * .5) * .025);
        c.globalAlpha = fade; c.lineCap = 'butt';
        var q1 = ease(tt / 1.2), a1 = -Math.PI / 2, a2 = a1 + PI2 * q1;
        c.fillStyle = k.fg; c.globalAlpha = .07 * fade * q1; c.beginPath(); c.arc(0, 0, R0 * .74, 0, PI2); c.fill();
        c.globalAlpha = .9 * fade; c.strokeStyle = k.fg; c.lineWidth = R0 * .06;
        c.beginPath(); c.arc(0, 0, R0 * .97, a1, a2); c.stroke();
        c.strokeStyle = k.bg; c.lineWidth = 1; c.setLineDash([2, 3]); c.globalAlpha = .6 * fade;
        c.beginPath(); c.arc(0, 0, R0 * .97, a1, a2); c.stroke(); c.setLineDash([]);
        c.globalAlpha = .55 * fade; c.strokeStyle = k.fg; c.setLineDash([3, 3]);
        if (tt > .8) { c.beginPath(); c.arc(0, 0, R0 * .74, a1, a1 + PI2 * ease((tt - .8) / 1)); c.stroke(); }
        c.setLineDash([]);
        var fs = Math.max(8, R0 * .12);
        c.globalAlpha = fade; c.fillStyle = k.fg; c.font = '700 ' + fs + 'px ' + mono; c.textAlign = 'center'; c.textBaseline = 'middle';
        if (tt > 1.4) arcText(team.name.toUpperCase(), R0 * .855, fs, Math.floor((tt - 1.4) * 16));
        if (tt > 2.3) { c.fillStyle = k.amber; star(-R0 * .855, R0 * .02, R0 * .055); star(R0 * .855, R0 * .02, R0 * .055); }
        if (tt > 2.5) {
          var q = ease((tt - 2.5) / 1.4), mr = R0 * .36;
          c.save(); c.beginPath(); c.rect(-mr * 1.2, -mr * 1.2, mr * 2.4 * q, mr * 2.4); c.clip();
          c.translate(0, -R0 * .06); MARKS[team.mark](mr, k.amber, k.bg);
          c.restore();
        }
        if (tt > 3.6) { c.globalAlpha = fade * ease((tt - 3.6) / .5); c.fillStyle = k.muted; c.font = '600 ' + (fs * .75) + 'px ' + mono; c.fillText('EST. ' + new Date().getFullYear(), 0, R0 * .48); }
        c.restore();
        if (bt >= 0) {
          var p = ease(bt / .6), bw = Math.min(bwMax, R0 * 2.5) * p, bh = R0 * .3, by = cy + R0 * .84;
          c.fillStyle = k.amber; c.globalAlpha = .55 * fade;
          [-1, 1].forEach(function (sd) { var x = cx + sd * bw / 2; c.beginPath(); c.moveTo(x, by - bh * .3); c.lineTo(x + sd * bh * .9, by - bh * .3); c.lineTo(x + sd * bh * .6, by + bh * .2); c.lineTo(x + sd * bh * .9, by + bh * .7); c.lineTo(x, by + bh * .7); c.closePath(); c.fill(); });
          c.globalAlpha = fade; c.fillRect(cx - bw / 2, by - bh / 2, bw, bh);
          c.strokeStyle = k.bg; c.setLineDash([2, 3]); c.globalAlpha = .5 * fade; c.strokeRect(cx - bw / 2 + 3, by - bh / 2 + 3, bw - 6, bh - 6); c.setLineDash([]);
          if (p >= 1) {
            var bf = Math.max(9, R0 * .13); c.font = '700 ' + bf + 'px ' + mono;
            while (bf > 7 && c.measureText(team.motto).width > bw - bh) { bf -= .5; c.font = '700 ' + bf + 'px ' + mono; }
            c.globalAlpha = fade; c.fillStyle = '#0d0c0d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(team.motto, cx, by + 1);
          }
        }
        c.globalAlpha = 1; c.lineWidth = 1;
      }

      /* a person: initials in a ring; badge: the team's mark worn at the shoulder */
      function avatar(x, y, r, who, badge, A) {
        c.globalAlpha = A * .12; c.fillStyle = k.fg; c.beginPath(); c.arc(x, y, r, 0, PI2); c.fill();
        c.globalAlpha = A * .7; c.strokeStyle = k.fg; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, PI2); c.stroke();
        c.globalAlpha = A; c.fillStyle = k.fg; c.font = '600 ' + (r * .78) + 'px ' + mono; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(who, x, y + r * .04);
        if (badge) {
          var bx = x + r * .8, by = y + r * .74, br = r * .6;
          c.fillStyle = k.bg; c.beginPath(); c.arc(bx, by, br, 0, PI2); c.fill();
          c.save(); c.translate(bx, by); MARKS[team.mark](br * .78, k.amber, k.bg); c.restore();
        }
      }
      function wrap(text, maxW) {
        var ws = text.split(' '), lines = [], cur = '';
        ws.forEach(function (w) { var tr = cur ? cur + ' ' + w : w; if (cur && c.measureText(tr).width > maxW) { lines.push(cur); cur = w; } else cur = tr; });
        lines.push(cur); return lines;
      }
      /* the thread in the box x0,y0,w,h; o.badges: avatars wear the mark */
      function drawChat(x0, y0, w, h, A, o) {
        var fs = Math.max(11.5, Math.min(14.5, h / 13, w / 24)), lh = fs * 1.28, ar = fs * .95, gap = fs * .5, pad = fs * .48, hdr = fs * 2;
        c.textBaseline = 'middle';
        c.globalAlpha = A; c.fillStyle = k.muted; c.font = '600 ' + (fs * .82) + 'px ' + mono;
        c.textAlign = 'left'; c.fillText('# ' + team.chan, x0, y0 + hdr * .38);
        c.textAlign = 'right'; c.fillText(team.clock, x0 + w, y0 + hdr * .38);
        var tx = x0 + ar * 2 + gap, maxW = x0 + w - tx - pad * 2;
        c.font = '500 ' + fs + 'px ' + sans;
        var rows = [];
        msgs.forEach(function (m) { if (t >= m.at) rows.push({ m: m, lines: wrap(m.text, maxW), age: t - m.at }); });
        var nx = msgs[rows.length];
        if (nx && rows.length && nx.at - t < .75) rows.push({ m: nx, typing: true, lines: [''], age: .75 - (nx.at - t) });
        var total = 0;
        rows.forEach(function (r) { r.h = r.lines.length * lh + pad * 2; total += r.h + gap; if (r.m.motto && !r.typing) total += fs * 1.9; });
        var avail = h - hdr, target = Math.max(0, total - avail);
        scroll = still ? target : scroll + (target - scroll) * .12;
        c.save(); c.beginPath(); c.rect(x0 - 2, y0 + hdr, w + 4, avail); c.clip();
        var y = y0 + hdr - scroll;
        rows.forEach(function (r) {
          var ap = ease(r.age / .3), yy = y + (1 - ap) * 8, top = Math.min(1, Math.max(0, (yy - y0 - hdr) / (r.h * .7) + 1));
          var a = A * ap * top, prev = rows.indexOf(r) ? rows[rows.indexOf(r) - 1].m.who : null;
          if (r.m.who !== prev) avatar(x0 + ar, yy + ar * 1.02, ar, r.m.who, o.badges, a);
          c.font = (r.m.motto ? '700 ' : '500 ') + fs + 'px ' + (r.m.motto ? mono : sans);
          var bw = r.typing ? fs * 3.2 : Math.max.apply(null, r.lines.map(function (l) { return c.measureText(l).width; })) + pad * 2;
          rr(tx, yy, bw, r.h, Math.min(r.h / 2, fs * .9));
          if (r.m.motto && !r.typing) { c.globalAlpha = a; c.fillStyle = k.amber; c.fill(); }
          else { c.globalAlpha = a * (r.m.alert ? 1 : .45); c.strokeStyle = r.m.alert ? k.amber : k.fg; c.lineWidth = r.m.alert ? 1.4 : 1; c.stroke(); }
          c.globalAlpha = a; c.textAlign = 'left';
          if (r.typing) {
            for (var i = 0; i < 3; i++) { c.globalAlpha = a * (.35 + .65 * Math.max(0, Math.sin(t * 7 - i * .9))); c.fillStyle = k.fg; c.beginPath(); c.arc(tx + fs * .95 + i * fs * .65, yy + r.h / 2, fs * .16, 0, PI2); c.fill(); }
          } else {
            c.fillStyle = r.m.motto ? '#0d0c0d' : k.fg;
            r.lines.forEach(function (l, i) { c.fillText(l, tx + pad, yy + pad + lh * (i + .5)); });
          }
          y += r.h + gap;
          if (r.m.motto && !r.typing) {
            var n = Math.min(people.length, Math.max(0, Math.floor((r.age - .5) * 5)));
            if (n) {
              var ph = fs * 1.5, pw = fs * 3.4, py = y - gap * .3;
              c.globalAlpha = a; rr(tx, py, pw, ph, ph / 2); c.strokeStyle = k.amber; c.lineWidth = 1; c.stroke();
              c.save(); c.translate(tx + ph * .55, py + ph / 2); MARKS[team.mark](ph * .3, k.amber, k.bg); c.restore();
              c.globalAlpha = a; c.fillStyle = k.fg; c.font = '600 ' + (fs * .85) + 'px ' + mono; c.textAlign = 'left'; c.fillText(String(n), tx + ph * 1.05, py + ph / 2 + 1);
            }
            y += fs * 1.9;
          }
        });
        c.restore(); c.globalAlpha = 1; c.lineWidth = 1;
      }

      function draw() {
        var W = g.W, H = g.H;
        k = g.col; sans = sans || getComputedStyle(document.body).fontFamily;
        c.clearRect(0, 0, W, H);
        var fade = t > T - .7 ? Math.max(0, (T - t) / .7) : 1, last = msgs[msgs.length - 1], said = t - last.at;
        if (mode === 'patch') { var R0 = Math.min(W * .28, H * .42); drawPatch(W / 2, H * .47, R0, t, fade, W * .86, t - 4.2); return; }
        var cw = Math.min(W, 460), cx0 = (W - cw) / 2;
        if (mode === 'a') drawChat(cx0, 4, cw, H - 8, fade, { badges: true });
        if (mode === 'b') {
          var Rb = Math.min(W * .4, H * .56);
          drawPatch(W / 2, H * .5, Rb, 99, fade * (said > 0 ? .1 + .22 * ease(said / .8) : .1), W, -1);
          drawChat(cx0, 4, cw, H - 8, fade, { badges: false });
        }
        if (mode === 'c') {
          if (t < Tc + .5) drawChat(cx0, 4, cw, H - 8, Math.min(fade, 1 - ease((t - Tc) / .5)), { badges: false });
          if (t > Tc) { var Rc = Math.min(W * .28, H * .42); drawPatch(W / 2, H * .47, Rc, (t - Tc) * 1.3, fade, W * .86, (t - Tc) * 1.3 - 4.2); }
        }
        if (mode === 'd') {
          var Rd = Math.min(H * .3, W * .17), pcx = Rd * 1.42 + 2, pcy = H * .46;
          var n = people.length;
          drawPatch(pcx, pcy, Rd, 99, fade, Rd * 2.2, said >= 0 ? said : -1);
          people.forEach(function (p, i) {
            var first = msgs.filter(function (m) { return m.who === p; })[0], inn = t >= first.at;
            var an = -Math.PI * .95 + i * (Math.PI * .9) / Math.max(1, n - 1), ax = pcx + Math.cos(an) * Rd * 1.22, ay = pcy + Math.sin(an) * Rd * 1.22, r = Math.max(9, Rd * .2);
            if (inn) avatar(ax, ay, r * (1 + .25 * Math.max(0, 1 - (t - first.at) / .3)), p, false, fade);
            else { c.globalAlpha = fade * .45; c.strokeStyle = k.fg; c.setLineDash([2, 3]); c.beginPath(); c.arc(ax, ay, r, 0, PI2); c.stroke(); c.setLineDash([]); }
          });
          var dx = pcx + Rd * 1.55;
          drawChat(dx, 4, Math.min(W - dx, 400), H - 8, fade, { badges: false });
        }
        c.globalAlpha = 1;
      }
      return { reset: reset, step: step, draw: draw, warm: 9 };
    },

    web: function (c, g) {
      var nodes, edges, t, fail, every = 4;
      function reset() {
        nodes = [{ x: 0, y: 0, r: 11, lv: 0 }]; edges = [];
        var P = 6, O = 9, i;
        for (i = 0; i < P; i++) { var a = i / P * PI2 + .3; nodes.push({ x: Math.cos(a) * .24, y: Math.sin(a) * .3, r: 4, lv: 1 }); edges.push([0, i + 1]); }
        for (i = 0; i < O; i++) {
          var b = i / O * PI2 + rnd(-.15, .15);
          nodes.push({ x: Math.cos(b) * .44, y: Math.sin(b) * .43, r: 2.6, lv: 2 });
          var n = nodes.length - 1, near = 1 + Math.round(((b - .3) / PI2 * P + P) % P) % P;
          edges.push([near, n]); if (R() < .45) edges.push([1 + (near % P), n]);
        }
        t = 0; fail = null;
      }
      function lit(e) {
        if (!fail) return 0;
        var s = t - fail.at;
        var a = e[0], b = e[1];
        if (b === fail.n && s > 0) return 1 - Math.max(0, s - 2.6) / 1;
        if (b === 0 || a === 0) { var hit = fail.via.indexOf(b === 0 ? a : b) > -1; return hit && s > .7 ? 1 - Math.max(0, s - 2.6) / 1 : 0; }
        return 0;
      }
      function step(dt) {
        t += dt;
        if (!fail || t - fail.at > every) {
          var n = 7 + Math.floor(R() * (nodes.length - 7));
          fail = { n: n, at: t, via: edges.filter(function (e) { return e[1] === n; }).map(function (e) { return e[0]; }) };
        }
      }
      function draw() {
        var W = g.W, H = g.H, k = g.col, cx = W / 2, cy = H / 2, sx = Math.min(W, H * 1.7), sy = H;
        function P(n) { return [cx + n.x * sx, cy + n.y * sy]; }
        c.clearRect(0, 0, W, H);
        edges.forEach(function (e) {
          var a = P(nodes[e[0]]), b = P(nodes[e[1]]), l = Math.max(0, Math.min(1, lit(e)));
          c.strokeStyle = l ? k.amber : k.muted; c.globalAlpha = l ? .35 + .65 * l : .45; c.lineWidth = l ? 1.4 : 1;
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        });
        c.globalAlpha = 1; c.lineWidth = 1;
        var s = fail ? t - fail.at : 9;
        nodes.forEach(function (n, i) {
          var p = P(n), hot = fail && (i === fail.n || (fail.via.indexOf(i) > -1 && s > .7) || (i === 0 && s > 1.4)) && s < 3.6;
          c.fillStyle = hot ? k.amber : k.fg;
          c.beginPath(); c.arc(p[0], p[1], n.r, 0, PI2); c.fill();
          if (i === 0) { c.strokeStyle = hot ? k.amber : k.fg; c.lineWidth = 1.5; c.globalAlpha = .6; c.beginPath(); c.arc(p[0], p[1], 20 + (hot ? Math.sin(s * 6) * 2.5 : 0), 0, PI2); c.stroke(); c.globalAlpha = 1; c.lineWidth = 1; }
        });
      }
      return { reset: reset, step: step, draw: draw, warm: 1.8 };
    }
  };

  document.querySelectorAll('.w3-fig').forEach(function (el) {
    var cv = el.querySelector('canvas'), c = cv.getContext('2d'), make = FIGS[el.dataset.fig];
    if (!make) return;
    var g = { W: 0, H: 0, col: {} }, f = make(c, g), on = false, last = 0, started = false;
    function size() {
      var dpr = Math.min(2, devicePixelRatio || 1);
      g.W = el.clientWidth; g.H = el.clientHeight;
      cv.width = Math.round(g.W * dpr); cv.height = Math.round(g.H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cs = getComputedStyle(el);
      ['fg', 'muted', 'amber', 'bg'].forEach(function (v) { g.col[v] = cs.getPropertyValue('--' + v).trim(); });
      if (!started) { f.reset(); started = true; if (still) { for (var i = 0; i < f.warm * 30; i++) f.step(1 / 30); } }
      f.draw();
    }
    function tick(ts) {
      if (!on) return;
      var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
      f.step(dt); f.draw();
      requestAnimationFrame(tick);
    }
    size();
    addEventListener('resize', size);
    if (still) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !on) { on = true; last = 0; requestAnimationFrame(tick); }
        else if (!e.isIntersecting) on = false;
      });
    }).observe(el);
  });
})();
