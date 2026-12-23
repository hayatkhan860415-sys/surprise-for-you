"use strict";
const MESSAGE = "just for you \u2661";          // words under the bouquet
const CODE_END = 5, SHUT_UP = 27, FLOWERS = 42, END = 50;
const cv = document.getElementById("c"), ctx = cv.getContext("2d");
const song = document.getElementById("song"), go = document.getElementById("go");
const photo = new Image(), eyes = new Image(), nameArt = new Image();
photo.src = ASSETS.photo;
eyes.src = ASSETS.eyes;
song.src = ASSETS.song;
nameArt.src = ASSETS.name;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function rnd(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

// ---------------------------------------------- screen size
let W, H, frameImg, pix;
const sampler = canvas(2, 2), sx = sampler.getContext("2d", { willReadFrequently: true });
function resize() {
  const wide = innerHeight / innerWidth < 1.3;                 // laptop or tablet
  const ar = wide ? 2 : innerHeight / innerWidth;
  W = 720; H = Math.round(720 * ar);
  cv.width = W; cv.height = H;
  cv.style.width = wide ? innerHeight / 2 + "px" : "100%";
  cv.style.left = wide ? (innerWidth - innerHeight / 2) / 2 + "px" : "0";
  frameImg = ctx.createImageData(W, H);
  pix = new Uint32Array(frameImg.data.buffer);
}

// ---------------------------------------------- ASCII engine
const sets = {};
function glyphs(cw, ch) {
  const key = cw + "x" + ch;
  if (sets[key]) return sets[key];
  const g = canvas(cw * 4, ch * 4), x = g.getContext("2d", { willReadFrequently: true });
  const out = [..." .`:-~=+*itvxsczoeyVXZO0mMW%B8&#@"].map(c => {
    x.clearRect(0, 0, g.width, g.height);
    x.fillStyle = "#fff"; x.font = "bold " + ch * 4.4 + "px monospace";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(c, cw * 2, ch * 2);
    const small = canvas(cw, ch), s = small.getContext("2d", { willReadFrequently: true });
    s.drawImage(g, 0, 0, cw, ch);
    const d = s.getImageData(0, 0, cw, ch).data, a = new Float32Array(cw * ch);
    let ink = 0;
    for (let i = 0; i < a.length; i++) { a[i] = Math.min(d[i * 4 + 3] / 255 * 1.25, 1); ink += a[i]; }
    return { a, ink };
  }).sort((p, q) => p.ink - q.ink);
  return (sets[key] = out);
}
// draw(context) paints the scene in screen units, then it is rebuilt from characters
function ascii(draw, cw, ch, colour, reveal, time) {
  const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch);
  if (sampler.width !== cols * 2 || sampler.height !== rows * 2) { sampler.width = cols * 2; sampler.height = rows * 2; }
  sx.setTransform(1, 0, 0, 1, 0, 0);
  sx.fillStyle = "#000"; sx.fillRect(0, 0, cols * 2, rows * 2);
  sx.setTransform(2 / cw, 0, 0, 2 / ch, 0, 0);
  draw(sx);
  const d = sx.getImageData(0, 0, cols * 2, rows * 2).data, set = glyphs(cw, ch), n = set.length;
  pix.fill(0xff000000);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let R = 0, G = 0, B = 0;
    for (let k = 0; k < 4; k++) {
      const i = ((r * 2 + (k >> 1)) * cols * 2 + c * 2 + (k & 1)) * 4;
      R += d[i]; G += d[i + 1]; B += d[i + 2];
    }
    R /= 4; G /= 4; B /= 4;
    const lum = R * .3 + G * .59 + B * .11;
    if (lum < 4) continue;
    let idx = Math.min(n - 1, Math.max(2, lum / 235 * (n - 1) | 0));
    if (reveal < 1) {
      const dist = Math.hypot(c / cols - .5, r / rows - .42);
      const order = dist * 1.1 + ((Math.sin(c * 12.99 + r * 78.23) * 43758.5) % 1 + 1) % 1 * .35;
      if (order > reveal) continue;
      if (order > reveal - .06) idx = 2 + ((c * 7 + r * 13 + (time * 15 | 0)) % (n - 2));
    }
    let shine = 1;
    if (colour) {
      const band = (c * cw + r * ch * .6 - time * 520) % 1500;
      if (Math.abs(band) < 70) { shine = 1.55; idx = 2 + ((idx + (time * 12 | 0)) % (n - 2)); }
    }
    const a = set[idx].a, floor = colour ? .2 * shine : .3, gain = colour ? 1.25 * shine : 1.12;
    for (let y = 0; y < ch; y++) {
      const py = r * ch + y; if (py >= H) break;
      for (let x = 0; x < cw; x++) {
        const px = c * cw + x; if (px >= W) break;
        const m = floor + gain * a[y * cw + x];
        pix[py * W + px] = 0xff000000 | (Math.min(255, B * m) << 16) | (Math.min(255, G * m) << 8) | Math.min(255, R * m);
      }
    }
  }
  ctx.putImageData(frameImg, 0, 0);
}

// ---------------------------------------------- her eyes, head and mood
const LOOKS = [[0,0,0],[13,0,0],[14.2,-1,0],[16.2,0,0],[17.6,1,-.1],[19.4,0,0],[20.8,.1,-1],[22.4,-.8,.6],
  [23.8,0,0],[25.2,.6,0],[26.3,0,0],[30.4,0,0],[31.2,-.9,-.2],[32.8,.9,-.2],[34.3,0,0],[35.5,0,.3],[36.8,-.8,0],[38.3,.8,0],[39.6,0,0]];
const BLINKS = [11.4, 13.9, 17.3, 20.4, 23.6, 25.8, 30.3, 34.2, 36.1, 38.9, 40.6];
function gazeAt(t) {
  let i = 0;
  while (i + 1 < LOOKS.length && LOOKS[i + 1][0] <= t) i++;
  const [at, x, y] = LOOKS[i], [, px, py] = LOOKS[Math.max(i - 1, 0)];
  const u = 1 - Math.pow(1 - clamp((t - at) / .28, 0, 1), 3);
  return [px + (x - px) * u, py + (y - py) * u];
}
function lidAt(t) {
  let v = 0;
  for (const b of BLINKS) {
    const a = t - b;
    if (a >= 0 && a < .34) v = Math.max(v, a < .09 ? a / .09 : a < .14 ? 1 : 1 - (a - .14) / .2);
  }
  return v;
}
function portrait(x, t, beat) {
  const zoom = W / 800 * (1 + .05 * ramp(t, 5, 28));
  const tilt = .022 * Math.sin(t * .9) + .012 * Math.sin(t * 2.1);
  x.save();
  x.translate(W * .5 + 12 * Math.sin(t * .55), H * .5 + 6 * Math.sin(t * 1.5) - 3 * beat);
  x.translate(0, 340 * zoom); x.rotate(tilt); x.translate(0, -340 * zoom);
  x.scale(zoom, zoom); x.translate(-540, -940);
  x.drawImage(photo, -200, -200, 1580, 2497);
  const lid = lidAt(t);
  let k;
  if (lid > .1) k = 45 + clamp(Math.round(lid * 5) - 1, 0, 4);
  else {
    const [gx, gy] = gazeAt(t);
    k = Math.round((gy + 1) * 2) * 9 + Math.round((gx + 1) * 4);
  }
  x.drawImage(eyes, (k % 9) * 234, (k / 9 | 0) * 198, 234, 198, 360, 720, 390, 330);
  x.save();                                   // soft oval: only her face and neck stay
  x.translate(540, 1000); x.scale(1, 1.38);
  const oval = x.createRadialGradient(0, 0, 250, 0, 0, 435);
  oval.addColorStop(0, "rgba(0,0,0,0)"); oval.addColorStop(1, "#000");
  x.fillStyle = oval; x.fillRect(-1800, -1800, 3600, 3600);
  x.restore();
  const fade = x.createLinearGradient(0, 1380, 0, 1600);
  fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "#000");
  x.fillStyle = fade; x.fillRect(-900, 1380, 2900, 1600);
  x.restore();
}
function bubble(t) {
  const age = t - SHUT_UP;
  if (age < 0 || age > 2.5) return;
  const u = Math.min(age / .3, 1), pop = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
  ctx.save();
  ctx.globalAlpha = 1 - ramp(age, 2, 2.5);
  ctx.translate(W * .7, H * .215 - age * 8); ctx.rotate(.07); ctx.scale(pop, pop);
  ctx.shadowColor = "#ff6fae"; ctx.shadowBlur = 24; ctx.fillStyle = "#ffe3ee";
  ctx.beginPath(); ctx.moveTo(-125, -48);
  ctx.arcTo(140, -48, 140, 48, 46); ctx.arcTo(140, 48, -140, 48, 46);
  ctx.lineTo(-50, 48); ctx.lineTo(-95, 88); ctx.lineTo(-88, 48);
  ctx.arcTo(-140, 48, -140, -48, 46); ctx.arcTo(-140, -48, 140, -48, 46); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = "#b02a63"; ctx.font = "bold 44px monospace";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("shut up \u2661", 0, 2);
  ctx.restore();
}

// ---------------------------------------------- her name and little magic
function sparkle(x, y, r, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = "#fff6e8"; ctx.shadowColor = "#ff9cc8"; ctx.shadowBlur = 14;
  ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -r);
  for (const [px, py] of [[r, 0], [0, r], [-r, 0], [0, -r]]) ctx.quadraticCurveTo(0, 0, px, py);
  ctx.fill(); ctx.restore();
}
function herName(t, from, y) {                 // "Mystic" writes itself in starlight
  const u = ramp(t, from, from + 2.6);
  if (!u || !nameArt.width) return;
  const w = W * .56, h = w * nameArt.height / nameArt.width, left = (W - w) / 2;
  ctx.save(); ctx.beginPath(); ctx.rect(left - 30, y - h, (w + 30) * u + (u === 1 ? 30 : 0), h * 2); ctx.clip();
  ctx.shadowColor = "#ff5fa8"; ctx.shadowBlur = 26;
  ctx.drawImage(nameArt, left, y - h / 2, w, h);
  ctx.restore();
  if (u < 1) sparkle(left + w * u, y + Math.sin(u * 30) * h * .22, 24, 1);
  const R = rnd(21);
  for (let i = 0; i < 9; i++) {
    const px = left - 25 + R() * (w + 50), py = y - h * .7 + R() * h * 1.4, v = Math.sin(t * 2.4 + i * 1.7);
    if (px < left + w * u && v > 0) sparkle(px, py, 5 + 11 * v, v);
  }
}
function fireflies(t, amount) {
  const R = rnd(9);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 24; i++) {
    const px = R() * W + 40 * Math.sin(t * (.3 + R() * .5) + i), py = (R() * H - t * (8 + R() * 18) % H + H) % H;
    const v = .5 + .5 * Math.sin(t * (1.2 + R()) + i * 2);
    const g = ctx.createRadialGradient(px, py, 0, px, py, 16);
    g.addColorStop(0, "rgba(255,236,170," + .85 * v * amount + ")"); g.addColorStop(1, "rgba(255,190,120,0)");
    ctx.fillStyle = g; ctx.fillRect(px - 16, py - 16, 32, 32);
  }
  ctx.restore();
}
function shootingStar(t, at) {
  const u = (t - at) / 1.1;
  if (u < 0 || u > 1) return;
  const px = W * (.02 + .9 * u), py = H * (.03 + .13 * u);
  const g = ctx.createLinearGradient(px - 150, py - 39, px, py);
  g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255," + Math.sin(u * Math.PI) + ")");
  ctx.save(); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 150, py - 39); ctx.lineTo(px, py); ctx.stroke(); ctx.restore();
  sparkle(px, py, 13, Math.sin(u * Math.PI));
}
const LINES = [[13, 18, "hey you \u2661"], [19, 25.5, "this one is only for you"],
  [31, 36, "keep smiling, okay?"], [37, 41, "wait, one more thing..."]];
function captions(t) {
  for (const [a, b, text] of LINES) {
    if (t < a || t > b) continue;
    ctx.save(); ctx.globalAlpha = 1 - ramp(t, b - .7, b);
    ctx.font = "italic 38px Georgia, serif"; ctx.textAlign = "left"; ctx.fillStyle = "#fff";
    ctx.shadowColor = "#ff5fa8"; ctx.shadowBlur = 18;
    ctx.fillText(text.slice(0, (t - a) * 14), (W - ctx.measureText(text).width) / 2, H - 70);
    ctx.restore();
  }
}

// ---------------------------------------------- the bouquet
function petalShape(x, len, wid, pointed) {
  x.beginPath(); x.moveTo(0, 0);
  if (pointed) {
    x.bezierCurveTo(len * .25, -wid, len * .65, -wid * .8, len, 0);
    x.bezierCurveTo(len * .65, wid * .8, len * .25, wid, 0, 0);
  } else {
    x.bezierCurveTo(len * .15, -wid * .9, len * .95, -wid * 1.25, len, -wid * .2);
    x.quadraticCurveTo(len * .93, 0, len, wid * .2);
    x.bezierCurveTo(len * .95, wid * 1.25, len * .15, wid * .9, 0, 0);
  }
  x.closePath();
}
function rose(dark, mid, light) {
  const c = canvas(400, 400), x = c.getContext("2d");
  x.translate(200, 200);
  const petal = (angle, len, wid) => {
    x.save(); x.rotate(angle);
    x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 14;
    const g = x.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, dark); g.addColorStop(.6, mid); g.addColorStop(1, light);
    petalShape(x, len, wid); x.fillStyle = g; x.fill();
    x.shadowBlur = 0; x.strokeStyle = light; x.lineWidth = 4; x.stroke();
    x.restore();
  };
  for (let i = 0; i < 7; i++) petal(i * .898 + .3, 190, 90);
  for (let i = 0; i < 6; i++) petal(i * 1.047 + .75, 168, 84);
  for (let i = 0; i < 5; i++) petal(i * 1.256 + .9, 145, 82);
  for (let i = 0; i < 5; i++) petal(i * 1.256 + .2, 108, 62);
  x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 9;
  x.fillStyle = mid; x.beginPath(); x.arc(0, 0, 66, 0, 6.29); x.fill();
  for (let i = 0; i < 12; i++) {                          // curled heart of the rose
    const r = 66 - i * 4.8, a = i * 2.4;
    x.beginPath(); x.arc(Math.cos(a) * 4, Math.sin(a) * 4, r, a, a + 3.9);
    x.strokeStyle = i % 2 ? light : dark; x.lineWidth = i % 2 ? 6 : 10; x.stroke();
  }
  x.shadowBlur = 0; x.lineCap = "round";                   // dew and light on the petals
  const R = rnd(31);
  for (let i = 0; i < 22; i++) {
    const a = R() * 6.29, d = 70 + R() * 110;
    x.fillStyle = "rgba(255,255,255," + (.5 + R() * .5) + ")";
    x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, 2 + R() * 4, 0, 6.29); x.fill();
  }
  return c;
}
function lily(deep, mid, edge) {
  const c = canvas(400, 400), x = c.getContext("2d"), R = rnd(77);
  x.translate(200, 200);
  for (const back of [1, 0]) for (let i = 0; i < 3; i++) {
    x.save(); x.rotate(-1.5708 + i * 2.0944 + back * 1.0472);
    x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 12;
    const len = back ? 180 : 195, g = x.createRadialGradient(0, 0, 5, 0, 0, len);
    g.addColorStop(0, "#d8e6a0"); g.addColorStop(.22, deep); g.addColorStop(.62, mid); g.addColorStop(1, edge);
    petalShape(x, len, back ? 56 : 70, true); x.fillStyle = g; x.fill();
    x.shadowBlur = 0; x.strokeStyle = edge; x.lineWidth = 5; x.stroke();
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 5;
    x.beginPath(); x.moveTo(12, 0); x.quadraticCurveTo(len * .5, 6, len * .86, 0); x.stroke();
    x.fillStyle = "#8e1d55";
    for (let k = 0; k < 16; k++) { x.beginPath(); x.arc(30 + R() * 75, (R() - .5) * 46, 2 + R() * 3, 0, 6.29); x.fill(); }
    x.restore();
  }
  x.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const a = -1.5708 + (i - 2.5) * .46, ex = Math.cos(a) * 112, ey = Math.sin(a) * 112;
    x.strokeStyle = "#e9f7bd"; x.lineWidth = 6;
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(ex * .3, ey * .8, ex, ey); x.stroke();
    x.fillStyle = "#ff9a2e"; x.beginPath(); x.ellipse(ex, ey, 17, 8, a + 1.57, 0, 6.29); x.fill();
  }
  return c;
}
let flowers = null;
function makeFlowers() {
  flowers = {
    peach: rose("#8d2f1e", "#e98a5c", "#ffdcb0"), pink: rose("#7a1545", "#dd6292", "#ffc9dc"),
    cream: rose("#a9624a", "#efc39a", "#fff3df"), red: rose("#4f0016", "#c31e45", "#ff8a98"),
    white: lily("#f0c9e4", "#fbeaf6", "#ffffff"), star: lily("#c81f72", "#f57bb4", "#ffe3f0")
  };
}
function leaf(x, ax, ay, angle, len) {
  x.save(); x.translate(ax, ay); x.rotate(angle);
  const g = x.createLinearGradient(0, -30, 0, 30);
  g.addColorStop(0, "#7fa65a"); g.addColorStop(.5, "#3f6b38"); g.addColorStop(1, "#1f3d22");
  petalShape(x, len, len * .27, true); x.fillStyle = g; x.fill();
  x.strokeStyle = "#a9c77f"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * .85, 0); x.stroke();
  x.restore();
}
function sheet(x, pts, c1, c2) {
  const g = x.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.beginPath(); pts.forEach((p, i) => x[i ? "lineTo" : "moveTo"](p[0], p[1])); x.closePath();
  x.fillStyle = g; x.fill(); x.strokeStyle = "rgba(255,240,245,.8)"; x.lineWidth = 6; x.stroke();
}
// name, x, y, size, turn, seconds after the start
const HEADS = [["white",540,400,400,0,1.5],["pink",285,520,370,-.3,2],["peach",800,525,370,.35,2.3],
  ["star",170,760,370,-.8,2.9],["star",915,775,370,.75,3.2],["cream",530,650,420,.1,1.1],
  ["peach",340,860,410,-.15,.6],["pink",735,880,420,.2,.8],["white",545,1020,340,.5,2.6],
  ["red",200,330,190,-.4,3.4],["red",880,310,180,.5,3.7],["red",700,240,160,.2,4]];
function bouquet(x, age, t, beat) {
  const s = Math.min(W / 1010, H / 1750);
  age *= 1.9;
  x.save(); x.translate(W / 2, H / 2); x.scale(s, s); x.translate(-540, -960);
  const up = ramp(age, 0, 1.8), sway = .018 * Math.sin(t * 1.2);
  x.translate(540, 1420 + (1 - up) * 700); x.rotate(sway); x.translate(-540, -1420);
  x.globalAlpha = ramp(age, 0, .8);
  // back paper
  sheet(x, [[540,1440],[40,700],[250,640],[380,520],[540,620]], "#4e2b3c", "#b9818f");
  sheet(x, [[540,1440],[1045,690],[850,650],[720,500],[540,620]], "#4e2b3c", "#c39a8c");
  x.lineCap = "round";
  for (const [, hx, hy] of HEADS) {
    x.strokeStyle = "#4f7a3c"; x.lineWidth = 17;
    x.beginPath(); x.moveTo(540, 1400); x.quadraticCurveTo((hx + 540) / 2, 1150, hx, hy); x.stroke();
  }
  for (const [ax, ay, a, l] of [[330,720,-2.6,230],[750,720,-.5,230],[300,960,2.9,210],[790,980,.2,210],
       [450,520,-2,200],[640,500,-1.1,200],[540,1120,-1.6,180],[240,520,-2.3,170],[850,520,-.8,170]])
    leaf(x, ax, ay, a + .05 * Math.sin(t * 1.6 + ax), l);
  for (let i = 0; i < 90; i++) {                           // baby's breath
    const R = rnd(100 + i), bx = 130 + R() * 820, by = 280 + R() * 800;
    x.fillStyle = i % 3 ? "#fff4f8" : "#ffd9a8";
    x.beginPath(); x.arc(bx + 5 * Math.sin(t * 2 + i), by, (5 + R() * 6) * ramp(age, 1 + R() * 2, 3 + R() * 2), 0, 6.29); x.fill();
  }
  for (const [name, hx, hy, size, turn, delay] of HEADS) {
    const u = clamp((age - delay) / 2.4, 0, 1);
    if (!u) continue;
    const grow = (.2 + .8 * (1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2)) * (1 + .018 * Math.sin(t * 2 + hx) + .025 * beat);
    x.save(); x.translate(hx + 6 * Math.sin(t * 1.3 + hy), hy + 5 * Math.cos(t * 1.1 + hx));
    x.rotate(turn - (1 - u) * 1.6 + .04 * Math.sin(t + hx)); x.scale(grow, grow);
    x.drawImage(flowers[name], -size / 2, -size / 2, size, size);
    x.restore();
  }
  // front paper and ribbon
  sheet(x, [[560,1430],[70,860],[300,1000],[520,1190]], "#9c6379", "#e9bcca");
  sheet(x, [[520,1430],[1015,850],[790,1000],[560,1190]], "#9c6379", "#efd0c0");
  sheet(x, [[540,1300],[400,1560],[540,1520],[690,1575]], "#8a566c", "#d6a8b6");
  const gold = x.createLinearGradient(150, 1300, 930, 1600);
  gold.addColorStop(0, "#ffe9bd"); gold.addColorStop(.35, "#e8a96a"); gold.addColorStop(.65, "#ffdcc0"); gold.addColorStop(1, "#d98a86");
  x.strokeStyle = gold; x.lineJoin = "round";
  const wave = 26 * Math.sin(t * 2.2);
  x.lineWidth = 46;
  x.beginPath(); x.moveTo(530, 1350); x.bezierCurveTo(330, 1400 + wave, 90, 1500, 230 + wave, 1730); x.stroke();
  x.beginPath(); x.moveTo(550, 1350); x.bezierCurveTo(760, 1500 - wave, 1010, 1330, 980, 1500 + wave);
  x.bezierCurveTo(960, 1620, 800, 1640, 700 + wave, 1730); x.stroke();
  const bow = 1 + .03 * Math.sin(t * 2.6);
  for (const side of [-1, 1]) {
    x.lineWidth = 52; x.beginPath(); x.moveTo(540, 1345);
    x.bezierCurveTo(540 + side * 120 * bow, 1200, 540 + side * 290 * bow, 1260, 540 + side * 225 * bow, 1365);
    x.bezierCurveTo(540 + side * 160, 1440, 540 + side * 60, 1390, 540, 1345); x.stroke();
  }
  x.fillStyle = "#ffe3b8"; x.beginPath(); x.ellipse(540, 1347, 46, 40, 0, 0, 6.29); x.fill();
  x.restore();
}
function night(x, t, amount) {                             // stars and falling petals
  const R = rnd(5);
  x.globalAlpha = amount;
  for (let i = 0; i < 60; i++) {
    const px = R() * W, py = R() * H, ph = R() * 6.3, big = i < 16;
    const v = Math.max(0, Math.sin(t * (1 + R() * 2) + ph));
    const r = (big ? 24 : 7) * (.35 + .65 * v);
    x.fillStyle = "rgba(255,240,215," + (.35 + .65 * v) + ")";
    x.fillRect(px - r, py - 1.8, r * 2, 3.6); x.fillRect(px - 1.8, py - r, 3.6, r * 2);
  }
  for (let i = 0; i < 26; i++) {
    const px = R() * W + 50 * Math.sin(t + i), py = (R() * H + t * (45 + R() * 60)) % (H + 60) - 30;
    x.save(); x.translate(px, py); x.rotate(t * (.6 + R()) + i); x.scale(1, .35 + .65 * Math.abs(Math.cos(t * 2 + i)));
    petalShape(x, 24 + R() * 22, 16); x.fillStyle = ["#f29ab0", "#ffd2c0", "#e9788c", "#fff0e6"][i % 4]; x.fill();
    x.restore();
  }
  x.globalAlpha = 1;
}

// ---------------------------------------------- petal storm and tap hearts
function storm(t) {
  const u = (t - FLOWERS + .9) / 2.2;
  if (u < 0 || u > 1) return;
  const R = rnd(11);
  ctx.save(); ctx.textAlign = "center"; ctx.shadowColor = "#ff6fae"; ctx.shadowBlur = 10;
  for (let i = 0; i < 260; i++) {
    const a = R() * 6.29 + u * 3.5, d = (1 - u) * 80 + u * (120 + R() * 620);
    ctx.globalAlpha = Math.sin(u * Math.PI);
    ctx.fillStyle = ["#ff8fc0", "#ffd2c0", "#ffffff", "#e9557c"][i % 4];
    ctx.font = 16 + R() * 34 + "px monospace";
    ctx.fillText("@*&%o"[i % 5], W / 2 + Math.cos(a) * d, H * .45 + Math.sin(a) * d * 1.3);
  }
  ctx.restore();
}
let hearts = [], now_t = 0;
function tapHearts(t) {
  hearts = hearts.filter(h => t - h.at < 1.6);
  ctx.save(); ctx.textAlign = "center"; ctx.shadowColor = "#ff4f93"; ctx.shadowBlur = 12;
  for (const h of hearts) {
    const age = t - h.at;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.6);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? "#ff8fc0" : "#fff";
      ctx.font = 24 + (i % 3) * 14 + "px monospace";
      ctx.fillText("\u2665", h.x + Math.cos(i * .7) * age * (60 + i * 12), h.y + Math.sin(i * .7) * age * 70 - age * 150);
    }
  }
  ctx.restore();
}
addEventListener("pointerdown", e => {
  if (go.style.display !== "none") return;
  const b = cv.getBoundingClientRect();
  hearts.push({ x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height, at: now_t });
});

// ---------------------------------------------- the code screen
const SOURCE = [gazeAt, lidAt, portrait, bubble, herName, fireflies, bouquet, night, storm, ascii].map(String).join("\n")
  .split("\n").filter(l => l.trim() && l.length < 90).slice(0, 110);
function codeScreen(t) {
  ctx.fillStyle = "#1e1e1e"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#3a3a3c"; ctx.fillRect(0, 0, W, 70);
  ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(36 + i * 30, 35, 9, 0, 6.29); ctx.fill(); });
  ctx.fillStyle = "#ccc"; ctx.font = "22px monospace"; ctx.fillText("surprise.js - Visual Studio Code", 140, 43);
  ctx.fillStyle = "#007acc"; ctx.fillRect(0, 70, 220, 4);
  ctx.fillStyle = "#fff"; ctx.fillText("surprise.js  \u00d7", 24, 108);
  const term = t > 3.5 ? H - 280 : H - 40, rows = (term - 160) / 30 | 0;
  const typed = Math.min(t / 3.5, 1) * SOURCE.length, last = typed | 0;
  ctx.font = "21px monospace";
  for (let n = 0, k = Math.max(0, last - rows + 1); k <= last && k < SOURCE.length; k++, n++) {
    let line = SOURCE[k];
    if (k === last) line = line.slice(0, (typed - last) * line.length);
    const y = 150 + n * 30;
    ctx.fillStyle = "#858585"; ctx.fillText(String(k + 1).padStart(3), 8, y);
    let px = 60;
    for (const tok of line.split(/(\s+|"[^"]*"?|\b(?:const|let|function|return|for|if|else|new)\b|\b\d+\.?\d*\b|[A-Za-z_]+(?=\())/)) {
      if (!tok) continue;
      ctx.fillStyle = /^\/\//.test(line.trim()) ? "#6a9955" : /^"/.test(tok) ? "#ce9178" : /^(const|let|function|return|for|if|else|new)$/.test(tok) ? "#c586c0"
        : /^\d/.test(tok) ? "#b5cea8" : line.includes(tok + "(") && /^[A-Za-z_]+$/.test(tok) ? "#dcdcaa" : "#9cdcfe";
      ctx.fillText(tok, px, y); px += ctx.measureText(tok).width;
    }
  }
  if (t > 3.5) {
    ctx.fillStyle = "#181818"; ctx.fillRect(0, term, W, H - term);
    ctx.fillStyle = "#eee"; ctx.fillText("TERMINAL", 24, term + 40);
    ctx.fillText("$ " + "node surprise.js".slice(0, (t - 3.6) * 40), 24, term + 90);
    if (t > 4.1) {
      ctx.fillStyle = "#dcdcaa"; ctx.fillText("Loading something for Mystic...", 24, term + 135);
      ctx.fillStyle = "#ff78b4"; ctx.fillRect(24, term + 165, (W - 48) * clamp((t - 4.1) / .8, 0, 1), 18);
    }
  }
}

// ---------------------------------------------- the show
function show(t) {
  const beat = Math.max(0, Math.sin(t * 6.6)) ** 6;
  if (t < CODE_END) { codeScreen(t); return; }
  if (t < FLOWERS) {
    ascii(x => portrait(x, t, beat), 4, 7, false, (t - CODE_END) / 7 * 1.0, t);
    fireflies(t, ramp(t, 8, 11));
    shootingStar(t, 22); shootingStar(t, 34.5);
    herName(t, 9, H * .11); captions(t);
    bubble(t);
    if (t > FLOWERS - .8) { ctx.fillStyle = "rgba(0,0,0," + ramp(t, FLOWERS - .8, FLOWERS) + ")"; ctx.fillRect(0, 0, W, H); }
    storm(t); tapHearts(t);
    return;
  }
  const age = t - FLOWERS;
  if (!flowers) makeFlowers();
  ascii(x => { night(x, t, ramp(age, 0, 1)); bouquet(x, age, t, beat); }, 6, 9, true, age / 1.6, t);
  ctx.save();                                              // warm glow
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .3; ctx.filter = "blur(14px)"; ctx.drawImage(cv, 0, 0); ctx.restore();
  fireflies(t, ramp(age, 1, 3));
  herName(t, FLOWERS + 3, H * .09);
  if (age > 3.5) {
    ctx.save(); ctx.globalAlpha = ramp(age, 3.5, 5); ctx.fillStyle = "#fff"; ctx.shadowColor = "#ff5fa8"; ctx.shadowBlur = 22;
    ctx.font = "italic 46px Georgia, serif"; ctx.textAlign = "center"; ctx.fillText(MESSAGE, W / 2, H - 46); ctx.restore();
  }
}

let start = 0, musicOn = false, raf = 0;
function loop(now) {
  const t = (now - start) / 1000;
  if (t >= CODE_END && !musicOn) {               // the song begins only after the code
    musicOn = true; song.currentTime = 0; song.muted = false;
    song.play().catch(() => {});
  }
  now_t = t;
  show(t);
  if (t >= FLOWERS) { storm(t); tapHearts(t); }
  if (t > END + 1) { go.style.display = "flex"; go.style.background = "transparent"; go.style.justifyContent = "flex-start";
    go.querySelector("pre").hidden = true; document.getElementById("lab").textContent = "\u21bb tap to replay"; }
  raf = requestAnimationFrame(loop);
}
go.onclick = () => {
  cancelAnimationFrame(raf); go.style.display = "none"; resize();
  song.muted = true; song.play().then(() => { if (!musicOn) song.pause(); }).catch(() => {});  // unlock sound
  musicOn = false;
  const el = document.documentElement;
  if (el.requestFullscreen && matchMedia("(pointer: coarse)").matches) el.requestFullscreen().catch(() => {});
  start = performance.now(); raf = requestAnimationFrame(loop);
};
addEventListener("resize", resize);
resize();
window.preview = t => { go.style.display = "none"; show(t); };
