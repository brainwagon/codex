'use strict';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const valley = document.querySelector('#valley');
const sound = document.querySelector('#sound');
const music = document.querySelector('#music');
const chime = document.querySelector('#chime');
const motion = document.querySelector('#motion');
const wish = document.querySelector('#wish');
const greeting = document.querySelector('h1');
const blessing = document.querySelector('#blessing');
const message = blessing.querySelector('p');
const wishLabel = wish.querySelector('span');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
greeting.style.setProperty('--ink', 'url("' + greeting.querySelector('img').src + '")');

// Points are measured in each painting's own coordinate system.
const paintings = {
  1672: {
    star: [229, 254], fox: [1122, 677], chimney: [1615, 307],
    lamps: [[1372,612,42], [1537,478,76], [1491,610,55], [1592,603,106],
      [468,665,32], [582,657,38], [677,656,26], [727,616,23], [778,641,37],
      [822,663,20], [910,661,32], [1037,642,40]],
    tree: [[221,312],[255,338],[190,366],[158,397],[286,411],[218,424],
      [116,486],[161,456],[285,480],[342,564],[263,543],[205,517],
      [102,550],[67,606],[111,650],[166,651],[232,614],[303,633],
      [382,654],[326,726],[208,729],[109,724],[52,685]],
    ice: [696, 771, [463,520,581,653,684,780,818,856,913,1040]],
    sky: .51, edge: .13
  },
  1254: {
    star: [192,556], fox: [839,940], chimney: [1210,601],
    lamps: [[1025,857,39],[1153,749,74],[1113,862,48],[1195,846,90],
      [458,900,20],[533,902,34],[607,888,31],[707,900,28],[796,888,27]],
    tree: [[196,609],[220,650],[143,669],[165,705],[247,681],[246,762],
      [106,744],[90,795],[152,815],[214,806],[308,903],[234,882],[179,874],
      [117,900],[55,882],[98,963],[154,974],[217,981],[300,955]],
    ice: [929, 1025, [390,445,477,531,611,653,706,755,802]],
    sky: .56, edge: .34
  },
  863: {
    star: [160,931], fox: [532,1326], chimney: [832,982],
    lamps: [[650,1238,42],[778,1123,67],[740,1247,42],[818,1227,89],
      [349,1206,29],[418,1213,24],[483,1201,33],[556,1212,25]],
    tree: [[167,995],[133,1030],[200,1041],[124,1062],[174,1079],[219,1103],
      [89,1109],[50,1180],[138,1186],[207,1177],[258,1155],[249,1240],
      [157,1266],[86,1301],[38,1302],[93,1406],[151,1394],[227,1375],[279,1390]],
    ice: [1241,1345,[342,397,423,482,550]],
    sky: .52, edge: .43
  }
};

const tau = Math.PI * 2;
const random = (low, high) => low + Math.random() * (high - low);
const clamp = n => Math.min(1, Math.max(0, n));
const wave = n => .5 + .5 * Math.sin(n);
const wrap = (x, length) => (x % length + length) % length;
let width, height, scale, scene, sx, sy, offset;
let flakes = [], stars = [], reflections = [];
let time = 0;
let wind = 0;

// Cache soft particles so that no per-frame blur filters are needed.
function glowSprite(color, falloff) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 128;
  const brush = sprite.getContext('2d');
  const gradient = brush.createRadialGradient(64,64,0,64,64,64);
  for (const [offset, alpha] of falloff) {
    gradient.addColorStop(offset, 'rgba(' + color + ',' + alpha + ')');
  }
  brush.fillStyle = gradient;
  brush.fillRect(0,0,128,128);
  return sprite;
}
const haze = [[0,1],[.17,.58],[.44,.22],[.75,.05],[1,0]];
const amber = glowSprite('255,159,57', haze);
const gold = glowSprite('255,217,130', haze);
const smoke = glowSprite('191,216,249', [[0,1],[.5,.5],[1,0]]);
const snow = glowSprite('255,255,255', [[0,1],[.38,1],[.58,.84],[.77,.32],[1,0]]);

function light(sprite, x, y, r, opacity, ry = r) {
  ctx.globalAlpha = clamp(opacity);
  ctx.drawImage(sprite, x-r, y-ry, 2*r, 2*ry);
}

function glint(x, y, r, opacity) {
  light(gold, x, y, r * 1.8, opacity * .45);
  ctx.globalAlpha = clamp(opacity);
  ctx.fillStyle = '#ffefbc';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r*.06, y - r*.07, x + r*.7, y);
  ctx.quadraticCurveTo(x + r*.06, y + r*.07, x, y + r);
  ctx.quadraticCurveTo(x - r*.06, y + r*.07, x - r*.7, y);
  ctx.quadraticCurveTo(x - r*.06, y - r*.07, x, y - r);
  ctx.fill();
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  scale = Math.max(.68, Math.min(width, height) / 850);
  scene = paintings[valley.naturalWidth];
  if (!scene) return;
  sx = width / valley.naturalWidth;
  // Keep the foreground anchored to the bottom. Fit surplus height with
  // midnight sky and allow up to 13% of a painting's empty top to crop.
  const ideal = sx * valley.naturalHeight;
  const fitted = Math.min(ideal * 1.08, Math.max(height, ideal * .94));
  const paintedHeight = Math.min(height * 1.15, fitted);
  offset = height - paintedHeight;
  sy = paintedHeight / valley.naturalHeight;
  valley.style.height = paintedHeight + 'px';
  valley.style.maskImage = offset > 0 ? 'linear-gradient(transparent, black 14%)' : '';
  const count = Math.min(550, Math.round(width * height / (3100 * scale)));
  flakes = Array.from({length: count}, () => {
    const depth = Math.random() ** 2;
    return {
      x: random(-30, width+30), y: random(-12, height+12),
      speed: random(18, 37) + depth * 46,
      size: (.8 + depth * 3.4) * scale,
      drift: random(.4, 1.3), phase: random(0, tau),
      alpha: random(.38,.85)
    };
  });
  stars = Array.from({length: Math.round(count*.47)}, (_, i) => ({
    x: Math.random() * width, y: Math.random() * (offset + paintedHeight * scene.sky),
    size: (i % 7 ? random(.8, 2.1) : random(4, 11)) * scale,
    phase: random(0, tau), speed: random(.65, 2.3)
  })).filter(({x,y}) => {
    // Keep the sharp glints above the rising treeline on either side.
    const slope = clamp((Math.abs(x/width-.5) - .24)*4);
    return y < offset + paintedHeight*(scene.sky - (scene.sky-scene.edge)*slope);
  });
  const [start, end, columns] = scene.ice;
  reflections = columns.flatMap(x => Array.from({length: 9}, () => ({
    x: (x + random(-12,12))*sx, y: random(start,end)*sy,
    size: random(5,24)*sx, phase: random(0, tau)
  })));
  paint(0);
}

function drawSky() {
  for (const star of stars) {
    const strength = wave(time * star.speed + star.phase);
    if (star.size < 3*scale) {
      light(snow, star.x, star.y, star.size, .12 + .85*strength);
    } else {
      glint(star.x, star.y, star.size*(.6 + .6*strength), .32 + .68*strength);
    }
  }
  // Distant meteors briefly cross the sky at irregular intervals.
  if (wishStarted !== null) return;
  for (const [start, x, y, dx] of [[7,.34,.015,-.24], [30,.91,.142,-.2], [32,.86,.14,-.13], [62,.12,.015,.19]]) {
    const t = (time % 83 - start) / 1.25;
    if (t <= 0 || t >= 1) continue;
    const envelope = Math.sin(t * Math.PI);
    const distance = (x+dx*t)*width;
    const drop = (y+.17*t)*height;
    const trail = ctx.createLinearGradient(distance, drop, distance-dx*width*.52, drop-height*.0884);
    trail.addColorStop(0, '#fffde6');
    trail.addColorStop(1, 'rgba(193,219,255,0)');
    ctx.globalAlpha = envelope * .76;
    ctx.strokeStyle = trail;
    ctx.lineWidth = 1.25*scale;
    ctx.beginPath();
    ctx.moveTo(distance, drop);
    ctx.lineTo(distance-dx*width*.52, drop-height*.0884);
    ctx.stroke();
    glint(distance, drop, 7*envelope*scale, envelope);
  }
}

function drawVapour() {
  // Slow billows drift away from the chimney as they cool.
  const [x,y] = scene.chimney;
  for (let i = 0; i < 24; i++) {
    const age = (time/8 + i/24) % 1;
    light(smoke, sx*(x - 110*age*age + Math.sin(time - 9*age)*13*age),
      sy*(y - 145*age), (14+48*age)*sx, .09 * Math.sin(Math.PI*age));
  }
  // The fox exhales just beyond its whiskers. A small gust draws the
  // mist away from the muzzle and it disperses before the next breath.
  const [noseX, noseY] = scene.fox;
  const breath = (time + .32*Math.sin(time*.93)) % 4.3;
  for (let i = 0; i < 9; i++) {
    const age = (breath - i*.072)/1.65;
    if (age < 0 || age > 1) continue;
    light(smoke, sx*(noseX-9-39*age), sy*(noseY+14-44*age*age),
      sx*(7+21*age), .085*Math.sin(Math.PI*age));
  }
}

function drawLights(brightness) {
  ctx.globalCompositeOperation = 'lighter';
  for (const [x,y,r] of scene.lamps) {
    const flame = wave(time*1.8 + x) + .25*wave(time*7 + y);
    light(amber, x*sx, y*sy, r*sx, .13 + flame*.15 + brightness*.65);
  }
  for (const ripple of reflections) {
    const shine = wave(time*2.6 + ripple.phase);
    light(gold, ripple.x + shine*3, ripple.y, ripple.size*shine, .55*shine + brightness*.3, 2*sy);
  }
  for (const [x,y] of scene.tree) {
    const pulse = wave(time*2 + x*.38 + y)**4;
    light(amber, x*sx, y*sy, (11 + 20*pulse + 30*brightness)*sx, .22 + .6*pulse + brightness);
    glint(x*sx, y*sy, (5 + 8*pulse + 12*brightness)*sx, pulse + brightness);
  }
  const [x,y] = scene.star;
  const glow = wave(time*1.85);
  light(amber, x*sx, y*sy, (64 + glow*38 + brightness*120)*sx, .27 + glow*.22 + brightness);
  glint(x*sx, y*sy, (10 + glow*13 + brightness*90)*sx, .18 + glow*.18 + brightness);
  ctx.globalCompositeOperation = 'source-over';
}

function snowFall(dt) {
  const breeze = 5 + 10*Math.sin(time*.43) + 14*wind;
  for (const flake of flakes) {
    const sway = Math.sin(flake.phase + time*flake.drift);
    flake.x = wrap(flake.x + 30 + dt*(breeze + 14*sway)*scale*flake.drift, width+60)-30;
    flake.y = wrap(flake.y + 12 + dt*flake.speed*scale, height+24)-12;
    light(snow, flake.x, flake.y, flake.size, flake.alpha*(.83 + .17*sway));
  }
}


const messages = [
  'May there always be a light\nin the window for you.',
  'May someone you miss\nbe a little closer tonight.',
  'May the kindness you give\nfind its way back to you.',
  'May you wake to a world\nmade quiet by snow.'
];
let nextMessage = 0;
let wishStarted = null;
let returnStarted = null;
let fromTitle = 1;
let fromMessage = 0;
const flight = 3.3;
const reveal = flight - .1;
const fadeDuration = 1.2;
const dust = Array.from({length: 400}, (_, i) => ({
  delay: i / 400, angle: Math.random()*tau, speed: random(.3, 1),
  size: random(1.1, 4.5), life: random(.35, 1.55)
}));

// A cubic path from just in front of the fox to the painted star.
// The two control points lift the trail into the space left by the lettering.
function flightPoint(t) {
  const u = 1 - t;
  const x = u**3*(scene.fox[0]*sx - scale*24) +
    3*u*u*t*width*.95 + 3*u*t*t*width*.48 + t**3*scene.star[0]*sx;
  const y = u**3*(offset + scene.fox[1]*sy - scale*24) +
    3*u*u*t*height*.35 - 3*u*t*t*height*.18 + t**3*(offset + scene.star[1]*sy);
  return [x, y];
}

function drawWish(elapsed) {
  const hit = elapsed - flight;
  ctx.globalCompositeOperation = 'lighter';
  const [x,y] = flightPoint(Math.min(elapsed/flight,1));
  // Draw the fading ribbon as a string of overlapping pinpoints.
  for (let i = 0; i < 140; i++) {
    const along = (elapsed - i*.004)/flight;
    if (along < 0 || along > 1) continue;
    const [a,b] = flightPoint(along);
    const weight = 1-i/140;
    light(amber,a,b,scale*19,.045*weight);
    light(gold,a,b,scale*(1+weight*4),weight);
  }
  for (const mote of dust) {
    const age = elapsed - mote.delay*flight;
    if (age < 0 || age > mote.life) continue;
    const [a,b] = flightPoint(mote.delay);
    const radius = age*mote.speed*scale*55;
    const strength = 1 - age/mote.life;
    light(gold, a + Math.cos(mote.angle)*radius,
      b + Math.sin(mote.angle)*radius + age*age*25*scale,
      scale*mote.size, strength);
  }
  if (hit > 0) {
    for (let i = 0; i < 150; i++) {
      const mote = dust[i];
      const strength = clamp(1 - hit/(mote.life*1.8));
      if (!strength) continue;
      const radius = (1-Math.exp(-2*hit))*mote.speed*scale*205;
      const a = x + Math.cos(mote.angle)*radius;
      const b = y + Math.sin(mote.angle)*radius + hit*hit*37*scale;
      if (i%6) light(gold,a,b,scale*mote.size*1.6,strength);
      else glint(a,b,scale*mote.size*3,strength);
    }
  }
  const strength = clamp(elapsed*3)*clamp(1-hit*1.5);
  light(amber,x,y,scale*78,strength*.95);
  glint(x,y,scale*35,strength);
  ctx.globalCompositeOperation = 'source-over';
}

function renderMessage(elapsed) {
  if (returnStarted !== null) {
    const fraction = clamp((time - returnStarted)*1.6);
    const fadeIn = fromMessage ? clamp(fraction*1.6-.6) : fraction;
    greeting.style.opacity = fromTitle + (1-fromTitle)*fadeIn;
    blessing.style.opacity = fromMessage * clamp(1-fraction*2);
    if (fraction === 1) {
      wishStarted = returnStarted = null;
      message.textContent = '';
    }
  } else {
    if (blessing.style.opacity === '1' && message.textContent) return;
    greeting.style.opacity = fromTitle * clamp(1-elapsed*1.25);
    const fraction = clamp((elapsed - reveal)/fadeDuration);
    blessing.style.opacity = fraction;
    if (fraction > 0 && !message.textContent) {
      message.textContent = messages[nextMessage];
      nextMessage = (nextMessage+1) % messages.length;
    }
  }
}

function settleWish() {
  if (wishStarted === null) return;
  if (returnStarted !== null) returnStarted = time - 1;
  wishStarted = time - 7;
  renderMessage(7);
  paint(0);
}

// The recording includes the flight's lead-in. Start it on the gesture
// itself so a browser needn't authorize playback from a timer.
function ring(elapsed) {
  if (music.paused) return;
  chime.currentTime = Math.min(3.17, elapsed);
  chime.play().catch(() => {}); // The visual wish works on its own, too.
}

wish.onclick = () => {
  fromTitle = Number(greeting.style.opacity || 1);
  fromMessage = Number(blessing.style.opacity);
  if (wishStarted === null || returnStarted !== null) {
    wishStarted = time;
    returnStarted = null;
    message.textContent = '';
    wishLabel.textContent = 'Back to card';
    ring(paused ? flight : 0);
  } else {
    chime.pause();
    returnStarted = time;
    wishLabel.textContent = 'Make a wish';
  }
  if (paused) settleWish();
};

function paint(dt) {
  if (!scene) return;
  ctx.clearRect(0,0,width,height);
  drawSky();
  const elapsed = wishStarted === null ? 0 : time - wishStarted;
  const active = wishStarted !== null && returnStarted === null && elapsed < 6.2;
  const brightness = active ? Math.exp(-Math.abs(elapsed-flight)*2.3) : 0;
  ctx.save();
  ctx.translate(0, offset);
  drawVapour();
  drawLights(brightness);
  ctx.restore();
  snowFall(dt);
  if (active) drawWish(elapsed);
  if (wishStarted !== null) renderMessage(elapsed);
}

let last = 0;
let frameId;
let paused = reducedMotion.matches;
function animate(now) {
  const dt = Math.min(.08, (now-last)/1000);
  last = now;
  time += dt;
  paint(dt);
  frameId = requestAnimationFrame(animate);
}
function updateMotion() {
  if (document.hidden) chime.pause();
  if (!document.hidden && wishStarted !== null && returnStarted === null && time - wishStarted < flight) {
    ring(paused ? flight : time - wishStarted);
  }
  if (paused) settleWish();
  cancelAnimationFrame(frameId);
  document.body.classList.toggle('paused', paused);
  motion.ariaLabel = motion.title = paused ? 'Play animation' : 'Pause animation';
  if (!paused && !document.hidden) {
    last = performance.now();
    frameId = requestAnimationFrame(animate);
  }
}
motion.onclick = () => { paused = !paused; updateMotion(); };
reducedMotion.onchange = () => { paused = reducedMotion.matches; updateMotion(); };
document.addEventListener('visibilitychange', updateMotion);
window.addEventListener('resize', resize);
valley.addEventListener('load', resize);
window.addEventListener('pointermove', e => { wind = 2*e.clientX/width - 1; });
resize();
updateMotion();

function displaySound() {
  if (music.paused) chime.pause();
  else if (wishStarted !== null && returnStarted === null && time - wishStarted < flight) {
    ring(time - wishStarted);
  }
  sound.ariaPressed = String(!music.paused);
  sound.title = music.paused ? 'Turn sound on' : 'Turn sound off';
  sound.querySelector('span').textContent = music.paused ? 'Sound off' : 'Sound on';
}
music.addEventListener('play', displaySound);
music.addEventListener('pause', displaySound);
displaySound();
sound.onclick = async () => {
  if (!music.paused) {
    music.pause();
    return;
  }
  try {
    await music.play();
  } catch (error) {
    if (error.name !== 'AbortError') {
      sound.querySelector('span').textContent = 'Retry sound';
    }
  }
};
