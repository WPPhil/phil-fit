/* =========================================================
   figures.js – animierte Strichfiguren (SVG + SMIL)
   Jede Vorlage hat Pose A und optional Pose B. Die Figur
   bewegt sich weich zwischen beiden Posen hin und her.
   Punkte: H Kopf, S Schulter, M Rückenmitte, P Hüfte,
   E/W Ellbogen/Hand vorne, e/w hinten, K/F Knie/Fuß vorne, k/f hinten
   ========================================================= */

const FLOOR = 126;

// Grundposen, die mehrfach verwendet werden
const STAND = { H: [100, 20], S: [100, 38], P: [100, 80], E: [100, 58], W: [100, 78], K: [100, 103], F: [100, 126] };
const LIE = { H: [38, 116], S: [52, 119], P: [100, 119], E: [72, 122], W: [92, 123], K: [124, 96], F: [140, 126] };
const QUAD = { H: [54, 64], S: [68, 74], P: [128, 74], E: [68, 98], W: [68, 124], K: [128, 124], F: [160, 124] };
const PRONE = { H: [34, 110], S: [48, 117], P: [110, 120], K: [146, 121], F: [182, 122], E: [30, 114], W: [12, 114] };
const FRONT = { H: [100, 20], S: [100, 38], P: [100, 82], K: [94, 104], F: [92, 126], k: [106, 104], f: [108, 126], E: [82, 56], W: [80, 76], e: [118, 56], w: [120, 76] };
const SIT = { H: [90, 46], S: [93, 62], P: [100, 96], E: [108, 74], W: [124, 72], K: [128, 96], F: [128, 126] };
const PUSH = { W: [60, 124], E: [60, 104], S: [60, 84], H: [46, 78], P: [118, 100], K: [148, 112], F: [178, 124] };
const PLANK = { E: [62, 124], W: [86, 124], S: [62, 100], H: [48, 94], P: [118, 106], K: [148, 115], F: [178, 124] };
const SIDE = { H: [32, 104], S: [46, 116], E: [42, 100], W: [30, 94], e: [70, 108], w: [100, 112], P: [110, 118], K: [145, 120], F: [180, 121] };

const m = (a, b) => Object.assign({}, a, b);

export const TEMPLATES = {
  stand: { A: STAND, B: m(STAND, { H: [100, 21] }) },
  march: { A: m(STAND, { E: [96, 58], W: [92, 76], e: [104, 58], w: [110, 76] }), B: m(STAND, { K: [118, 82], F: [118, 106], E: [108, 58], W: [116, 74], e: [92, 58], w: [86, 76] }) },
  hipCircle: { A: m(STAND, { P: [94, 80], E: [92, 62], W: [96, 80] }), B: m(STAND, { P: [106, 80], E: [92, 62], W: [104, 80] }) },
  hipHinge: { A: m(STAND, { E: [92, 62], W: [100, 80] }), B: m(STAND, { P: [94, 82], M: [112, 66], S: [128, 52], H: [144, 44], E: [112, 66], W: [100, 82], K: [102, 104] }) },
  chairStand: { props: ['chair'], A: SIT, B: { H: [126, 20], S: [124, 38], P: [124, 80], E: [136, 48], W: [150, 50], K: [128, 103], F: [128, 126] } },
  squat: { props: ['chair'], A: m(STAND, { E: [112, 50], W: [126, 52], K: [102, 103] }), B: m(STAND, { P: [88, 94], M: [96, 74], S: [104, 56], H: [108, 38], K: [114, 106], E: [118, 66], W: [132, 66] }) },
  wallSit: { props: ['wall'], A: { S: [44, 58], H: [44, 40], P: [48, 96], K: [90, 96], F: [90, 126], E: [56, 76], W: [70, 90] }, B: { S: [44, 58], H: [44, 41], P: [48, 96], K: [90, 96], F: [90, 126], E: [56, 77], W: [70, 91] } },
  calfRaise: { props: ['wall'], A: m(STAND, { E: [80, 50], W: [60, 46] }), B: { H: [100, 13], S: [100, 31], P: [100, 73], E: [80, 44], W: [60, 46], K: [100, 97], F: [100, 124] } },
  calfStretch: { props: ['wall'], A: { H: [70, 28], S: [74, 44], P: [96, 84], W: [42, 48], E: [56, 52], K: [86, 104], F: [80, 126], k: [118, 106], f: [136, 126] }, B: { H: [66, 30], S: [70, 46], P: [92, 86], W: [42, 48], E: [54, 54], K: [82, 104], F: [80, 126], k: [116, 107], f: [136, 126] } },
  bridge: { A: LIE, B: m(LIE, { P: [100, 98], M: [76, 108], K: [127, 92] }) },
  bridgeSingle: { A: m(LIE, { k: [126, 104], f: [150, 96] }), B: m(LIE, { P: [100, 98], M: [76, 108], K: [127, 92], k: [128, 86], f: [154, 74] }) },
  pelvicTilt: { A: LIE, B: m(LIE, { P: [100, 116], M: [76, 121] }) },
  heelSlide: { A: LIE, B: m(LIE, { K: [132, 116], F: [166, 123] }) },
  crunch: { A: m(LIE, { E: [66, 110], W: [74, 114] }), B: m(LIE, { S: [64, 106], H: [52, 98], M: [82, 117], E: [76, 100], W: [84, 104] }) },
  reverseCrunch: { A: m(LIE, { K: [104, 92], F: [130, 92] }), B: m(LIE, { P: [100, 114], K: [94, 80], F: [118, 72] }) },
  deadbug: { A: m(LIE, { E: [56, 98], W: [56, 76], K: [104, 92], F: [130, 92] }), B: m(LIE, { E: [56, 98], W: [56, 76], e: [42, 108], w: [24, 114], K: [104, 92], F: [130, 92], k: [134, 112], f: [164, 116] }) },
  deadbugHeel: { A: m(LIE, { E: [56, 98], W: [56, 76], K: [104, 92], F: [130, 92] }), B: m(LIE, { E: [56, 98], W: [56, 76], K: [104, 92], F: [130, 92], k: [120, 108], f: [140, 124] }) },
  breathing: { props: ['chairLow'], A: m(LIE, { K: [104, 90], F: [134, 90] }), B: m(LIE, { K: [104, 90], F: [134, 90], M: [76, 116] }) },
  hamstringTowel: { props: ['towel'], A: m(LIE, { K: [134, 119], F: [164, 120], k: [118, 84], f: [130, 52], E: [86, 98], W: [126, 58] }), B: m(LIE, { K: [134, 119], F: [164, 120], k: [116, 82], f: [122, 44], E: [84, 96], W: [118, 50] }) },
  figure4: { A: m(LIE, { k: [128, 100], f: [118, 96] }), B: m(LIE, { K: [118, 88], F: [134, 100], k: [124, 92], f: [112, 90] }) },
  catCow: { A: m(QUAD, { M: [98, 60], H: [56, 84] }), B: m(QUAD, { M: [98, 86], H: [52, 60] }) },
  birdDog: { A: QUAD, B: m(QUAD, { e: [48, 66], w: [26, 62], k: [156, 72], f: [184, 70] }) },
  kickback: { A: QUAD, B: m(QUAD, { k: [154, 72], f: [152, 44] }) },
  hydrant: { A: QUAD, B: m(QUAD, { k: [146, 96], f: [172, 100] }) },
  bear: { A: QUAD, B: m(QUAD, { K: [128, 112], F: [160, 124], P: [128, 70] }) },
  childPose: { A: { K: [86, 124], F: [130, 124], P: [124, 108], S: [72, 108], H: [56, 114], E: [50, 120], W: [30, 123] }, B: { K: [86, 124], F: [130, 124], P: [126, 106], S: [70, 110], H: [54, 116], E: [46, 121], W: [24, 123] } },
  pushup: { A: PUSH, B: m(PUSH, { S: [62, 110], H: [46, 108], E: [80, 108], P: [118, 116], K: [148, 120] }) },
  pushupKnee: { A: m(PUSH, { P: [112, 104], K: [140, 124], F: [166, 108] }), B: m(PUSH, { S: [62, 110], H: [46, 108], E: [78, 108], P: [112, 116], K: [140, 124], F: [166, 108] }) },
  pushupWall: { props: ['wall'], A: { F: [126, 126], K: [118, 103], P: [108, 80], M: [93, 62], S: [78, 44], H: [70, 30], E: [60, 50], W: [36, 48] }, B: { F: [126, 126], K: [118, 103], P: [104, 82], M: [86, 64], S: [64, 46], H: [54, 34], E: [56, 64], W: [36, 48] } },
  pushupIncline: { props: ['chair2'], A: { W: [56, 96], E: [62, 86], S: [66, 74], H: [52, 66], P: [120, 98], K: [148, 112], F: [176, 126] }, B: { W: [56, 96], E: [80, 90], S: [64, 92], H: [50, 86], P: [120, 108], K: [148, 116], F: [176, 126] } },
  pike: { A: { W: [60, 124], E: [64, 108], S: [70, 92], H: [62, 104], P: [114, 58], K: [140, 92], F: [162, 124] }, B: { W: [60, 124], E: [80, 112], S: [66, 108], H: [58, 120], P: [114, 66], K: [140, 96], F: [162, 124] } },
  plank: { A: PLANK, B: m(PLANK, { P: [118, 103] }) },
  plankKnee: { A: m(PLANK, { P: [112, 108], K: [140, 124], F: [166, 110] }), B: m(PLANK, { P: [112, 106], K: [140, 124], F: [166, 110] }) },
  shoulderTap: { A: PUSH, B: m(PUSH, { e: [72, 104], w: [62, 88] }) },
  sidePlank: { A: { E: [54, 124], W: [74, 124], S: [54, 100], H: [44, 86], P: [116, 110], K: [148, 117], F: [180, 124], e: [60, 80], w: [64, 60] }, B: { E: [54, 124], W: [74, 124], S: [54, 100], H: [44, 86], P: [116, 102], K: [148, 114], F: [180, 124], e: [60, 80], w: [64, 60] } },
  sidePlankKnee: { A: { E: [54, 124], W: [74, 124], S: [54, 100], H: [44, 86], P: [112, 112], K: [140, 124], F: [168, 112], e: [60, 80], w: [64, 60] }, B: { E: [54, 124], W: [74, 124], S: [54, 100], H: [44, 86], P: [112, 104], K: [140, 124], F: [168, 112], e: [60, 80], w: [64, 60] } },
  sideLegRaise: { A: SIDE, B: m(SIDE, { k: [144, 104], f: [178, 90] }) },
  clamshell: { A: m(SIDE, { K: [138, 116], F: [164, 124] }), B: m(SIDE, { K: [138, 116], F: [164, 124], k: [136, 96], f: [164, 120] }) },
  openBook: { A: m(SIDE, { K: [136, 104], F: [160, 120], E: [76, 114], W: [96, 116], e: [76, 110], w: [96, 110] }), B: m(SIDE, { K: [136, 104], F: [160, 120], E: [76, 114], W: [96, 116], e: [46, 96], w: [32, 80] }) },
  prone: { A: PRONE, B: m(PRONE, { H: [32, 102], S: [48, 112], E: [30, 104], W: [12, 96] }) },
  proneW: { A: m(PRONE, { E: [62, 120], W: [48, 120] }), B: m(PRONE, { H: [32, 104], S: [48, 113], E: [62, 108], W: [48, 106] }) },
  proneT: { A: m(PRONE, { E: [58, 122], W: [68, 123] }), B: m(PRONE, { H: [32, 104], S: [48, 113], E: [60, 108], W: [70, 104] }) },
  superman: { A: PRONE, B: m(PRONE, { H: [32, 100], S: [48, 110], E: [30, 102], W: [12, 94], K: [146, 114], F: [182, 106] }) },
  snowAngel: { A: m(PRONE, { E: [70, 116], W: [92, 116] }), B: m(PRONE, { H: [32, 104], S: [48, 112], E: [30, 108], W: [12, 104] }) },
  tableRow: { props: ['table'], A: { W: [82, 58], E: [82, 84], S: [82, 110], H: [66, 110], P: [126, 116], K: [150, 98], F: [166, 126] }, B: { W: [82, 58], E: [104, 66], S: [84, 76], H: [68, 72], P: [128, 98], K: [152, 92], F: [166, 126] } },
  tableRowStraight: { props: ['table'], A: { W: [82, 58], E: [82, 84], S: [82, 110], H: [66, 110], P: [130, 118], K: [158, 122], F: [184, 126] }, B: { W: [82, 58], E: [104, 66], S: [84, 76], H: [68, 72], P: [132, 100], K: [160, 112], F: [184, 126] } },
  doorRow: { props: ['door'], A: { W: [46, 56], E: [76, 52], S: [108, 48], H: [116, 32], P: [96, 84], K: [80, 104], F: [70, 126] }, B: { W: [46, 56], E: [60, 66], S: [72, 48], H: [76, 30], P: [82, 86], K: [76, 105], F: [70, 126] } },
  towelPull: { props: ['towelFront'], A: m(FRONT, { E: [80, 52], W: [86, 64], e: [120, 52], w: [114, 64] }), B: m(FRONT, { E: [74, 50], W: [64, 60], e: [126, 50], w: [136, 60] }) },
  towelPress: { A: m(FRONT, { E: [80, 58], W: [96, 54], e: [120, 58], w: [104, 54] }), B: m(FRONT, { E: [78, 58], W: [98, 54], e: [122, 58], w: [102, 54] }) },
  towelPulldown: { props: ['towelFront'], A: m(FRONT, { E: [84, 22], W: [86, 4], e: [116, 22], w: [114, 4] }), B: m(FRONT, { E: [72, 44], W: [76, 26], e: [128, 44], w: [124, 26] }) },
  wallAngel: { A: m(FRONT, { E: [72, 40], W: [72, 18], e: [128, 40], w: [128, 18] }), B: m(FRONT, { E: [82, 18], W: [90, 2], e: [118, 18], w: [110, 2] }) },
  armCircles: { A: m(FRONT, { E: [80, 40], W: [60, 40], e: [120, 40], w: [140, 40] }), B: m(FRONT, { E: [82, 26], W: [66, 12], e: [118, 26], w: [134, 12] }) },
  scapSqueeze: { A: m(FRONT, { E: [76, 56], W: [86, 46], e: [124, 56], w: [114, 46] }), B: m(FRONT, { E: [70, 58], W: [76, 46], e: [130, 58], w: [124, 46] }) },
  abduction: { props: ['chair2'], A: m(FRONT, { W: [66, 62], E: [80, 54] }), B: m(FRONT, { W: [66, 62], E: [80, 54], k: [112, 104], f: [124, 124] }) },
  pelvicStand: { A: m(STAND, { P: [96, 80], E: [92, 62], W: [96, 80] }), B: m(STAND, { P: [102, 80], M: [101, 59], E: [92, 62], W: [102, 80] }) },
  quadSide: { props: ['towel'], A: m(SIDE, { K: [126, 104], F: [104, 112], k: [146, 120], f: [124, 104], E: [70, 108], W: [112, 106] }), B: m(SIDE, { K: [126, 104], F: [104, 112], P: [112, 118], k: [150, 121], f: [126, 100], E: [72, 106], W: [116, 102] }) },
  threadNeedle: { A: QUAD, B: m(QUAD, { S: [70, 92], H: [64, 108], e: [92, 116], w: [116, 122] }) },
  hip9090: { A: { P: [100, 120], M: [98, 100], S: [96, 80], H: [96, 62], E: [84, 100], W: [76, 120], K: [130, 108], F: [150, 124], k: [74, 110], f: [58, 124] }, B: { P: [100, 120], M: [98, 100], S: [96, 80], H: [96, 62], E: [84, 100], W: [76, 120], K: [132, 120], F: [150, 124], k: [74, 120], f: [58, 124] } },
  chinTuck: { A: m(STAND, { H: [107, 21] }), B: m(STAND, { H: [99, 21] }) },
  neckStretch: { A: m(FRONT, { H: [100, 20] }), B: m(FRONT, { H: [110, 24], E: [88, 22], W: [104, 12] }) },
  doorChest: { props: ['doorBack'], A: m(STAND, { E: [82, 40], W: [66, 34] }), B: m(STAND, { S: [106, 40], H: [108, 22], M: [104, 60], E: [86, 40], W: [66, 34] }) },
  hipFlexor: { A: { H: [100, 28], S: [100, 46], P: [100, 88], E: [92, 66], W: [100, 86], K: [136, 90], F: [136, 126], k: [80, 124], f: [52, 124] }, B: { H: [110, 30], S: [110, 48], P: [110, 92], E: [102, 70], W: [110, 90], K: [138, 92], F: [136, 126], k: [84, 124], f: [54, 124] } },
  thoracicChair: { props: ['chair'], A: m(SIT, { E: [106, 48], W: [96, 40] }), B: m(SIT, { H: [82, 46], S: [88, 60], E: [100, 42], W: [86, 36] }) },
};

/* ---------- Requisiten (Stuhl, Wand, Tisch ...) ---------- */
function prop(name) {
  const c = 'class="prop"';
  switch (name) {
    case 'chair': return `<path ${c} d="M76 96 H108 M78 96 V126 M106 96 V126 M76 96 V60"/>`;
    case 'chair2': return `<path ${c} d="M40 96 H72 M42 96 V126 M70 96 V126 M42 96 V60"/>`;
    case 'chairLow': return `<path ${c} d="M120 92 H160 M124 92 V126 M156 92 V126"/>`;
    case 'wall': return `<path ${c} d="M34 0 V126"/>`;
    case 'door': return `<path ${c} d="M40 0 V126 M46 0 V126"/>`;
    case 'doorBack': return `<path ${c} d="M60 0 V126"/>`;
    case 'table': return `<path ${c} d="M40 56 H176 M46 56 V126 M170 56 V126"/>`;
    default: return '';
  }
}

/* ---------- Hilfsfunktionen ---------- */
function full(p) {
  const q = Object.assign({}, p);
  q.e = q.e || q.E; q.w = q.w || q.W; q.k = q.k || q.K; q.f = q.f || q.F;
  q.M = q.M || [(q.S[0] + q.P[0]) / 2, (q.S[1] + q.P[1]) / 2];
  return q;
}

const SPLINE = 'keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"';

// Erzeugt die <animate>-Tags für ein Attribut, falls sich A und B unterscheiden
function anim(attr, a, b, dur) {
  if (a === b) return '';
  return `<animate attributeName="${attr}" values="${a};${b};${a}" dur="${dur}s" repeatCount="indefinite" ${SPLINE}/>`;
}

function line(p1, p2, A, B, cls, dur) {
  const a1 = A[p1], a2 = A[p2], b1 = B[p1], b2 = B[p2];
  return `<line class="${cls}" x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}">` +
    anim('x1', a1[0], b1[0], dur) + anim('y1', a1[1], b1[1], dur) +
    anim('x2', a2[0], b2[0], dur) + anim('y2', a2[1], b2[1], dur) + '</line>';
}

/* Körper zeichnen: Figur mit Volumen und Kleidung.
   Die hintere Seite ist dunkler, die vordere hell –
   so erkennt man, welcher Arm und welches Bein sich bewegt. */
function dot(k, A, B, cls, r, dur, dy = 0) {
  return `<circle class="${cls}" r="${r}" cx="${A[k][0]}" cy="${A[k][1] + dy}">${anim('cx', A[k][0], B[k][0], dur)}${anim('cy', A[k][1] + dy, B[k][1] + dy, dur)}</circle>`;
}
function seg(p1, p2, A, B, cls, w, dur) {
  return line(p1, p2, A, B, cls, dur).replace('<line ', `<line stroke-width="${w}" `);
}
function body(A, B, dur, extra = '') {
  const back = seg('P', 'k', A, B, 'pants2', 15, dur) + seg('k', 'f', A, B, 'pants2', 12, dur) + dot('f', A, B, 'shoe2', 6.5, dur) +
    seg('S', 'e', A, B, 'shirt2', 10, dur) + seg('e', 'w', A, B, 'skin2', 8, dur) + dot('w', A, B, 'skin2', 4.5, dur);
  const torso = seg('S', 'H', A, B, 'skin', 7, dur) + seg('S', 'M', A, B, 'shirt', 23, dur) + seg('M', 'P', A, B, 'shirt', 21, dur) + dot('P', A, B, 'pants', 10.5, dur);
  const front = seg('P', 'K', A, B, 'pants', 15, dur) + seg('K', 'F', A, B, 'pants', 12, dur) + dot('F', A, B, 'shoe', 6.5, dur);
  const head = dot('H', A, B, 'hair', 11, dur) + dot('H', A, B, 'skin-fill', 9.2, dur, 1.6);
  const arm = seg('S', 'E', A, B, 'shirt', 10, dur) + seg('E', 'W', A, B, 'skin', 8, dur) + dot('W', A, B, 'skin-fill', 4.5, dur);
  return `<g class="person ${extra}">${back}${torso}${front}${head}${arm}</g>`;
}

function towelFor(t, A, B, dur) {
  if ((t.props || []).includes('towelFront')) return line('W', 'w', A, B, 'towel', dur);
  if ((t.props || []).includes('towel')) return line('W', 'f', A, B, 'towel', dur);
  return '';
}

function frame(inner, t) {
  const props = (t.props || []).filter(p => !p.startsWith('towel')).map(prop).join('');
  return `<svg class="fig" viewBox="0 0 200 134" role="img" aria-hidden="true">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="arrowhead"/></marker></defs>
    <line class="floor" x1="0" y1="${FLOOR + 1}" x2="200" y2="${FLOOR + 1}"/>${props}${inner}</svg>`;
}

/**
 * Animierte Übungsfigur.
 * @param {string} name Name der Vorlage
 * @param {object} opt  { dur: Sekunden, static: true für Standbild }
 */
export function figureSVG(name, opt = {}) {
  const t = TEMPLATES[name] || TEMPLATES.stand;
  const A = full(t.A);
  const B = opt.static ? A : full(t.B || t.A);
  const dur = opt.dur || 2.6;
  return frame(towelFor(t, A, B, dur) + body(A, B, dur), t);
}

/* Die 1–2 Punkte, die sich am meisten bewegen (für die Pfeile) */
function movers(A, B) {
  const keys = ['H', 'W', 'w', 'F', 'f', 'K', 'k', 'P', 'E', 'e', 'S', 'M'];
  const d = keys.map(k => ({ k, d: Math.hypot(A[k][0] - B[k][0], A[k][1] - B[k][1]) })).filter(x => x.d > 7).sort((a, b) => b.d - a.d);
  const out = [];
  d.forEach(x => { if (out.length < 2 && !out.some(o => Math.hypot(A[o.k][0] - A[x.k][0], A[o.k][1] - A[x.k][1]) < 18)) out.push(x); });
  return out.map(x => x.k);
}

/**
 * Bildfolge: 'start' zeigt Pose A, 'ziel' zeigt Pose B mit blasser
 * Startpose und Pfeilen, die die Bewegung zeigen.
 */
export function figureFrame(name, which) {
  const t = TEMPLATES[name] || TEMPLATES.stand;
  const A = full(t.A); const B = full(t.B || t.A);
  if (which === 'start') return frame(towelFor(t, A, A, 1) + body(A, A, 1), t);
  const arrows = movers(A, B).map(k => {
    const [x1, y1] = A[k], [x2, y2] = B[k];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const nx = -(y2 - y1), ny = x2 - x1; const len = Math.hypot(nx, ny) || 1;
    const cx = mx + (nx / len) * 10, cy = my + (ny / len) * 10;
    return `<path class="arrow" d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" marker-end="url(#ah)"/>`;
  }).join('');
  return frame(body(A, A, 1, 'ghost') + towelFor(t, B, B, 1) + body(B, B, 1) + arrows, t);
}

export const hasMotion = name => { const t = TEMPLATES[name]; return !!(t && t.B && movers(full(t.A), full(t.B)).length); };
