// 600 × 600 logical stage. Artwork uses a white outer keyline for dark wallpapers.
const INK = '#343654', WHITE = '#fff', ICE = '#83e4ff', SUN = '#ffda67', ROSE = '#ff7399';
const { PI, sin, cos } = Math;
const clip = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const ease = u => 1 - (1 - clip(u)) ** 3;
const fade = (u, from = .7) => 1 - clip((u - from) / (1 - from));
function pop(u) {
  const k = clip(u * 5) - 1;
  return 1 + 2.35 * k ** 3 + 1.35 * k * k;
}

const inks = new Map();
function path(d) {
  let p = inks.get(d);
  if (!p) { p = new Path2D(d); inks.set(d, p); }
  return p;
}

const shapes = {
  heart: 'M0 25 C-6 20 -31 6 -29 -10 C-28 -26 -9 -31 0 -16 C11 -32 31 -24 29 -7 C28 7 8 20 0 25Z',
  glint: 'M0 -29 C5 -9 7 -6 24 0 C7 6 5 9 0 29 C-5 9 -7 6 -24 0 C-7 -6 -5 -9 0 -29Z',
  star: 'M-4 -24 Q0 -32 4 -24 L10 -11 L24 -9 Q32 -8 25 -1 L15 8 L17 22 Q18 29 11 25 L0 19 L-13 25 Q-20 28 -18 20 L-15 8 L-25 -2 Q-31 -9 -23 -10 L-10 -12Z',
  drop: 'M0 -27 C-8 -14 -19 -4 -19 7 C-19 31 18 30 18 7 C18 -5 6 -17 0 -27Z',
  puff: 'M-24 11 Q-28 1 -21 -3 Q-21 -14 -10 -14 C-5 -28 16 -25 17 -11 C31 -10 33 10 21 12Z',
  bang: 'M-4 7 L-10 -24 C-11 -35 11 -35 10 -24 L4 7Z M6 23 A6 6 0 1 1 -6 23 A6 6 0 1 1 6 23Z',
  ask: 'M-16 -14 C-15 -32 15 -33 16 -15 C17 -2 0 -4 0 7 M0 23 L0 24',
  anger: 'M-22 -5 Q-6 -5 -6 -23 M5 -23 Q5 -5 22 -5 M22 5 Q5 5 5 23 M-6 23 Q-6 5 -22 5',
  z: 'M-15 -16 L14 -16 L-15 16 L16 16',
  ring: 'M-10 -23 Q10 0 -10 23',
  wave: 'M-11 -28 Q12 -5 -5 21 M5 -39 Q34 -14 19 12',
  note: 'M-6 9 L-6 -23 Q2 -17 16 -12 M-6 9 A9 8 0 1 1 -24 9 A9 8 0 1 1 -6 9Z',
  flick: 'M-20 0 L20 0',
  ray: 'M-25 0 L13 -7 Q25 0 13 7Z',
  dot: 'M7 0 A7 7 0 1 1 -7 0 A7 7 0 1 1 7 0Z',
  halo: 'M-106 0 C-106 -26 106 -26 106 0 C106 26 -106 26 -106 0Z',
  snow: 'M0 -27 L0 27 M-23 -13 L23 13 M-23 13 L23 -13 M-7 -21 L0 -14 L7 -21 M-7 21 L0 14 L7 21',
};
const strokes = { ask: 9, anger: 6, z: 7, ring: 5, wave: 5, note: 6, flick: 5, halo: 3, snow: 4 };
const glints = {
  heart: 'M-21 -8 Q-20 -16 -13 -16',
  drop: 'M-10 10 Q-10 15 -4 16',
  star: 'M-14 -4 L-8 -5',
};

function stamp(c, icon, x, y, size, angle, color, opacity = 1) {
  if (opacity <= .01 || size < .065) return;
  c.save();
  c.globalAlpha *= clip(opacity);
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  const p = path(shapes[icon]), stroke = strokes[icon];
  const edge = stroke ? stroke + 5 : 4.5;
  c.strokeStyle = WHITE;
  c.lineWidth = edge + (icon === 'halo' ? 2 : 5);
  c.stroke(p);
  c.strokeStyle = INK;
  c.lineWidth = edge;
  if (!stroke) { c.fillStyle = color; c.fill(p); }
  c.stroke(p);
  if (stroke) {
    c.strokeStyle = color;
    c.lineWidth = stroke;
    c.stroke(p);
    if (icon === 'note') { c.fillStyle = color; c.fill(p); }
  } else if (glints[icon]) {
    c.lineWidth = 5;
    c.strokeStyle = WHITE;
    c.stroke(path(glints[icon]));
  }
  c.restore();
}

const lifetime = { poke: .52, combo: .95, pet: 1.28, swap: 1.1, hello: .95, cheer: .95,
  grab: .72, drop: .38, throw: .48, crash: .67, land: .42 };

export function createEffects() {
  let event, ground, age = 0, faceAge = 0, lastFace, lastMode, lastGesture;
  let ambient = false, alt = 1;

  function trigger(kind, x, y) {
    if (!Object.hasOwn(lifetime, kind)) return;
    const next = { kind, x, y, life: lifetime[kind], age: 0, side: alt };
    if (kind === 'land' || kind === 'crash') {
      if (event?.kind === 'throw' || event?.kind === 'drop') event = null;
      if (kind !== 'land' || ground?.kind !== 'crash') ground = next;
      return;
    }
    if (kind === 'poke' && event?.kind === 'combo' && event.age < .28) return;
    if (kind === 'poke' || kind === 'pet') alt = -alt;
    if (kind === 'swap') ground = null;
    event = next;
  }

  function draw(c, frame, dt) {
    const step = Number.isFinite(dt) ? clip(dt, 0, .5) : 1 / 60;
    const { mode, face, gesture } = frame;
    const low = frame.motion === 'low';
    const x = clip(Number.isFinite(frame.headX) ? frame.headX : 300, 70, 530);
    const y = clip(Number.isFinite(frame.headY) ? frame.headY : 210, 85, 470);
    const r = clip(frame.headR || 125, 65, 212);
    const flank = x > 343 ? -1 : x < 257 ? 1 : frame.facing < 0 ? -1 : 1;
    const sideX = (s, add = 42) => clip(x + s * (r + add), 42, 558);
    const brow = Math.max(55, y - r * .79);
    const drift = low ? 0 : frame.motion === 'medium' ? .65 : 1;
    age += step;
    faceAge = lastFace === face ? faceAge + step : 0;
    if (mode !== lastMode) {
      if (mode === 'land' && !ground) trigger('land');
      if (mode === 'dizzy' && !ground) trigger('crash');
      if (mode === 'drag' && event?.kind !== 'grab') trigger('grab');
    }
    if (!event) {
      if (gesture?.kind === 'wave' && lastGesture !== 'wave') trigger('hello');
      else if (face !== lastFace && (face === 'love' || face === 'shy')) trigger('pet');
      else if (face !== lastFace && (face === 'excited' || face === 'wink')) trigger('cheer');
    }
    lastFace = face;
    lastMode = mode;
    lastGesture = gesture?.kind;

    const asleep = face === 'sleep' || mode === 'sleep' || (frame.drowse > .74 && mode === 'sit');
    const dizzy = face === 'dizzy' || (mode === 'dizzy' && face !== 'squeeze');
    const mark = faceAge < 1.35 && (face === 'surprised' || face === 'confused' || face === 'angry');
    const wet = face === 'worried' || face === 'scared' || face === 'flustered' || face === 'sad' || face === 'cry' || mode === 'drag';
    ambient = asleep || dizzy || mark || wet || face === 'listening' || face === 'thinking' || mode === 'dance';
    if (!ambient && !event && !ground) return;
    c.save();
    c.lineCap = c.lineJoin = 'round';
    const put = (icon, px, py, scale, rotation, tint, alpha) => stamp(c, icon, px, py, scale, rotation, tint, alpha);

    if (event) {
      const e = event;
      const u = clip((e.age + .024) / e.life), a = fade(u);
      if (!e.placed) {
        if (Number.isFinite(e.x) && Math.abs(e.x - x) > .23 * r) e.side = Math.sign(e.x - x);
        else if (x > 360 || x < 240) e.side = flank;
        e.placed = true;
      }
      const s = e.side;
      const bounce = low ? 1 : pop(u);
      const rise = drift * ease(u);
      switch (e.kind) {
        case 'poke': {
          // Follow the actual tap with a hollow ripple. The solid response stays outside the face.
          if (!low && u < .44 && Number.isFinite(e.x) && Number.isFinite(e.y)) {
            const v = u / .44;
            c.save();
            c.globalAlpha *= .82 * (1 - v);
            c.beginPath();
            c.arc(e.x, e.y, 7 + 28 * ease(v), 0, 2 * PI);
            c.strokeStyle = '#475275';
            c.lineWidth = 6;
            c.stroke();
            c.strokeStyle = WHITE;
            c.lineWidth = 4;
            c.stroke();
            c.restore();
          }
          const targetY = Number.isFinite(e.y) ? clip(e.y, 78, 492) : brow + 34;
          const depth = clip((targetY - y - .5 * r) / 100);
          const px = clip(x + s * (r * (1 - .36 * depth) + 32 + 29 * rise), 60, 540);
          const intro = low ? 1 : ease(6 * u);
          for (let i = -1; i <= 1; ++i) {
            const turn = i * .84;
            const dist = 11 + 17 * rise;
            put('ray', px + s * cos(turn) * dist, targetY + sin(turn) * dist,
              intro * (i === 0 ? .92 : .64), (s < 0 ? PI : 0) + s * turn, i === 0 ? SUN : WHITE, fade(u, .45));
          }
          put('glint', px - s * 15, targetY, .53 * bounce, .1, ICE, a);
          break;
        }
        case 'combo': {
          const v = low ? 1 : pop(u - .08);
          put('bang', sideX(s, 17), brow, bounce * 1.07, .14 * s, SUN, a);
          put('bang', sideX(s, 54), brow + 14, v * .82, .42 * s, ROSE, a);
          put('star', sideX(-s, 20 + 25 * rise), brow + 56 - 26 * rise, .86 * bounce, -.47 * s + .24 * drift * sin(u * 10), SUN, a);
          put('glint', sideX(-s, 3), brow - 12, .52 * v, -.2, ICE, a);
          break;
        }
        case 'pet': {
          for (let i = 0; i < (low ? 1 : 3); ++i) {
            const v = clip((u - i * .15) / .7);
            const sign = i === 1 ? -s : s;
            const px = sideX(sign, (i === 2 ? 61 : 16) + 15 * drift * sin(v * 4 + i));
            const py = Math.max(41, brow + 54 + i * 27 - drift * (60 * ease(v) + 34 * v));
            put('heart', px, py, (low ? 1 : pop(v)) * [1.06, .73, .52][i], sign * (.19 + .12 * sin(v * 7)), i === 2 ? '#ffa9bb' : ROSE, fade(v, .56));
          }
          put('glint', sideX(s, 61), brow - 12, .47 * bounce, .15, SUN, fade(u, .34));
          break;
        }
        case 'cheer': case 'hello': case 'swap': {
          if (e.kind === 'swap') {
            for (let i = 0; i < (low ? 2 : 6); i++) {
              const v = clip((u - .053 * i) / .73);
              const h = (i % 2 ? 1 : -1), row = i >> 1;
              const px = sideX(h, [22, 63, 12][row] + 10 * drift * sin(v * PI));
              const py = clip(brow + row * Math.min(142, (480 - brow) * .5) + (i % 2) * 25 + drift * (45 - 76 * ease(v)), 40, 560);
              put(i === 1 || i === 4 ? 'snow' : 'glint', px, py, (low ? 1 : pop(v)) * [.55, 1, .8, .56, .84, .68][i],
                h * (.08 + drift * v * .58), i === 0 || i === 3 ? SUN : ICE, fade(v, .45));
            }
          } else {
            const hello = e.kind === 'hello';
            put(hello ? 'wave' : 'star', sideX(-flank, 38), brow + 47 - 21 * rise,
              .95 * bounce, (hello ? -.5 : -.22) * flank + drift * .1 * sin(14 * u), SUN, a);
            put('glint', sideX(flank, 20 + 17 * rise), brow + 12, .79 * bounce, .18 * flank, ICE, a);
            put('glint', sideX(flank, 52), brow + 64, .48 * bounce, -.19, SUN, a);
          }
          break;
        }
        case 'grab': {
          for (const sign of [-1, 1]) put('wave', sideX(sign), brow + 14 + 25 * rise, .83 * bounce, sign < 0 ? 2.9 : -.2, ICE, a);
          put('drop', sideX(-s, 15), y - r * .36 + drift * 24 * u, .9 * bounce, -.24 * s, ICE, a);
          break;
        }
        case 'drop': case 'throw': {
          const fly = e.kind === 'throw';
          for (let i = 0; i < 3; i++) {
            const h = fly ? -flank : i === 1 ? -1 : 1;
            const dx = fly ? 41 : 18 + i * 19;
            const px = sideX(h, dx + (fly ? 27 * rise : 0));
            put('flick', px, y + (i - 1) * 43 - (fly ? 0 : 56 * rise), (i === 1 ? 1.37 : .83) * bounce,
              fly ? -.18 * flank : PI * .5, i === 1 ? ICE : WHITE, fade(u, .34));
          }
          break;
        }
      }
      e.age += step;
      if (e.age >= e.life) event = null;
    }

    if (ground) {
      const u = clip((ground.age + .024) / ground.life), crash = ground.kind === 'crash';
      const dist = 78 + drift * ease(u) * (crash ? 88 : 59);
      const scale = low ? .75 : pop(u) * (1 - .55 * u);
      for (const h of [-1, 1]) {
        put('puff', 300 + h * dist, 551 - drift * 8 * u, scale * (crash ? 1.46 : .92), .12 * h, WHITE, fade(u, .4) * .92);
        put('dot', 300 + h * (dist + 26), 537 - 26 * drift * u, .8 * scale, 0, ICE, fade(u, .4));
        if (crash) put('star', 300 + h * (dist - 26), 537 - 61 * drift * sin(u * 2.5), .8 * scale, h * u, SUN, fade(u));
      }
      ground.age += step;
      if (ground.age >= ground.life) ground = null;
    }

    if (!event && asleep) {
      for (let i = 0; i < 2; ++i) {
        const u = ((low ? .25 : age * .49) + i * .5) % 1;
        put('z', sideX(flank, 12 + u * 54), Math.max(42, brow + 74 - u * 129), .55 + .59 * u,
          flank * (.09 + .19 * u), ICE, low ? 1 : clip(6 * u) * fade(u, .72));
      }
    } else if (dizzy) {
      const cy = Math.max(52, y - r * 1.18);
      const radius = clip(.8 * r, 71, 130), cx = clip(x, radius + 32, 568 - radius);
      put('halo', cx, cy, radius / 106, -.08, SUN, .92);
      for (let i = 0; i < 3; ++i) {
        const angle = (low ? .6 : age * 4.7) + i * 2 * PI / 3;
        put('star', cx + radius * cos(angle), cy + 20 * sin(angle) - radius * .08 * cos(angle),
          .69 + .17 * sin(angle), .5 * sin(angle), i === 1 ? ICE : SUN);
      }
    } else if (!event && mark) {
      const u = faceAge / 1.35;
      const size = low ? 1 : pop(u);
      const angry = face === 'angry', ask = face === 'confused';
      put(angry ? 'anger' : ask ? 'ask' : 'bang', sideX(flank, 14), brow + 10, size, flank * .18 + drift * .07 * sin(u * 14),
        angry ? '#ff7186' : ask ? ICE : SUN, fade(u));
    } else if (!event && wet) {
      const tear = face === 'sad' || face === 'cry';
      for (let i = 0; i < (face === 'cry' ? 2 : 1); ++i) {
        const v = low ? .45 : (age * (tear ? .97 : .75) + .5 * i) % 1;
        const h = i ? flank : -flank;
        put('drop', sideX(h, tear ? -6 : 13), y + (tear ? 20 : -77) + 59 * v, .86 * pop(v), h * .19, ICE, fade(v, .49));
      }
    } else if (!event && face === 'listening') {
      for (let i = 0; i < 2; ++i) put('ring', sideX(flank, 24 + 24 * i), brow + 68,
        .63 + .26 * i, flank > 0 ? 0 : PI, ICE, .79 + .21 * drift * sin(age * 6 - i));
    } else if (!event && face === 'thinking') {
      for (let i = 0; i < 3; ++i) put('dot', sideX(flank, 8 + 27 * i), brow + 24 - i * 6,
        .81 + .21 * drift * sin(age * 5 - i), 0, i === 2 ? ICE : WHITE);
    } else if (!event && mode === 'dance') {
      for (let i = 0; i < 2; ++i) {
        const u = low ? .35 : (age * .86 + .5 * i) % 1;
        put('note', sideX(i ? -1 : 1), brow + 85 - 98 * u, .85 * pop(u), sin(3 * u) * (i ? .38 : -.38), i ? ROSE : ICE, fade(u));
      }
    }
    c.restore();
  }

  return { draw, trigger, get active() { return !!(event || ground || ambient); } };
}
