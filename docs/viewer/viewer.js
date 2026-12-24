function ct() {
}
function Ih(a) {
  return a();
}
function ju() {
  return /* @__PURE__ */ Object.create(null);
}
function Tr(a) {
  a.forEach(Ih);
}
function Rh(a) {
  return typeof a == "function";
}
function tr(a, r) {
  return a != a ? r == r : a !== r || a && typeof a == "object" || typeof a == "function";
}
let yi;
function ef(a, r) {
  return yi || (yi = document.createElement("a")), yi.href = r, a === yi.href;
}
function Mg(a) {
  return Object.keys(a).length === 0;
}
function Eg(a, ...r) {
  if (a == null)
    return ct;
  const n = a.subscribe(...r);
  return n.unsubscribe ? () => n.unsubscribe() : n;
}
function Ig(a, r, n) {
  a.$$.on_destroy.push(Eg(r, n));
}
function J(a, r) {
  a.appendChild(r);
}
function Ll(a, r, n) {
  const o = Rg(a);
  if (!o.getElementById(r)) {
    const c = qe("style");
    c.id = r, c.textContent = n, Kg(o, c);
  }
}
function Rg(a) {
  if (!a)
    return document;
  const r = a.getRootNode ? a.getRootNode() : a.ownerDocument;
  return r && r.host ? r : a.ownerDocument;
}
function Kg(a, r) {
  return J(a.head || a, r), r.sheet;
}
function re(a, r, n) {
  a.insertBefore(r, n || null);
}
function V(a) {
  a.parentNode && a.parentNode.removeChild(a);
}
function Dn(a, r) {
  for (let n = 0; n < a.length; n += 1)
    a[n] && a[n].d(r);
}
function qe(a) {
  return document.createElement(a);
}
function le(a) {
  return document.createElementNS("http://www.w3.org/2000/svg", a);
}
function fa(a) {
  return document.createTextNode(a);
}
function vt() {
  return fa(" ");
}
function rt() {
  return fa("");
}
function Di(a, r, n, o) {
  return a.addEventListener(r, n, o), () => a.removeEventListener(r, n, o);
}
function m(a, r, n) {
  n == null ? a.removeAttribute(r) : a.getAttribute(r) !== n && a.setAttribute(r, n);
}
function Ng(a) {
  return a === "" ? null : +a;
}
function Og(a) {
  return Array.from(a.childNodes);
}
function er(a, r) {
  r = "" + r, a.data !== r && (a.data = r);
}
function tf(a, r) {
  a.value = r ?? "";
}
function ki(a, r, n, o) {
  n == null ? a.style.removeProperty(r) : a.style.setProperty(r, n, o ? "important" : "");
}
function jr(a, r, n) {
  a.classList[n ? "add" : "remove"](r);
}
let kn;
function Ln(a) {
  kn = a;
}
function Kh() {
  if (!kn)
    throw new Error("Function called outside component initialization");
  return kn;
}
function Nh(a) {
  Kh().$$.on_mount.push(a);
}
function Oh(a) {
  Kh().$$.on_destroy.push(a);
}
const Jr = [], cl = [];
let qr = [];
const af = [], Pg = /* @__PURE__ */ Promise.resolve();
let ul = !1;
function Gg() {
  ul || (ul = !0, Pg.then(Ph));
}
function fl(a) {
  qr.push(a);
}
const jo = /* @__PURE__ */ new Set();
let Zr = 0;
function Ph() {
  if (Zr !== 0)
    return;
  const a = kn;
  do {
    try {
      for (; Zr < Jr.length; ) {
        const r = Jr[Zr];
        Zr++, Ln(r), Ug(r.$$);
      }
    } catch (r) {
      throw Jr.length = 0, Zr = 0, r;
    }
    for (Ln(null), Jr.length = 0, Zr = 0; cl.length; )
      cl.pop()();
    for (let r = 0; r < qr.length; r += 1) {
      const n = qr[r];
      jo.has(n) || (jo.add(n), n());
    }
    qr.length = 0;
  } while (Jr.length);
  for (; af.length; )
    af.pop()();
  ul = !1, jo.clear(), Ln(a);
}
function Ug(a) {
  if (a.fragment !== null) {
    a.update(), Tr(a.before_update);
    const r = a.dirty;
    a.dirty = [-1], a.fragment && a.fragment.p(a.ctx, r), a.after_update.forEach(fl);
  }
}
function xg(a) {
  const r = [], n = [];
  qr.forEach((o) => a.indexOf(o) === -1 ? r.push(o) : n.push(o)), n.forEach((o) => o()), qr = r;
}
const bi = /* @__PURE__ */ new Set();
let mr;
function Ka() {
  mr = {
    r: 0,
    c: [],
    p: mr
    // parent group
  };
}
function Na() {
  mr.r || Tr(mr.c), mr = mr.p;
}
function Ce(a, r) {
  a && a.i && (bi.delete(a), a.i(r));
}
function Ge(a, r, n, o) {
  if (a && a.o) {
    if (bi.has(a))
      return;
    bi.add(a), mr.c.push(() => {
      bi.delete(a), o && (n && a.d(1), o());
    }), a.o(r);
  } else
    o && o();
}
function hl(a, r) {
  a.d(1), r.delete(a.key);
}
function rf(a, r) {
  Ge(a, 1, 1, () => {
    r.delete(a.key);
  });
}
function mn(a, r, n, o, c, u, h, p, w, g, A, L) {
  let y = a.length, _ = u.length, v = y;
  const C = {};
  for (; v--; )
    C[a[v].key] = v;
  const E = [], I = /* @__PURE__ */ new Map(), Q = /* @__PURE__ */ new Map(), X = [];
  for (v = _; v--; ) {
    const j = L(c, u, v), ie = n(j);
    let ge = h.get(ie);
    ge ? o && X.push(() => ge.p(j, r)) : (ge = g(ie, j), ge.c()), I.set(ie, E[v] = ge), ie in C && Q.set(ie, Math.abs(v - C[ie]));
  }
  const Te = /* @__PURE__ */ new Set(), O = /* @__PURE__ */ new Set();
  function ue(j) {
    Ce(j, 1), j.m(p, A), h.set(j.key, j), A = j.first, _--;
  }
  for (; y && _; ) {
    const j = E[_ - 1], ie = a[y - 1], ge = j.key, H = ie.key;
    j === ie ? (A = j.first, y--, _--) : I.has(H) ? !h.has(ge) || Te.has(ge) ? ue(j) : O.has(H) ? y-- : Q.get(ge) > Q.get(H) ? (O.add(ge), ue(j)) : (Te.add(H), y--) : (w(ie, h), y--);
  }
  for (; y--; ) {
    const j = a[y];
    I.has(j.key) || w(j, h);
  }
  for (; _; )
    ue(E[_ - 1]);
  return Tr(X), E;
}
function yr(a) {
  a && a.c();
}
function ar(a, r, n, o) {
  const { fragment: c, after_update: u } = a.$$;
  c && c.m(r, n), o || fl(() => {
    const h = a.$$.on_mount.map(Ih).filter(Rh);
    a.$$.on_destroy ? a.$$.on_destroy.push(...h) : Tr(h), a.$$.on_mount = [];
  }), u.forEach(fl);
}
function rr(a, r) {
  const n = a.$$;
  n.fragment !== null && (xg(n.after_update), Tr(n.on_destroy), n.fragment && n.fragment.d(r), n.on_destroy = n.fragment = null, n.ctx = []);
}
function Yg(a, r) {
  a.$$.dirty[0] === -1 && (Jr.push(a), Gg(), a.$$.dirty.fill(0)), a.$$.dirty[r / 31 | 0] |= 1 << r % 31;
}
function Fn(a, r, n, o, c, u, h, p = [-1]) {
  const w = kn;
  Ln(a);
  const g = a.$$ = {
    fragment: null,
    ctx: [],
    // state
    props: u,
    update: ct,
    not_equal: c,
    bound: ju(),
    // lifecycle
    on_mount: [],
    on_destroy: [],
    on_disconnect: [],
    before_update: [],
    after_update: [],
    context: new Map(r.context || (w ? w.$$.context : [])),
    // everything else
    callbacks: ju(),
    dirty: p,
    skip_bound: !1,
    root: r.target || w.$$.root
  };
  h && h(g.root);
  let A = !1;
  if (g.ctx = n ? n(a, r.props || {}, (L, y, ..._) => {
    const v = _.length ? _[0] : y;
    return g.ctx && c(g.ctx[L], g.ctx[L] = v) && (!g.skip_bound && g.bound[L] && g.bound[L](v), A && Yg(a, L)), y;
  }) : [], g.update(), A = !0, Tr(g.before_update), g.fragment = o ? o(g.ctx) : !1, r.target) {
    if (r.hydrate) {
      const L = Og(r.target);
      g.fragment && g.fragment.l(L), L.forEach(V);
    } else
      g.fragment && g.fragment.c();
    r.intro && Ce(a.$$.fragment), ar(a, r.target, r.anchor, r.customElement), Ph();
  }
  Ln(w);
}
class Cn {
  $destroy() {
    rr(this, 1), this.$destroy = ct;
  }
  $on(r, n) {
    if (!Rh(n))
      return ct;
    const o = this.$$.callbacks[r] || (this.$$.callbacks[r] = []);
    return o.push(n), () => {
      const c = o.indexOf(n);
      c !== -1 && o.splice(c, 1);
    };
  }
  $set(r) {
    this.$$set && !Mg(r) && (this.$$.skip_bound = !0, this.$$set(r), this.$$.skip_bound = !1);
  }
}
const Tl = {
  2: {
    name: "Fountain of Dreams",
    leftXBoundary: -198.75,
    rightXBoundary: 198.75,
    upperYBoundary: 202.5,
    lowerYBoundary: -146.25,
    mainPlatformHeight: 0,
    // grassy sides are raised at 0.6214
    sidePlatformHeight: 27.375,
    // moves up and down
    topPlatformHeight: 42.75,
    leftLedgeX: -63.35,
    rightLedgeX: 63.35,
    viewbox: "-250 -250 500 435",
    platforms: [
      ["-49.5, 16.125", "-21, 16.125"],
      ["21, 22.125", "49.5, 22.125"],
      ["-14.25, 42.75", "14.25, 42.75"]
    ],
    mainStage: [
      "-63.33, 0.62",
      "-53.5, 0.62",
      "-51, 0",
      "51, 0",
      "53.5, 0.62",
      "63.33, 0.62",
      "63.35, 0.62",
      "63.35, -4.5",
      "59.33, -15",
      "56.9, -19.5",
      "55, -27",
      "52, -32",
      "48, -38",
      "41, -42",
      "19, -49.5",
      "13, -54.5",
      "10, -62",
      "8.8, -72",
      "8.8, -150",
      "-8.8, -150",
      "-8.8, -72",
      "-10, -62",
      "-13, -54.5",
      "-19, -49.5",
      "-41, -42",
      "-48, -38",
      "-52, -32",
      "-55, -27",
      "-56.9, -19.5",
      "-59.33, -15",
      "-63.35, -4.5",
      "-63.35, 0.62",
      "-63.35, -4.5",
      "-63.33, 0.62"
    ],
    blastZones: [
      [-198.75, -146.25],
      [198.75, 202.5]
    ],
    getRandallPosition: void 0
  },
  3: {
    name: "Pokemon Stadium",
    // transforms, no top
    leftXBoundary: -230,
    rightXBoundary: 230,
    upperYBoundary: 180,
    lowerYBoundary: -111,
    mainPlatformHeight: 0,
    // just a good guess
    sidePlatformHeight: 25,
    leftLedgeX: -87.75,
    rightLedgeX: 87.75,
    viewbox: "-280 -220 560 360",
    mainStage: [
      "87.75, 0",
      "87.75, -4",
      "73.75, -15",
      "73.75, -17.75",
      "60, -17.75",
      "60, -38",
      "15, -60",
      "15, -112",
      "-15, -112",
      "-15, -60",
      "-60, -38",
      "-60, -17.75",
      "-73.75, -17.75",
      "-73.75, -15",
      "-87.75, -4",
      "-87.75, 0",
      "87.75, 0"
    ],
    platforms: [
      ["-55, 25", "-25, 25"],
      ["25, 25", "55, 25"]
    ],
    blastZones: [
      [-230, -111],
      [230, 180]
    ],
    getRandallPosition: void 0
  },
  8: {
    name: "Yoshi's Story",
    leftXBoundary: -175.7,
    rightXBoundary: 173.6,
    upperYBoundary: 168,
    lowerYBoundary: -91,
    mainPlatformHeight: 0,
    // has slopes
    sidePlatformHeight: 23.45,
    topPlatformHeight: 42,
    leftLedgeX: -56,
    rightLedgeX: 56,
    viewbox: "-220 -210 435 330",
    mainStage: [
      "-54, -91",
      "-54, -47",
      "-53, -46",
      "-53, -31",
      "-54, -30",
      "-54, -28",
      "-53, -27",
      "-53, -12",
      "-53, -12",
      "-54, -11",
      "-55, -8",
      "-56, -7",
      "-56, -3.5",
      "-39, 0",
      "39, 0",
      "56, -3.5",
      "56, -7",
      "55, -8",
      "54, -11",
      "53, -12",
      "53, -27",
      "54, -28",
      "54, -30",
      "53, -31",
      "53, -46",
      "54, -47",
      "54, -91",
      "-54, -91"
    ],
    platforms: [
      ["-59.5, 23.45", "-28, 23.45"],
      ["28, 23.45", "59.5, 23.45"],
      ["-15.75, 42", "15.75, 42"]
    ],
    blastZones: [
      [-175.7, -91],
      [173.6, 169]
    ],
    getRandallPosition: (a) => {
      const r = (a + 1200) % 1200, n = 11.9;
      if (r > 476 && r < 1016) {
        const p = 101.235443115234, w = -0.35484, g = r - 477, A = -13.64989, L = [p - n + w * g, A], y = [p + w * g, A];
        return [L, y];
      }
      if (r > 1022 && r < 1069) {
        const p = -15.2778692245483, w = -0.354839325, g = r - 1023, A = p + w * g;
        return [[-103.6, A], [-91.7, A]];
      }
      if (r > 1075 || r < 416) {
        const p = -101.850006103516, w = 0.35484, g = r + (r < 416 ? 125 : -1076), A = -33.2489, L = [p + w * g, A], y = [p + n + w * g, A];
        return [L, y];
      }
      if (r > 423 && r < 469) {
        const p = -31.16023254394531, w = 0.354839325, g = r - 424, A = p + w * g;
        return [[91.35, A], [103.25, A]];
      }
      const o = {
        416: [-33.184478759765625, 89.75263977050781],
        417: [-33.04470443725586, 90.07878112792969],
        418: [-32.904930114746094, 90.40492248535156],
        419: [-32.76515197753906, 90.73107147216797],
        420: [-32.49260711669922, 90.92455291748047],
        421: [-32.16635513305664, 91.06437683105469],
        422: [-31.84010314941406, 91.20419311523438],
        423: [-31.513851165771484, 91.3440170288086],
        469: [-15.1948881149292, 91.3371353149414],
        470: [-14.868742942810059, 91.1973648071289],
        471: [-14.542601585388184, 91.05758666992188],
        472: [-14.216456413269043, 90.91781616210938],
        473: [-13.967143058776855, 90.71036529541016],
        474: [-13.869664192199707, 90.36917877197266],
        475: [-13.772183418273926, 90.02799224853516],
        476: [-13.674698829650879, 89.68680572509766],
        1069: [-31.59004211425781, -103.554931640625],
        1070: [-31.907413482666016, -103.39625549316406],
        1071: [-32.22478485107422, -103.23756408691406],
        1072: [-32.54215621948242, -103.07887268066406],
        1073: [-32.7216796875, -102.77439880371094],
        1074: [-32.89775085449219, -102.46626281738281],
        1075: [-33.07382583618164, -102.15814208984375],
        1016: [-13.679760932922363, -101.919677734375],
        1017: [-13.819535255432129, -102.24581909179688],
        1018: [-13.959305763244629, -102.57196044921875],
        1019: [-14.099089622497559, -102.8981018066406],
        1020: [-14.320136070251465, -103.1476135253906],
        1021: [-14.6375150680542, -103.3063049316406],
        1022: [-14.954894065856934, -103.4649963378906]
      }[r];
      if (!o)
        return;
      const c = o[0], u = [o[1], c], h = [o[1] + n, c];
      return [u, h];
    }
  },
  28: {
    name: "Dream Land N64",
    leftXBoundary: -255,
    rightXBoundary: 255,
    upperYBoundary: 250,
    lowerYBoundary: -123,
    mainPlatformHeight: 0.01,
    sidePlatformHeight: 30.2425,
    topPlatformHeight: 51.4264,
    leftLedgeX: -77.27,
    rightLedgeX: 77.27,
    viewbox: "-310 -310 620 470",
    platforms: [
      ["-61.393, 30.142", "-31.725, 30.142"],
      ["31.704, 30.243", "63.075, 30.243"],
      ["-19.018, 51.425", "19.017, 51.425"]
    ],
    mainStage: [
      "-76.5, -11",
      "-77.25, 0",
      "77.25, 0",
      "76.5, -11",
      "76.5, -11",
      "65.75, -36",
      "-65.75, -36",
      "-76.5, -11"
    ],
    blastZones: [
      [-255, -123],
      [255, 250]
    ],
    getRandallPosition: void 0
  },
  31: {
    name: "Battlefield",
    leftXBoundary: -224,
    rightXBoundary: 224,
    upperYBoundary: 200,
    lowerYBoundary: -108.8,
    mainPlatformHeight: 0,
    sidePlatformHeight: 27.2,
    topPlatformHeight: 54.4,
    leftLedgeX: -68.4,
    rightLedgeX: 68.4,
    viewbox: "-280 -245 560 385",
    mainStage: [
      "-68.4, 0",
      " 68.4, 0",
      "65, -6",
      "36, -19",
      "39, -21",
      "33, -25",
      "30, -29",
      "29, -35",
      "10, -40",
      "10, -30",
      "-10, -30",
      "-10, -40",
      "-29, -35",
      "-30, -29",
      "-33, -25",
      "-39, -21",
      "-36, -19",
      "-65, -6",
      "-68.4, 0"
    ],
    platforms: [
      ["-57.6, 27.2", "-20, 27.2"],
      ["20, 27.2", "57.6, 27.2"],
      ["-18.8, 54.4", "18.8, 54.4"]
    ],
    blastZones: [
      [-224, -108.8],
      [224, 200]
    ],
    getRandallPosition: void 0
  },
  32: {
    name: "Final Destination",
    // no side/top
    leftXBoundary: -246,
    rightXBoundary: 246,
    upperYBoundary: 188,
    lowerYBoundary: -140,
    mainPlatformHeight: 0,
    leftLedgeX: -85.5606,
    rightLedgeX: 85.5606,
    viewbox: "-300 -230 600 405",
    platforms: [],
    mainStage: [
      "-85.6, 0",
      "85.6, 0",
      "85.6, -10",
      "65, -20",
      "65, -30",
      "60, -47",
      "50, -55",
      "45, -56",
      "-45, -56",
      "-50, -55",
      "-60, -47",
      "-65, -30",
      "-65, -20",
      "-85.6, -10",
      "-85.6, 0"
    ],
    blastZones: [
      [-246, -140],
      [246, 188]
    ],
    getRandallPosition: void 0
  }
};
var An = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, Ei = { exports: {} };
/**
 * @license
 * Lodash <https://lodash.com/>
 * Copyright OpenJS Foundation and other contributors <https://openjsf.org/>
 * Released under MIT license <https://lodash.com/license>
 * Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
 * Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
 */
Ei.exports;
(function(a, r) {
  (function() {
    var n, o = "4.17.21", c = 200, u = "Unsupported core-js use. Try https://npms.io/search?q=ponyfill.", h = "Expected a function", p = "Invalid `variable` option passed into `_.template`", w = "__lodash_hash_undefined__", g = 500, A = "__lodash_placeholder__", L = 1, y = 2, _ = 4, v = 1, C = 2, E = 1, I = 2, Q = 4, X = 8, Te = 16, O = 32, ue = 64, j = 128, ie = 256, ge = 512, H = 30, K = "...", q = 800, ut = 16, Ee = 1, Ie = 2, se = 3, ft = 1 / 0, pt = 9007199254740991, St = 17976931348623157e292, aa = 0 / 0, $e = 4294967295, nr = $e - 1, sa = $e >>> 1, kr = [
      ["ary", j],
      ["bind", E],
      ["bindKey", I],
      ["curry", X],
      ["curryRight", Te],
      ["flip", ge],
      ["partial", O],
      ["partialRight", ue],
      ["rearg", ie]
    ], nt = "[object Arguments]", mt = "[object Array]", ka = "[object AsyncFunction]", Ht = "[object Boolean]", Yt = "[object Date]", pa = "[object DOMException]", Sa = "[object Error]", ra = "[object Function]", wa = "[object GeneratorFunction]", Lt = "[object Map]", ir = "[object Number]", Pa = "[object Null]", Zt = "[object Object]", or = "[object Promise]", tn = "[object Proxy]", lr = "[object RegExp]", it = "[object Set]", cr = "[object String]", _r = "[object Symbol]", Gi = "[object Undefined]", ur = "[object WeakMap]", Z = "[object WeakSet]", x = "[object ArrayBuffer]", ne = "[object DataView]", Be = "[object Float32Array]", G = "[object Float64Array]", oe = "[object Int8Array]", _e = "[object Int16Array]", be = "[object Int32Array]", tt = "[object Uint8Array]", Ye = "[object Uint8ClampedArray]", Ke = "[object Uint16Array]", Ve = "[object Uint32Array]", wt = /\b__p \+= '';/g, na = /\b(__p \+=) '' \+/g, _a = /(__e\(.*?\)|\b__t\)) \+\n'';/g, Tt = /&(?:amp|lt|gt|quot|#39);/g, da = /[&<>"']/g, Fr = RegExp(Tt.source), yt = RegExp(da.source), Wn = /<%-([\s\S]+?)%>/g, Cr = /<%([\s\S]+?)%>/g, vr = /<%=([\s\S]+?)%>/g, Br = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, Fa = /^\w*$/, Ca = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, Ga = /[\\^$.*+?()[\]{}|]/g, Hn = RegExp(Ga.source), br = /^\s+/, Mn = /\s/, ss = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, ps = /\{\n\/\* \[wrapped with (.+)\] \*/, Ss = /,? & /, ws = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, ds = /[()=,{}\[\]\/\s]/, gs = /\\(\\)?/g, As = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, Cl = /\w*$/, ms = /^[-+]0x[0-9a-f]+$/i, Ls = /^0b[01]+$/i, Ts = /^\[object .+?Constructor\]$/, ys = /^0o[0-7]+$/i, Ds = /^(?:0|[1-9]\d*)$/, ks = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, En = /($^)/, _s = /['\n\r\u2028\u2029\\]/g, In = "\\ud800-\\udfff", Fs = "\\u0300-\\u036f", Cs = "\\ufe20-\\ufe2f", vs = "\\u20d0-\\u20ff", vl = Fs + Cs + vs, Bl = "\\u2700-\\u27bf", bl = "a-z\\xdf-\\xf6\\xf8-\\xff", Bs = "\\xac\\xb1\\xd7\\xf7", bs = "\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf", Ws = "\\u2000-\\u206f", Hs = " \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", Wl = "A-Z\\xc0-\\xd6\\xd8-\\xde", Hl = "\\ufe0e\\ufe0f", Ml = Bs + bs + Ws + Hs, Ui = "['’]", Ms = "[" + In + "]", El = "[" + Ml + "]", Rn = "[" + vl + "]", Il = "\\d+", Es = "[" + Bl + "]", Rl = "[" + bl + "]", Kl = "[^" + In + Ml + Il + Bl + bl + Wl + "]", xi = "\\ud83c[\\udffb-\\udfff]", Is = "(?:" + Rn + "|" + xi + ")", Nl = "[^" + In + "]", Yi = "(?:\\ud83c[\\udde6-\\uddff]){2}", Zi = "[\\ud800-\\udbff][\\udc00-\\udfff]", Wr = "[" + Wl + "]", Ol = "\\u200d", Pl = "(?:" + Rl + "|" + Kl + ")", Rs = "(?:" + Wr + "|" + Kl + ")", Gl = "(?:" + Ui + "(?:d|ll|m|re|s|t|ve))?", Ul = "(?:" + Ui + "(?:D|LL|M|RE|S|T|VE))?", xl = Is + "?", Yl = "[" + Hl + "]?", Ks = "(?:" + Ol + "(?:" + [Nl, Yi, Zi].join("|") + ")" + Yl + xl + ")*", Ns = "\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])", Os = "\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])", Zl = Yl + xl + Ks, Ps = "(?:" + [Es, Yi, Zi].join("|") + ")" + Zl, Gs = "(?:" + [Nl + Rn + "?", Rn, Yi, Zi, Ms].join("|") + ")", Us = RegExp(Ui, "g"), xs = RegExp(Rn, "g"), zi = RegExp(xi + "(?=" + xi + ")|" + Gs + Zl, "g"), Ys = RegExp([
      Wr + "?" + Rl + "+" + Gl + "(?=" + [El, Wr, "$"].join("|") + ")",
      Rs + "+" + Ul + "(?=" + [El, Wr + Pl, "$"].join("|") + ")",
      Wr + "?" + Pl + "+" + Gl,
      Wr + "+" + Ul,
      Os,
      Ns,
      Il,
      Ps
    ].join("|"), "g"), Zs = RegExp("[" + Ol + In + vl + Hl + "]"), zs = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, Js = [
      "Array",
      "Buffer",
      "DataView",
      "Date",
      "Error",
      "Float32Array",
      "Float64Array",
      "Function",
      "Int8Array",
      "Int16Array",
      "Int32Array",
      "Map",
      "Math",
      "Object",
      "Promise",
      "RegExp",
      "Set",
      "String",
      "Symbol",
      "TypeError",
      "Uint8Array",
      "Uint8ClampedArray",
      "Uint16Array",
      "Uint32Array",
      "WeakMap",
      "_",
      "clearTimeout",
      "isFinite",
      "parseInt",
      "setTimeout"
    ], Qs = -1, Ne = {};
    Ne[Be] = Ne[G] = Ne[oe] = Ne[_e] = Ne[be] = Ne[tt] = Ne[Ye] = Ne[Ke] = Ne[Ve] = !0, Ne[nt] = Ne[mt] = Ne[x] = Ne[Ht] = Ne[ne] = Ne[Yt] = Ne[Sa] = Ne[ra] = Ne[Lt] = Ne[ir] = Ne[Zt] = Ne[lr] = Ne[it] = Ne[cr] = Ne[ur] = !1;
    var Re = {};
    Re[nt] = Re[mt] = Re[x] = Re[ne] = Re[Ht] = Re[Yt] = Re[Be] = Re[G] = Re[oe] = Re[_e] = Re[be] = Re[Lt] = Re[ir] = Re[Zt] = Re[lr] = Re[it] = Re[cr] = Re[_r] = Re[tt] = Re[Ye] = Re[Ke] = Re[Ve] = !0, Re[Sa] = Re[ra] = Re[ur] = !1;
    var qs = {
      // Latin-1 Supplement block.
      À: "A",
      Á: "A",
      Â: "A",
      Ã: "A",
      Ä: "A",
      Å: "A",
      à: "a",
      á: "a",
      â: "a",
      ã: "a",
      ä: "a",
      å: "a",
      Ç: "C",
      ç: "c",
      Ð: "D",
      ð: "d",
      È: "E",
      É: "E",
      Ê: "E",
      Ë: "E",
      è: "e",
      é: "e",
      ê: "e",
      ë: "e",
      Ì: "I",
      Í: "I",
      Î: "I",
      Ï: "I",
      ì: "i",
      í: "i",
      î: "i",
      ï: "i",
      Ñ: "N",
      ñ: "n",
      Ò: "O",
      Ó: "O",
      Ô: "O",
      Õ: "O",
      Ö: "O",
      Ø: "O",
      ò: "o",
      ó: "o",
      ô: "o",
      õ: "o",
      ö: "o",
      ø: "o",
      Ù: "U",
      Ú: "U",
      Û: "U",
      Ü: "U",
      ù: "u",
      ú: "u",
      û: "u",
      ü: "u",
      Ý: "Y",
      ý: "y",
      ÿ: "y",
      Æ: "Ae",
      æ: "ae",
      Þ: "Th",
      þ: "th",
      ß: "ss",
      // Latin Extended-A block.
      Ā: "A",
      Ă: "A",
      Ą: "A",
      ā: "a",
      ă: "a",
      ą: "a",
      Ć: "C",
      Ĉ: "C",
      Ċ: "C",
      Č: "C",
      ć: "c",
      ĉ: "c",
      ċ: "c",
      č: "c",
      Ď: "D",
      Đ: "D",
      ď: "d",
      đ: "d",
      Ē: "E",
      Ĕ: "E",
      Ė: "E",
      Ę: "E",
      Ě: "E",
      ē: "e",
      ĕ: "e",
      ė: "e",
      ę: "e",
      ě: "e",
      Ĝ: "G",
      Ğ: "G",
      Ġ: "G",
      Ģ: "G",
      ĝ: "g",
      ğ: "g",
      ġ: "g",
      ģ: "g",
      Ĥ: "H",
      Ħ: "H",
      ĥ: "h",
      ħ: "h",
      Ĩ: "I",
      Ī: "I",
      Ĭ: "I",
      Į: "I",
      İ: "I",
      ĩ: "i",
      ī: "i",
      ĭ: "i",
      į: "i",
      ı: "i",
      Ĵ: "J",
      ĵ: "j",
      Ķ: "K",
      ķ: "k",
      ĸ: "k",
      Ĺ: "L",
      Ļ: "L",
      Ľ: "L",
      Ŀ: "L",
      Ł: "L",
      ĺ: "l",
      ļ: "l",
      ľ: "l",
      ŀ: "l",
      ł: "l",
      Ń: "N",
      Ņ: "N",
      Ň: "N",
      Ŋ: "N",
      ń: "n",
      ņ: "n",
      ň: "n",
      ŋ: "n",
      Ō: "O",
      Ŏ: "O",
      Ő: "O",
      ō: "o",
      ŏ: "o",
      ő: "o",
      Ŕ: "R",
      Ŗ: "R",
      Ř: "R",
      ŕ: "r",
      ŗ: "r",
      ř: "r",
      Ś: "S",
      Ŝ: "S",
      Ş: "S",
      Š: "S",
      ś: "s",
      ŝ: "s",
      ş: "s",
      š: "s",
      Ţ: "T",
      Ť: "T",
      Ŧ: "T",
      ţ: "t",
      ť: "t",
      ŧ: "t",
      Ũ: "U",
      Ū: "U",
      Ŭ: "U",
      Ů: "U",
      Ű: "U",
      Ų: "U",
      ũ: "u",
      ū: "u",
      ŭ: "u",
      ů: "u",
      ű: "u",
      ų: "u",
      Ŵ: "W",
      ŵ: "w",
      Ŷ: "Y",
      ŷ: "y",
      Ÿ: "Y",
      Ź: "Z",
      Ż: "Z",
      Ž: "Z",
      ź: "z",
      ż: "z",
      ž: "z",
      Ĳ: "IJ",
      ĳ: "ij",
      Œ: "Oe",
      œ: "oe",
      ŉ: "'n",
      ſ: "s"
    }, Xs = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }, $s = {
      "&amp;": "&",
      "&lt;": "<",
      "&gt;": ">",
      "&quot;": '"',
      "&#39;": "'"
    }, Vs = {
      "\\": "\\",
      "'": "'",
      "\n": "n",
      "\r": "r",
      "\u2028": "u2028",
      "\u2029": "u2029"
    }, js = parseFloat, ep = parseInt, zl = typeof An == "object" && An && An.Object === Object && An, tp = typeof self == "object" && self && self.Object === Object && self, ot = zl || tp || Function("return this")(), Ji = r && !r.nodeType && r, fr = Ji && !0 && a && !a.nodeType && a, Jl = fr && fr.exports === Ji, Qi = Jl && zl.process, zt = function() {
      try {
        var D = fr && fr.require && fr.require("util").types;
        return D || Qi && Qi.binding && Qi.binding("util");
      } catch {
      }
    }(), Ql = zt && zt.isArrayBuffer, ql = zt && zt.isDate, Xl = zt && zt.isMap, $l = zt && zt.isRegExp, Vl = zt && zt.isSet, jl = zt && zt.isTypedArray;
    function Mt(D, b, F) {
      switch (F.length) {
        case 0:
          return D.call(b);
        case 1:
          return D.call(b, F[0]);
        case 2:
          return D.call(b, F[0], F[1]);
        case 3:
          return D.call(b, F[0], F[1], F[2]);
      }
      return D.apply(b, F);
    }
    function ap(D, b, F, U) {
      for (var fe = -1, Fe = D == null ? 0 : D.length; ++fe < Fe; ) {
        var je = D[fe];
        b(U, je, F(je), D);
      }
      return U;
    }
    function Jt(D, b) {
      for (var F = -1, U = D == null ? 0 : D.length; ++F < U && b(D[F], F, D) !== !1; )
        ;
      return D;
    }
    function rp(D, b) {
      for (var F = D == null ? 0 : D.length; F-- && b(D[F], F, D) !== !1; )
        ;
      return D;
    }
    function ec(D, b) {
      for (var F = -1, U = D == null ? 0 : D.length; ++F < U; )
        if (!b(D[F], F, D))
          return !1;
      return !0;
    }
    function Ua(D, b) {
      for (var F = -1, U = D == null ? 0 : D.length, fe = 0, Fe = []; ++F < U; ) {
        var je = D[F];
        b(je, F, D) && (Fe[fe++] = je);
      }
      return Fe;
    }
    function Kn(D, b) {
      var F = D == null ? 0 : D.length;
      return !!F && Hr(D, b, 0) > -1;
    }
    function qi(D, b, F) {
      for (var U = -1, fe = D == null ? 0 : D.length; ++U < fe; )
        if (F(b, D[U]))
          return !0;
      return !1;
    }
    function Pe(D, b) {
      for (var F = -1, U = D == null ? 0 : D.length, fe = Array(U); ++F < U; )
        fe[F] = b(D[F], F, D);
      return fe;
    }
    function xa(D, b) {
      for (var F = -1, U = b.length, fe = D.length; ++F < U; )
        D[fe + F] = b[F];
      return D;
    }
    function Xi(D, b, F, U) {
      var fe = -1, Fe = D == null ? 0 : D.length;
      for (U && Fe && (F = D[++fe]); ++fe < Fe; )
        F = b(F, D[fe], fe, D);
      return F;
    }
    function np(D, b, F, U) {
      var fe = D == null ? 0 : D.length;
      for (U && fe && (F = D[--fe]); fe--; )
        F = b(F, D[fe], fe, D);
      return F;
    }
    function $i(D, b) {
      for (var F = -1, U = D == null ? 0 : D.length; ++F < U; )
        if (b(D[F], F, D))
          return !0;
      return !1;
    }
    var ip = Vi("length");
    function op(D) {
      return D.split("");
    }
    function lp(D) {
      return D.match(ws) || [];
    }
    function tc(D, b, F) {
      var U;
      return F(D, function(fe, Fe, je) {
        if (b(fe, Fe, je))
          return U = Fe, !1;
      }), U;
    }
    function Nn(D, b, F, U) {
      for (var fe = D.length, Fe = F + (U ? 1 : -1); U ? Fe-- : ++Fe < fe; )
        if (b(D[Fe], Fe, D))
          return Fe;
      return -1;
    }
    function Hr(D, b, F) {
      return b === b ? mp(D, b, F) : Nn(D, ac, F);
    }
    function cp(D, b, F, U) {
      for (var fe = F - 1, Fe = D.length; ++fe < Fe; )
        if (U(D[fe], b))
          return fe;
      return -1;
    }
    function ac(D) {
      return D !== D;
    }
    function rc(D, b) {
      var F = D == null ? 0 : D.length;
      return F ? eo(D, b) / F : aa;
    }
    function Vi(D) {
      return function(b) {
        return b == null ? n : b[D];
      };
    }
    function ji(D) {
      return function(b) {
        return D == null ? n : D[b];
      };
    }
    function nc(D, b, F, U, fe) {
      return fe(D, function(Fe, je, He) {
        F = U ? (U = !1, Fe) : b(F, Fe, je, He);
      }), F;
    }
    function up(D, b) {
      var F = D.length;
      for (D.sort(b); F--; )
        D[F] = D[F].value;
      return D;
    }
    function eo(D, b) {
      for (var F, U = -1, fe = D.length; ++U < fe; ) {
        var Fe = b(D[U]);
        Fe !== n && (F = F === n ? Fe : F + Fe);
      }
      return F;
    }
    function to(D, b) {
      for (var F = -1, U = Array(D); ++F < D; )
        U[F] = b(F);
      return U;
    }
    function fp(D, b) {
      return Pe(b, function(F) {
        return [F, D[F]];
      });
    }
    function ic(D) {
      return D && D.slice(0, uc(D) + 1).replace(br, "");
    }
    function Et(D) {
      return function(b) {
        return D(b);
      };
    }
    function ao(D, b) {
      return Pe(b, function(F) {
        return D[F];
      });
    }
    function an(D, b) {
      return D.has(b);
    }
    function oc(D, b) {
      for (var F = -1, U = D.length; ++F < U && Hr(b, D[F], 0) > -1; )
        ;
      return F;
    }
    function lc(D, b) {
      for (var F = D.length; F-- && Hr(b, D[F], 0) > -1; )
        ;
      return F;
    }
    function hp(D, b) {
      for (var F = D.length, U = 0; F--; )
        D[F] === b && ++U;
      return U;
    }
    var sp = ji(qs), pp = ji(Xs);
    function Sp(D) {
      return "\\" + Vs[D];
    }
    function wp(D, b) {
      return D == null ? n : D[b];
    }
    function Mr(D) {
      return Zs.test(D);
    }
    function dp(D) {
      return zs.test(D);
    }
    function gp(D) {
      for (var b, F = []; !(b = D.next()).done; )
        F.push(b.value);
      return F;
    }
    function ro(D) {
      var b = -1, F = Array(D.size);
      return D.forEach(function(U, fe) {
        F[++b] = [fe, U];
      }), F;
    }
    function cc(D, b) {
      return function(F) {
        return D(b(F));
      };
    }
    function Ya(D, b) {
      for (var F = -1, U = D.length, fe = 0, Fe = []; ++F < U; ) {
        var je = D[F];
        (je === b || je === A) && (D[F] = A, Fe[fe++] = F);
      }
      return Fe;
    }
    function On(D) {
      var b = -1, F = Array(D.size);
      return D.forEach(function(U) {
        F[++b] = U;
      }), F;
    }
    function Ap(D) {
      var b = -1, F = Array(D.size);
      return D.forEach(function(U) {
        F[++b] = [U, U];
      }), F;
    }
    function mp(D, b, F) {
      for (var U = F - 1, fe = D.length; ++U < fe; )
        if (D[U] === b)
          return U;
      return -1;
    }
    function Lp(D, b, F) {
      for (var U = F + 1; U--; )
        if (D[U] === b)
          return U;
      return U;
    }
    function Er(D) {
      return Mr(D) ? yp(D) : ip(D);
    }
    function ia(D) {
      return Mr(D) ? Dp(D) : op(D);
    }
    function uc(D) {
      for (var b = D.length; b-- && Mn.test(D.charAt(b)); )
        ;
      return b;
    }
    var Tp = ji($s);
    function yp(D) {
      for (var b = zi.lastIndex = 0; zi.test(D); )
        ++b;
      return b;
    }
    function Dp(D) {
      return D.match(zi) || [];
    }
    function kp(D) {
      return D.match(Ys) || [];
    }
    var _p = function D(b) {
      b = b == null ? ot : Ir.defaults(ot.Object(), b, Ir.pick(ot, Js));
      var F = b.Array, U = b.Date, fe = b.Error, Fe = b.Function, je = b.Math, He = b.Object, no = b.RegExp, Fp = b.String, Qt = b.TypeError, Pn = F.prototype, Cp = Fe.prototype, Rr = He.prototype, Gn = b["__core-js_shared__"], Un = Cp.toString, We = Rr.hasOwnProperty, vp = 0, fc = function() {
        var e = /[^.]+$/.exec(Gn && Gn.keys && Gn.keys.IE_PROTO || "");
        return e ? "Symbol(src)_1." + e : "";
      }(), xn = Rr.toString, Bp = Un.call(He), bp = ot._, Wp = no(
        "^" + Un.call(We).replace(Ga, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
      ), Yn = Jl ? b.Buffer : n, Za = b.Symbol, Zn = b.Uint8Array, hc = Yn ? Yn.allocUnsafe : n, zn = cc(He.getPrototypeOf, He), sc = He.create, pc = Rr.propertyIsEnumerable, Jn = Pn.splice, Sc = Za ? Za.isConcatSpreadable : n, rn = Za ? Za.iterator : n, hr = Za ? Za.toStringTag : n, Qn = function() {
        try {
          var e = dr(He, "defineProperty");
          return e({}, "", {}), e;
        } catch {
        }
      }(), Hp = b.clearTimeout !== ot.clearTimeout && b.clearTimeout, Mp = U && U.now !== ot.Date.now && U.now, Ep = b.setTimeout !== ot.setTimeout && b.setTimeout, qn = je.ceil, Xn = je.floor, io = He.getOwnPropertySymbols, Ip = Yn ? Yn.isBuffer : n, wc = b.isFinite, Rp = Pn.join, Kp = cc(He.keys, He), et = je.max, ht = je.min, Np = U.now, Op = b.parseInt, dc = je.random, Pp = Pn.reverse, oo = dr(b, "DataView"), nn = dr(b, "Map"), lo = dr(b, "Promise"), Kr = dr(b, "Set"), on = dr(b, "WeakMap"), ln = dr(He, "create"), $n = on && new on(), Nr = {}, Gp = gr(oo), Up = gr(nn), xp = gr(lo), Yp = gr(Kr), Zp = gr(on), Vn = Za ? Za.prototype : n, cn = Vn ? Vn.valueOf : n, gc = Vn ? Vn.toString : n;
      function s(e) {
        if (Ze(e) && !he(e) && !(e instanceof Le)) {
          if (e instanceof qt)
            return e;
          if (We.call(e, "__wrapped__"))
            return Au(e);
        }
        return new qt(e);
      }
      var Or = function() {
        function e() {
        }
        return function(t) {
          if (!xe(t))
            return {};
          if (sc)
            return sc(t);
          e.prototype = t;
          var i = new e();
          return e.prototype = n, i;
        };
      }();
      function jn() {
      }
      function qt(e, t) {
        this.__wrapped__ = e, this.__actions__ = [], this.__chain__ = !!t, this.__index__ = 0, this.__values__ = n;
      }
      s.templateSettings = {
        /**
         * Used to detect `data` property values to be HTML-escaped.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        escape: Wn,
        /**
         * Used to detect code to be evaluated.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        evaluate: Cr,
        /**
         * Used to detect `data` property values to inject.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        interpolate: vr,
        /**
         * Used to reference the data object in the template text.
         *
         * @memberOf _.templateSettings
         * @type {string}
         */
        variable: "",
        /**
         * Used to import variables into the compiled template.
         *
         * @memberOf _.templateSettings
         * @type {Object}
         */
        imports: {
          /**
           * A reference to the `lodash` function.
           *
           * @memberOf _.templateSettings.imports
           * @type {Function}
           */
          _: s
        }
      }, s.prototype = jn.prototype, s.prototype.constructor = s, qt.prototype = Or(jn.prototype), qt.prototype.constructor = qt;
      function Le(e) {
        this.__wrapped__ = e, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, this.__iteratees__ = [], this.__takeCount__ = $e, this.__views__ = [];
      }
      function zp() {
        var e = new Le(this.__wrapped__);
        return e.__actions__ = Dt(this.__actions__), e.__dir__ = this.__dir__, e.__filtered__ = this.__filtered__, e.__iteratees__ = Dt(this.__iteratees__), e.__takeCount__ = this.__takeCount__, e.__views__ = Dt(this.__views__), e;
      }
      function Jp() {
        if (this.__filtered__) {
          var e = new Le(this);
          e.__dir__ = -1, e.__filtered__ = !0;
        } else
          e = this.clone(), e.__dir__ *= -1;
        return e;
      }
      function Qp() {
        var e = this.__wrapped__.value(), t = this.__dir__, i = he(e), l = t < 0, f = i ? e.length : 0, S = o0(0, f, this.__views__), d = S.start, T = S.end, k = T - d, W = l ? T : d - 1, M = this.__iteratees__, R = M.length, P = 0, Y = ht(k, this.__takeCount__);
        if (!i || !l && f == k && Y == k)
          return Gc(e, this.__actions__);
        var ee = [];
        e:
          for (; k-- && P < Y; ) {
            W += t;
            for (var Se = -1, te = e[W]; ++Se < R; ) {
              var Ae = M[Se], ye = Ae.iteratee, Kt = Ae.type, At = ye(te);
              if (Kt == Ie)
                te = At;
              else if (!At) {
                if (Kt == Ee)
                  continue e;
                break e;
              }
            }
            ee[P++] = te;
          }
        return ee;
      }
      Le.prototype = Or(jn.prototype), Le.prototype.constructor = Le;
      function sr(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.clear(); ++t < i; ) {
          var l = e[t];
          this.set(l[0], l[1]);
        }
      }
      function qp() {
        this.__data__ = ln ? ln(null) : {}, this.size = 0;
      }
      function Xp(e) {
        var t = this.has(e) && delete this.__data__[e];
        return this.size -= t ? 1 : 0, t;
      }
      function $p(e) {
        var t = this.__data__;
        if (ln) {
          var i = t[e];
          return i === w ? n : i;
        }
        return We.call(t, e) ? t[e] : n;
      }
      function Vp(e) {
        var t = this.__data__;
        return ln ? t[e] !== n : We.call(t, e);
      }
      function jp(e, t) {
        var i = this.__data__;
        return this.size += this.has(e) ? 0 : 1, i[e] = ln && t === n ? w : t, this;
      }
      sr.prototype.clear = qp, sr.prototype.delete = Xp, sr.prototype.get = $p, sr.prototype.has = Vp, sr.prototype.set = jp;
      function va(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.clear(); ++t < i; ) {
          var l = e[t];
          this.set(l[0], l[1]);
        }
      }
      function eS() {
        this.__data__ = [], this.size = 0;
      }
      function tS(e) {
        var t = this.__data__, i = ei(t, e);
        if (i < 0)
          return !1;
        var l = t.length - 1;
        return i == l ? t.pop() : Jn.call(t, i, 1), --this.size, !0;
      }
      function aS(e) {
        var t = this.__data__, i = ei(t, e);
        return i < 0 ? n : t[i][1];
      }
      function rS(e) {
        return ei(this.__data__, e) > -1;
      }
      function nS(e, t) {
        var i = this.__data__, l = ei(i, e);
        return l < 0 ? (++this.size, i.push([e, t])) : i[l][1] = t, this;
      }
      va.prototype.clear = eS, va.prototype.delete = tS, va.prototype.get = aS, va.prototype.has = rS, va.prototype.set = nS;
      function Ba(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.clear(); ++t < i; ) {
          var l = e[t];
          this.set(l[0], l[1]);
        }
      }
      function iS() {
        this.size = 0, this.__data__ = {
          hash: new sr(),
          map: new (nn || va)(),
          string: new sr()
        };
      }
      function oS(e) {
        var t = si(this, e).delete(e);
        return this.size -= t ? 1 : 0, t;
      }
      function lS(e) {
        return si(this, e).get(e);
      }
      function cS(e) {
        return si(this, e).has(e);
      }
      function uS(e, t) {
        var i = si(this, e), l = i.size;
        return i.set(e, t), this.size += i.size == l ? 0 : 1, this;
      }
      Ba.prototype.clear = iS, Ba.prototype.delete = oS, Ba.prototype.get = lS, Ba.prototype.has = cS, Ba.prototype.set = uS;
      function pr(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.__data__ = new Ba(); ++t < i; )
          this.add(e[t]);
      }
      function fS(e) {
        return this.__data__.set(e, w), this;
      }
      function hS(e) {
        return this.__data__.has(e);
      }
      pr.prototype.add = pr.prototype.push = fS, pr.prototype.has = hS;
      function oa(e) {
        var t = this.__data__ = new va(e);
        this.size = t.size;
      }
      function sS() {
        this.__data__ = new va(), this.size = 0;
      }
      function pS(e) {
        var t = this.__data__, i = t.delete(e);
        return this.size = t.size, i;
      }
      function SS(e) {
        return this.__data__.get(e);
      }
      function wS(e) {
        return this.__data__.has(e);
      }
      function dS(e, t) {
        var i = this.__data__;
        if (i instanceof va) {
          var l = i.__data__;
          if (!nn || l.length < c - 1)
            return l.push([e, t]), this.size = ++i.size, this;
          i = this.__data__ = new Ba(l);
        }
        return i.set(e, t), this.size = i.size, this;
      }
      oa.prototype.clear = sS, oa.prototype.delete = pS, oa.prototype.get = SS, oa.prototype.has = wS, oa.prototype.set = dS;
      function Ac(e, t) {
        var i = he(e), l = !i && Ar(e), f = !i && !l && Xa(e), S = !i && !l && !f && xr(e), d = i || l || f || S, T = d ? to(e.length, Fp) : [], k = T.length;
        for (var W in e)
          (t || We.call(e, W)) && !(d && // Safari 9 has enumerable `arguments.length` in strict mode.
          (W == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
          f && (W == "offset" || W == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
          S && (W == "buffer" || W == "byteLength" || W == "byteOffset") || // Skip index properties.
          Ma(W, k))) && T.push(W);
        return T;
      }
      function mc(e) {
        var t = e.length;
        return t ? e[mo(0, t - 1)] : n;
      }
      function gS(e, t) {
        return pi(Dt(e), Sr(t, 0, e.length));
      }
      function AS(e) {
        return pi(Dt(e));
      }
      function co(e, t, i) {
        (i !== n && !la(e[t], i) || i === n && !(t in e)) && ba(e, t, i);
      }
      function un(e, t, i) {
        var l = e[t];
        (!(We.call(e, t) && la(l, i)) || i === n && !(t in e)) && ba(e, t, i);
      }
      function ei(e, t) {
        for (var i = e.length; i--; )
          if (la(e[i][0], t))
            return i;
        return -1;
      }
      function mS(e, t, i, l) {
        return za(e, function(f, S, d) {
          t(l, f, i(f), d);
        }), l;
      }
      function Lc(e, t) {
        return e && Aa(t, at(t), e);
      }
      function LS(e, t) {
        return e && Aa(t, _t(t), e);
      }
      function ba(e, t, i) {
        t == "__proto__" && Qn ? Qn(e, t, {
          configurable: !0,
          enumerable: !0,
          value: i,
          writable: !0
        }) : e[t] = i;
      }
      function uo(e, t) {
        for (var i = -1, l = t.length, f = F(l), S = e == null; ++i < l; )
          f[i] = S ? n : Yo(e, t[i]);
        return f;
      }
      function Sr(e, t, i) {
        return e === e && (i !== n && (e = e <= i ? e : i), t !== n && (e = e >= t ? e : t)), e;
      }
      function Xt(e, t, i, l, f, S) {
        var d, T = t & L, k = t & y, W = t & _;
        if (i && (d = f ? i(e, l, f, S) : i(e)), d !== n)
          return d;
        if (!xe(e))
          return e;
        var M = he(e);
        if (M) {
          if (d = c0(e), !T)
            return Dt(e, d);
        } else {
          var R = st(e), P = R == ra || R == wa;
          if (Xa(e))
            return Yc(e, T);
          if (R == Zt || R == nt || P && !f) {
            if (d = k || P ? {} : uu(e), !T)
              return k ? $S(e, LS(d, e)) : XS(e, Lc(d, e));
          } else {
            if (!Re[R])
              return f ? e : {};
            d = u0(e, R, T);
          }
        }
        S || (S = new oa());
        var Y = S.get(e);
        if (Y)
          return Y;
        S.set(e, d), Nu(e) ? e.forEach(function(te) {
          d.add(Xt(te, t, i, te, e, S));
        }) : Ru(e) && e.forEach(function(te, Ae) {
          d.set(Ae, Xt(te, t, i, Ae, e, S));
        });
        var ee = W ? k ? bo : Bo : k ? _t : at, Se = M ? n : ee(e);
        return Jt(Se || e, function(te, Ae) {
          Se && (Ae = te, te = e[Ae]), un(d, Ae, Xt(te, t, i, Ae, e, S));
        }), d;
      }
      function TS(e) {
        var t = at(e);
        return function(i) {
          return Tc(i, e, t);
        };
      }
      function Tc(e, t, i) {
        var l = i.length;
        if (e == null)
          return !l;
        for (e = He(e); l--; ) {
          var f = i[l], S = t[f], d = e[f];
          if (d === n && !(f in e) || !S(d))
            return !1;
        }
        return !0;
      }
      function yc(e, t, i) {
        if (typeof e != "function")
          throw new Qt(h);
        return dn(function() {
          e.apply(n, i);
        }, t);
      }
      function fn(e, t, i, l) {
        var f = -1, S = Kn, d = !0, T = e.length, k = [], W = t.length;
        if (!T)
          return k;
        i && (t = Pe(t, Et(i))), l ? (S = qi, d = !1) : t.length >= c && (S = an, d = !1, t = new pr(t));
        e:
          for (; ++f < T; ) {
            var M = e[f], R = i == null ? M : i(M);
            if (M = l || M !== 0 ? M : 0, d && R === R) {
              for (var P = W; P--; )
                if (t[P] === R)
                  continue e;
              k.push(M);
            } else
              S(t, R, l) || k.push(M);
          }
        return k;
      }
      var za = qc(ga), Dc = qc(ho, !0);
      function yS(e, t) {
        var i = !0;
        return za(e, function(l, f, S) {
          return i = !!t(l, f, S), i;
        }), i;
      }
      function ti(e, t, i) {
        for (var l = -1, f = e.length; ++l < f; ) {
          var S = e[l], d = t(S);
          if (d != null && (T === n ? d === d && !Rt(d) : i(d, T)))
            var T = d, k = S;
        }
        return k;
      }
      function DS(e, t, i, l) {
        var f = e.length;
        for (i = pe(i), i < 0 && (i = -i > f ? 0 : f + i), l = l === n || l > f ? f : pe(l), l < 0 && (l += f), l = i > l ? 0 : Pu(l); i < l; )
          e[i++] = t;
        return e;
      }
      function kc(e, t) {
        var i = [];
        return za(e, function(l, f, S) {
          t(l, f, S) && i.push(l);
        }), i;
      }
      function lt(e, t, i, l, f) {
        var S = -1, d = e.length;
        for (i || (i = h0), f || (f = []); ++S < d; ) {
          var T = e[S];
          t > 0 && i(T) ? t > 1 ? lt(T, t - 1, i, l, f) : xa(f, T) : l || (f[f.length] = T);
        }
        return f;
      }
      var fo = Xc(), _c = Xc(!0);
      function ga(e, t) {
        return e && fo(e, t, at);
      }
      function ho(e, t) {
        return e && _c(e, t, at);
      }
      function ai(e, t) {
        return Ua(t, function(i) {
          return Ea(e[i]);
        });
      }
      function wr(e, t) {
        t = Qa(t, e);
        for (var i = 0, l = t.length; e != null && i < l; )
          e = e[ma(t[i++])];
        return i && i == l ? e : n;
      }
      function Fc(e, t, i) {
        var l = t(e);
        return he(e) ? l : xa(l, i(e));
      }
      function dt(e) {
        return e == null ? e === n ? Gi : Pa : hr && hr in He(e) ? i0(e) : A0(e);
      }
      function so(e, t) {
        return e > t;
      }
      function kS(e, t) {
        return e != null && We.call(e, t);
      }
      function _S(e, t) {
        return e != null && t in He(e);
      }
      function FS(e, t, i) {
        return e >= ht(t, i) && e < et(t, i);
      }
      function po(e, t, i) {
        for (var l = i ? qi : Kn, f = e[0].length, S = e.length, d = S, T = F(S), k = 1 / 0, W = []; d--; ) {
          var M = e[d];
          d && t && (M = Pe(M, Et(t))), k = ht(M.length, k), T[d] = !i && (t || f >= 120 && M.length >= 120) ? new pr(d && M) : n;
        }
        M = e[0];
        var R = -1, P = T[0];
        e:
          for (; ++R < f && W.length < k; ) {
            var Y = M[R], ee = t ? t(Y) : Y;
            if (Y = i || Y !== 0 ? Y : 0, !(P ? an(P, ee) : l(W, ee, i))) {
              for (d = S; --d; ) {
                var Se = T[d];
                if (!(Se ? an(Se, ee) : l(e[d], ee, i)))
                  continue e;
              }
              P && P.push(ee), W.push(Y);
            }
          }
        return W;
      }
      function CS(e, t, i, l) {
        return ga(e, function(f, S, d) {
          t(l, i(f), S, d);
        }), l;
      }
      function hn(e, t, i) {
        t = Qa(t, e), e = pu(e, t);
        var l = e == null ? e : e[ma(Vt(t))];
        return l == null ? n : Mt(l, e, i);
      }
      function Cc(e) {
        return Ze(e) && dt(e) == nt;
      }
      function vS(e) {
        return Ze(e) && dt(e) == x;
      }
      function BS(e) {
        return Ze(e) && dt(e) == Yt;
      }
      function sn(e, t, i, l, f) {
        return e === t ? !0 : e == null || t == null || !Ze(e) && !Ze(t) ? e !== e && t !== t : bS(e, t, i, l, sn, f);
      }
      function bS(e, t, i, l, f, S) {
        var d = he(e), T = he(t), k = d ? mt : st(e), W = T ? mt : st(t);
        k = k == nt ? Zt : k, W = W == nt ? Zt : W;
        var M = k == Zt, R = W == Zt, P = k == W;
        if (P && Xa(e)) {
          if (!Xa(t))
            return !1;
          d = !0, M = !1;
        }
        if (P && !M)
          return S || (S = new oa()), d || xr(e) ? ou(e, t, i, l, f, S) : r0(e, t, k, i, l, f, S);
        if (!(i & v)) {
          var Y = M && We.call(e, "__wrapped__"), ee = R && We.call(t, "__wrapped__");
          if (Y || ee) {
            var Se = Y ? e.value() : e, te = ee ? t.value() : t;
            return S || (S = new oa()), f(Se, te, i, l, S);
          }
        }
        return P ? (S || (S = new oa()), n0(e, t, i, l, f, S)) : !1;
      }
      function WS(e) {
        return Ze(e) && st(e) == Lt;
      }
      function So(e, t, i, l) {
        var f = i.length, S = f, d = !l;
        if (e == null)
          return !S;
        for (e = He(e); f--; ) {
          var T = i[f];
          if (d && T[2] ? T[1] !== e[T[0]] : !(T[0] in e))
            return !1;
        }
        for (; ++f < S; ) {
          T = i[f];
          var k = T[0], W = e[k], M = T[1];
          if (d && T[2]) {
            if (W === n && !(k in e))
              return !1;
          } else {
            var R = new oa();
            if (l)
              var P = l(W, M, k, e, t, R);
            if (!(P === n ? sn(M, W, v | C, l, R) : P))
              return !1;
          }
        }
        return !0;
      }
      function vc(e) {
        if (!xe(e) || p0(e))
          return !1;
        var t = Ea(e) ? Wp : Ts;
        return t.test(gr(e));
      }
      function HS(e) {
        return Ze(e) && dt(e) == lr;
      }
      function MS(e) {
        return Ze(e) && st(e) == it;
      }
      function ES(e) {
        return Ze(e) && mi(e.length) && !!Ne[dt(e)];
      }
      function Bc(e) {
        return typeof e == "function" ? e : e == null ? Ft : typeof e == "object" ? he(e) ? Hc(e[0], e[1]) : Wc(e) : $u(e);
      }
      function wo(e) {
        if (!wn(e))
          return Kp(e);
        var t = [];
        for (var i in He(e))
          We.call(e, i) && i != "constructor" && t.push(i);
        return t;
      }
      function IS(e) {
        if (!xe(e))
          return g0(e);
        var t = wn(e), i = [];
        for (var l in e)
          l == "constructor" && (t || !We.call(e, l)) || i.push(l);
        return i;
      }
      function go(e, t) {
        return e < t;
      }
      function bc(e, t) {
        var i = -1, l = kt(e) ? F(e.length) : [];
        return za(e, function(f, S, d) {
          l[++i] = t(f, S, d);
        }), l;
      }
      function Wc(e) {
        var t = Ho(e);
        return t.length == 1 && t[0][2] ? hu(t[0][0], t[0][1]) : function(i) {
          return i === e || So(i, e, t);
        };
      }
      function Hc(e, t) {
        return Eo(e) && fu(t) ? hu(ma(e), t) : function(i) {
          var l = Yo(i, e);
          return l === n && l === t ? Zo(i, e) : sn(t, l, v | C);
        };
      }
      function ri(e, t, i, l, f) {
        e !== t && fo(t, function(S, d) {
          if (f || (f = new oa()), xe(S))
            RS(e, t, d, i, ri, l, f);
          else {
            var T = l ? l(Ro(e, d), S, d + "", e, t, f) : n;
            T === n && (T = S), co(e, d, T);
          }
        }, _t);
      }
      function RS(e, t, i, l, f, S, d) {
        var T = Ro(e, i), k = Ro(t, i), W = d.get(k);
        if (W) {
          co(e, i, W);
          return;
        }
        var M = S ? S(T, k, i + "", e, t, d) : n, R = M === n;
        if (R) {
          var P = he(k), Y = !P && Xa(k), ee = !P && !Y && xr(k);
          M = k, P || Y || ee ? he(T) ? M = T : Je(T) ? M = Dt(T) : Y ? (R = !1, M = Yc(k, !0)) : ee ? (R = !1, M = Zc(k, !0)) : M = [] : gn(k) || Ar(k) ? (M = T, Ar(T) ? M = Gu(T) : (!xe(T) || Ea(T)) && (M = uu(k))) : R = !1;
        }
        R && (d.set(k, M), f(M, k, l, S, d), d.delete(k)), co(e, i, M);
      }
      function Mc(e, t) {
        var i = e.length;
        if (i)
          return t += t < 0 ? i : 0, Ma(t, i) ? e[t] : n;
      }
      function Ec(e, t, i) {
        t.length ? t = Pe(t, function(S) {
          return he(S) ? function(d) {
            return wr(d, S.length === 1 ? S[0] : S);
          } : S;
        }) : t = [Ft];
        var l = -1;
        t = Pe(t, Et($()));
        var f = bc(e, function(S, d, T) {
          var k = Pe(t, function(W) {
            return W(S);
          });
          return { criteria: k, index: ++l, value: S };
        });
        return up(f, function(S, d) {
          return qS(S, d, i);
        });
      }
      function KS(e, t) {
        return Ic(e, t, function(i, l) {
          return Zo(e, l);
        });
      }
      function Ic(e, t, i) {
        for (var l = -1, f = t.length, S = {}; ++l < f; ) {
          var d = t[l], T = wr(e, d);
          i(T, d) && pn(S, Qa(d, e), T);
        }
        return S;
      }
      function NS(e) {
        return function(t) {
          return wr(t, e);
        };
      }
      function Ao(e, t, i, l) {
        var f = l ? cp : Hr, S = -1, d = t.length, T = e;
        for (e === t && (t = Dt(t)), i && (T = Pe(e, Et(i))); ++S < d; )
          for (var k = 0, W = t[S], M = i ? i(W) : W; (k = f(T, M, k, l)) > -1; )
            T !== e && Jn.call(T, k, 1), Jn.call(e, k, 1);
        return e;
      }
      function Rc(e, t) {
        for (var i = e ? t.length : 0, l = i - 1; i--; ) {
          var f = t[i];
          if (i == l || f !== S) {
            var S = f;
            Ma(f) ? Jn.call(e, f, 1) : yo(e, f);
          }
        }
        return e;
      }
      function mo(e, t) {
        return e + Xn(dc() * (t - e + 1));
      }
      function OS(e, t, i, l) {
        for (var f = -1, S = et(qn((t - e) / (i || 1)), 0), d = F(S); S--; )
          d[l ? S : ++f] = e, e += i;
        return d;
      }
      function Lo(e, t) {
        var i = "";
        if (!e || t < 1 || t > pt)
          return i;
        do
          t % 2 && (i += e), t = Xn(t / 2), t && (e += e);
        while (t);
        return i;
      }
      function we(e, t) {
        return Ko(su(e, t, Ft), e + "");
      }
      function PS(e) {
        return mc(Yr(e));
      }
      function GS(e, t) {
        var i = Yr(e);
        return pi(i, Sr(t, 0, i.length));
      }
      function pn(e, t, i, l) {
        if (!xe(e))
          return e;
        t = Qa(t, e);
        for (var f = -1, S = t.length, d = S - 1, T = e; T != null && ++f < S; ) {
          var k = ma(t[f]), W = i;
          if (k === "__proto__" || k === "constructor" || k === "prototype")
            return e;
          if (f != d) {
            var M = T[k];
            W = l ? l(M, k, T) : n, W === n && (W = xe(M) ? M : Ma(t[f + 1]) ? [] : {});
          }
          un(T, k, W), T = T[k];
        }
        return e;
      }
      var Kc = $n ? function(e, t) {
        return $n.set(e, t), e;
      } : Ft, US = Qn ? function(e, t) {
        return Qn(e, "toString", {
          configurable: !0,
          enumerable: !1,
          value: Jo(t),
          writable: !0
        });
      } : Ft;
      function xS(e) {
        return pi(Yr(e));
      }
      function $t(e, t, i) {
        var l = -1, f = e.length;
        t < 0 && (t = -t > f ? 0 : f + t), i = i > f ? f : i, i < 0 && (i += f), f = t > i ? 0 : i - t >>> 0, t >>>= 0;
        for (var S = F(f); ++l < f; )
          S[l] = e[l + t];
        return S;
      }
      function YS(e, t) {
        var i;
        return za(e, function(l, f, S) {
          return i = t(l, f, S), !i;
        }), !!i;
      }
      function ni(e, t, i) {
        var l = 0, f = e == null ? l : e.length;
        if (typeof t == "number" && t === t && f <= sa) {
          for (; l < f; ) {
            var S = l + f >>> 1, d = e[S];
            d !== null && !Rt(d) && (i ? d <= t : d < t) ? l = S + 1 : f = S;
          }
          return f;
        }
        return To(e, t, Ft, i);
      }
      function To(e, t, i, l) {
        var f = 0, S = e == null ? 0 : e.length;
        if (S === 0)
          return 0;
        t = i(t);
        for (var d = t !== t, T = t === null, k = Rt(t), W = t === n; f < S; ) {
          var M = Xn((f + S) / 2), R = i(e[M]), P = R !== n, Y = R === null, ee = R === R, Se = Rt(R);
          if (d)
            var te = l || ee;
          else
            W ? te = ee && (l || P) : T ? te = ee && P && (l || !Y) : k ? te = ee && P && !Y && (l || !Se) : Y || Se ? te = !1 : te = l ? R <= t : R < t;
          te ? f = M + 1 : S = M;
        }
        return ht(S, nr);
      }
      function Nc(e, t) {
        for (var i = -1, l = e.length, f = 0, S = []; ++i < l; ) {
          var d = e[i], T = t ? t(d) : d;
          if (!i || !la(T, k)) {
            var k = T;
            S[f++] = d === 0 ? 0 : d;
          }
        }
        return S;
      }
      function Oc(e) {
        return typeof e == "number" ? e : Rt(e) ? aa : +e;
      }
      function It(e) {
        if (typeof e == "string")
          return e;
        if (he(e))
          return Pe(e, It) + "";
        if (Rt(e))
          return gc ? gc.call(e) : "";
        var t = e + "";
        return t == "0" && 1 / e == -ft ? "-0" : t;
      }
      function Ja(e, t, i) {
        var l = -1, f = Kn, S = e.length, d = !0, T = [], k = T;
        if (i)
          d = !1, f = qi;
        else if (S >= c) {
          var W = t ? null : t0(e);
          if (W)
            return On(W);
          d = !1, f = an, k = new pr();
        } else
          k = t ? [] : T;
        e:
          for (; ++l < S; ) {
            var M = e[l], R = t ? t(M) : M;
            if (M = i || M !== 0 ? M : 0, d && R === R) {
              for (var P = k.length; P--; )
                if (k[P] === R)
                  continue e;
              t && k.push(R), T.push(M);
            } else
              f(k, R, i) || (k !== T && k.push(R), T.push(M));
          }
        return T;
      }
      function yo(e, t) {
        return t = Qa(t, e), e = pu(e, t), e == null || delete e[ma(Vt(t))];
      }
      function Pc(e, t, i, l) {
        return pn(e, t, i(wr(e, t)), l);
      }
      function ii(e, t, i, l) {
        for (var f = e.length, S = l ? f : -1; (l ? S-- : ++S < f) && t(e[S], S, e); )
          ;
        return i ? $t(e, l ? 0 : S, l ? S + 1 : f) : $t(e, l ? S + 1 : 0, l ? f : S);
      }
      function Gc(e, t) {
        var i = e;
        return i instanceof Le && (i = i.value()), Xi(t, function(l, f) {
          return f.func.apply(f.thisArg, xa([l], f.args));
        }, i);
      }
      function Do(e, t, i) {
        var l = e.length;
        if (l < 2)
          return l ? Ja(e[0]) : [];
        for (var f = -1, S = F(l); ++f < l; )
          for (var d = e[f], T = -1; ++T < l; )
            T != f && (S[f] = fn(S[f] || d, e[T], t, i));
        return Ja(lt(S, 1), t, i);
      }
      function Uc(e, t, i) {
        for (var l = -1, f = e.length, S = t.length, d = {}; ++l < f; ) {
          var T = l < S ? t[l] : n;
          i(d, e[l], T);
        }
        return d;
      }
      function ko(e) {
        return Je(e) ? e : [];
      }
      function _o(e) {
        return typeof e == "function" ? e : Ft;
      }
      function Qa(e, t) {
        return he(e) ? e : Eo(e, t) ? [e] : gu(ve(e));
      }
      var ZS = we;
      function qa(e, t, i) {
        var l = e.length;
        return i = i === n ? l : i, !t && i >= l ? e : $t(e, t, i);
      }
      var xc = Hp || function(e) {
        return ot.clearTimeout(e);
      };
      function Yc(e, t) {
        if (t)
          return e.slice();
        var i = e.length, l = hc ? hc(i) : new e.constructor(i);
        return e.copy(l), l;
      }
      function Fo(e) {
        var t = new e.constructor(e.byteLength);
        return new Zn(t).set(new Zn(e)), t;
      }
      function zS(e, t) {
        var i = t ? Fo(e.buffer) : e.buffer;
        return new e.constructor(i, e.byteOffset, e.byteLength);
      }
      function JS(e) {
        var t = new e.constructor(e.source, Cl.exec(e));
        return t.lastIndex = e.lastIndex, t;
      }
      function QS(e) {
        return cn ? He(cn.call(e)) : {};
      }
      function Zc(e, t) {
        var i = t ? Fo(e.buffer) : e.buffer;
        return new e.constructor(i, e.byteOffset, e.length);
      }
      function zc(e, t) {
        if (e !== t) {
          var i = e !== n, l = e === null, f = e === e, S = Rt(e), d = t !== n, T = t === null, k = t === t, W = Rt(t);
          if (!T && !W && !S && e > t || S && d && k && !T && !W || l && d && k || !i && k || !f)
            return 1;
          if (!l && !S && !W && e < t || W && i && f && !l && !S || T && i && f || !d && f || !k)
            return -1;
        }
        return 0;
      }
      function qS(e, t, i) {
        for (var l = -1, f = e.criteria, S = t.criteria, d = f.length, T = i.length; ++l < d; ) {
          var k = zc(f[l], S[l]);
          if (k) {
            if (l >= T)
              return k;
            var W = i[l];
            return k * (W == "desc" ? -1 : 1);
          }
        }
        return e.index - t.index;
      }
      function Jc(e, t, i, l) {
        for (var f = -1, S = e.length, d = i.length, T = -1, k = t.length, W = et(S - d, 0), M = F(k + W), R = !l; ++T < k; )
          M[T] = t[T];
        for (; ++f < d; )
          (R || f < S) && (M[i[f]] = e[f]);
        for (; W--; )
          M[T++] = e[f++];
        return M;
      }
      function Qc(e, t, i, l) {
        for (var f = -1, S = e.length, d = -1, T = i.length, k = -1, W = t.length, M = et(S - T, 0), R = F(M + W), P = !l; ++f < M; )
          R[f] = e[f];
        for (var Y = f; ++k < W; )
          R[Y + k] = t[k];
        for (; ++d < T; )
          (P || f < S) && (R[Y + i[d]] = e[f++]);
        return R;
      }
      function Dt(e, t) {
        var i = -1, l = e.length;
        for (t || (t = F(l)); ++i < l; )
          t[i] = e[i];
        return t;
      }
      function Aa(e, t, i, l) {
        var f = !i;
        i || (i = {});
        for (var S = -1, d = t.length; ++S < d; ) {
          var T = t[S], k = l ? l(i[T], e[T], T, i, e) : n;
          k === n && (k = e[T]), f ? ba(i, T, k) : un(i, T, k);
        }
        return i;
      }
      function XS(e, t) {
        return Aa(e, Mo(e), t);
      }
      function $S(e, t) {
        return Aa(e, lu(e), t);
      }
      function oi(e, t) {
        return function(i, l) {
          var f = he(i) ? ap : mS, S = t ? t() : {};
          return f(i, e, $(l, 2), S);
        };
      }
      function Pr(e) {
        return we(function(t, i) {
          var l = -1, f = i.length, S = f > 1 ? i[f - 1] : n, d = f > 2 ? i[2] : n;
          for (S = e.length > 3 && typeof S == "function" ? (f--, S) : n, d && gt(i[0], i[1], d) && (S = f < 3 ? n : S, f = 1), t = He(t); ++l < f; ) {
            var T = i[l];
            T && e(t, T, l, S);
          }
          return t;
        });
      }
      function qc(e, t) {
        return function(i, l) {
          if (i == null)
            return i;
          if (!kt(i))
            return e(i, l);
          for (var f = i.length, S = t ? f : -1, d = He(i); (t ? S-- : ++S < f) && l(d[S], S, d) !== !1; )
            ;
          return i;
        };
      }
      function Xc(e) {
        return function(t, i, l) {
          for (var f = -1, S = He(t), d = l(t), T = d.length; T--; ) {
            var k = d[e ? T : ++f];
            if (i(S[k], k, S) === !1)
              break;
          }
          return t;
        };
      }
      function VS(e, t, i) {
        var l = t & E, f = Sn(e);
        function S() {
          var d = this && this !== ot && this instanceof S ? f : e;
          return d.apply(l ? i : this, arguments);
        }
        return S;
      }
      function $c(e) {
        return function(t) {
          t = ve(t);
          var i = Mr(t) ? ia(t) : n, l = i ? i[0] : t.charAt(0), f = i ? qa(i, 1).join("") : t.slice(1);
          return l[e]() + f;
        };
      }
      function Gr(e) {
        return function(t) {
          return Xi(qu(Qu(t).replace(Us, "")), e, "");
        };
      }
      function Sn(e) {
        return function() {
          var t = arguments;
          switch (t.length) {
            case 0:
              return new e();
            case 1:
              return new e(t[0]);
            case 2:
              return new e(t[0], t[1]);
            case 3:
              return new e(t[0], t[1], t[2]);
            case 4:
              return new e(t[0], t[1], t[2], t[3]);
            case 5:
              return new e(t[0], t[1], t[2], t[3], t[4]);
            case 6:
              return new e(t[0], t[1], t[2], t[3], t[4], t[5]);
            case 7:
              return new e(t[0], t[1], t[2], t[3], t[4], t[5], t[6]);
          }
          var i = Or(e.prototype), l = e.apply(i, t);
          return xe(l) ? l : i;
        };
      }
      function jS(e, t, i) {
        var l = Sn(e);
        function f() {
          for (var S = arguments.length, d = F(S), T = S, k = Ur(f); T--; )
            d[T] = arguments[T];
          var W = S < 3 && d[0] !== k && d[S - 1] !== k ? [] : Ya(d, k);
          if (S -= W.length, S < i)
            return au(
              e,
              t,
              li,
              f.placeholder,
              n,
              d,
              W,
              n,
              n,
              i - S
            );
          var M = this && this !== ot && this instanceof f ? l : e;
          return Mt(M, this, d);
        }
        return f;
      }
      function Vc(e) {
        return function(t, i, l) {
          var f = He(t);
          if (!kt(t)) {
            var S = $(i, 3);
            t = at(t), i = function(T) {
              return S(f[T], T, f);
            };
          }
          var d = e(t, i, l);
          return d > -1 ? f[S ? t[d] : d] : n;
        };
      }
      function jc(e) {
        return Ha(function(t) {
          var i = t.length, l = i, f = qt.prototype.thru;
          for (e && t.reverse(); l--; ) {
            var S = t[l];
            if (typeof S != "function")
              throw new Qt(h);
            if (f && !d && hi(S) == "wrapper")
              var d = new qt([], !0);
          }
          for (l = d ? l : i; ++l < i; ) {
            S = t[l];
            var T = hi(S), k = T == "wrapper" ? Wo(S) : n;
            k && Io(k[0]) && k[1] == (j | X | O | ie) && !k[4].length && k[9] == 1 ? d = d[hi(k[0])].apply(d, k[3]) : d = S.length == 1 && Io(S) ? d[T]() : d.thru(S);
          }
          return function() {
            var W = arguments, M = W[0];
            if (d && W.length == 1 && he(M))
              return d.plant(M).value();
            for (var R = 0, P = i ? t[R].apply(this, W) : M; ++R < i; )
              P = t[R].call(this, P);
            return P;
          };
        });
      }
      function li(e, t, i, l, f, S, d, T, k, W) {
        var M = t & j, R = t & E, P = t & I, Y = t & (X | Te), ee = t & ge, Se = P ? n : Sn(e);
        function te() {
          for (var Ae = arguments.length, ye = F(Ae), Kt = Ae; Kt--; )
            ye[Kt] = arguments[Kt];
          if (Y)
            var At = Ur(te), Nt = hp(ye, At);
          if (l && (ye = Jc(ye, l, f, Y)), S && (ye = Qc(ye, S, d, Y)), Ae -= Nt, Y && Ae < W) {
            var Qe = Ya(ye, At);
            return au(
              e,
              t,
              li,
              te.placeholder,
              i,
              ye,
              Qe,
              T,
              k,
              W - Ae
            );
          }
          var ca = R ? i : this, Ra = P ? ca[e] : e;
          return Ae = ye.length, T ? ye = m0(ye, T) : ee && Ae > 1 && ye.reverse(), M && k < Ae && (ye.length = k), this && this !== ot && this instanceof te && (Ra = Se || Sn(Ra)), Ra.apply(ca, ye);
        }
        return te;
      }
      function eu(e, t) {
        return function(i, l) {
          return CS(i, e, t(l), {});
        };
      }
      function ci(e, t) {
        return function(i, l) {
          var f;
          if (i === n && l === n)
            return t;
          if (i !== n && (f = i), l !== n) {
            if (f === n)
              return l;
            typeof i == "string" || typeof l == "string" ? (i = It(i), l = It(l)) : (i = Oc(i), l = Oc(l)), f = e(i, l);
          }
          return f;
        };
      }
      function Co(e) {
        return Ha(function(t) {
          return t = Pe(t, Et($())), we(function(i) {
            var l = this;
            return e(t, function(f) {
              return Mt(f, l, i);
            });
          });
        });
      }
      function ui(e, t) {
        t = t === n ? " " : It(t);
        var i = t.length;
        if (i < 2)
          return i ? Lo(t, e) : t;
        var l = Lo(t, qn(e / Er(t)));
        return Mr(t) ? qa(ia(l), 0, e).join("") : l.slice(0, e);
      }
      function e0(e, t, i, l) {
        var f = t & E, S = Sn(e);
        function d() {
          for (var T = -1, k = arguments.length, W = -1, M = l.length, R = F(M + k), P = this && this !== ot && this instanceof d ? S : e; ++W < M; )
            R[W] = l[W];
          for (; k--; )
            R[W++] = arguments[++T];
          return Mt(P, f ? i : this, R);
        }
        return d;
      }
      function tu(e) {
        return function(t, i, l) {
          return l && typeof l != "number" && gt(t, i, l) && (i = l = n), t = Ia(t), i === n ? (i = t, t = 0) : i = Ia(i), l = l === n ? t < i ? 1 : -1 : Ia(l), OS(t, i, l, e);
        };
      }
      function fi(e) {
        return function(t, i) {
          return typeof t == "string" && typeof i == "string" || (t = jt(t), i = jt(i)), e(t, i);
        };
      }
      function au(e, t, i, l, f, S, d, T, k, W) {
        var M = t & X, R = M ? d : n, P = M ? n : d, Y = M ? S : n, ee = M ? n : S;
        t |= M ? O : ue, t &= ~(M ? ue : O), t & Q || (t &= ~(E | I));
        var Se = [
          e,
          t,
          f,
          Y,
          R,
          ee,
          P,
          T,
          k,
          W
        ], te = i.apply(n, Se);
        return Io(e) && Su(te, Se), te.placeholder = l, wu(te, e, t);
      }
      function vo(e) {
        var t = je[e];
        return function(i, l) {
          if (i = jt(i), l = l == null ? 0 : ht(pe(l), 292), l && wc(i)) {
            var f = (ve(i) + "e").split("e"), S = t(f[0] + "e" + (+f[1] + l));
            return f = (ve(S) + "e").split("e"), +(f[0] + "e" + (+f[1] - l));
          }
          return t(i);
        };
      }
      var t0 = Kr && 1 / On(new Kr([, -0]))[1] == ft ? function(e) {
        return new Kr(e);
      } : Xo;
      function ru(e) {
        return function(t) {
          var i = st(t);
          return i == Lt ? ro(t) : i == it ? Ap(t) : fp(t, e(t));
        };
      }
      function Wa(e, t, i, l, f, S, d, T) {
        var k = t & I;
        if (!k && typeof e != "function")
          throw new Qt(h);
        var W = l ? l.length : 0;
        if (W || (t &= ~(O | ue), l = f = n), d = d === n ? d : et(pe(d), 0), T = T === n ? T : pe(T), W -= f ? f.length : 0, t & ue) {
          var M = l, R = f;
          l = f = n;
        }
        var P = k ? n : Wo(e), Y = [
          e,
          t,
          i,
          l,
          f,
          M,
          R,
          S,
          d,
          T
        ];
        if (P && d0(Y, P), e = Y[0], t = Y[1], i = Y[2], l = Y[3], f = Y[4], T = Y[9] = Y[9] === n ? k ? 0 : e.length : et(Y[9] - W, 0), !T && t & (X | Te) && (t &= ~(X | Te)), !t || t == E)
          var ee = VS(e, t, i);
        else
          t == X || t == Te ? ee = jS(e, t, T) : (t == O || t == (E | O)) && !f.length ? ee = e0(e, t, i, l) : ee = li.apply(n, Y);
        var Se = P ? Kc : Su;
        return wu(Se(ee, Y), e, t);
      }
      function nu(e, t, i, l) {
        return e === n || la(e, Rr[i]) && !We.call(l, i) ? t : e;
      }
      function iu(e, t, i, l, f, S) {
        return xe(e) && xe(t) && (S.set(t, e), ri(e, t, n, iu, S), S.delete(t)), e;
      }
      function a0(e) {
        return gn(e) ? n : e;
      }
      function ou(e, t, i, l, f, S) {
        var d = i & v, T = e.length, k = t.length;
        if (T != k && !(d && k > T))
          return !1;
        var W = S.get(e), M = S.get(t);
        if (W && M)
          return W == t && M == e;
        var R = -1, P = !0, Y = i & C ? new pr() : n;
        for (S.set(e, t), S.set(t, e); ++R < T; ) {
          var ee = e[R], Se = t[R];
          if (l)
            var te = d ? l(Se, ee, R, t, e, S) : l(ee, Se, R, e, t, S);
          if (te !== n) {
            if (te)
              continue;
            P = !1;
            break;
          }
          if (Y) {
            if (!$i(t, function(Ae, ye) {
              if (!an(Y, ye) && (ee === Ae || f(ee, Ae, i, l, S)))
                return Y.push(ye);
            })) {
              P = !1;
              break;
            }
          } else if (!(ee === Se || f(ee, Se, i, l, S))) {
            P = !1;
            break;
          }
        }
        return S.delete(e), S.delete(t), P;
      }
      function r0(e, t, i, l, f, S, d) {
        switch (i) {
          case ne:
            if (e.byteLength != t.byteLength || e.byteOffset != t.byteOffset)
              return !1;
            e = e.buffer, t = t.buffer;
          case x:
            return !(e.byteLength != t.byteLength || !S(new Zn(e), new Zn(t)));
          case Ht:
          case Yt:
          case ir:
            return la(+e, +t);
          case Sa:
            return e.name == t.name && e.message == t.message;
          case lr:
          case cr:
            return e == t + "";
          case Lt:
            var T = ro;
          case it:
            var k = l & v;
            if (T || (T = On), e.size != t.size && !k)
              return !1;
            var W = d.get(e);
            if (W)
              return W == t;
            l |= C, d.set(e, t);
            var M = ou(T(e), T(t), l, f, S, d);
            return d.delete(e), M;
          case _r:
            if (cn)
              return cn.call(e) == cn.call(t);
        }
        return !1;
      }
      function n0(e, t, i, l, f, S) {
        var d = i & v, T = Bo(e), k = T.length, W = Bo(t), M = W.length;
        if (k != M && !d)
          return !1;
        for (var R = k; R--; ) {
          var P = T[R];
          if (!(d ? P in t : We.call(t, P)))
            return !1;
        }
        var Y = S.get(e), ee = S.get(t);
        if (Y && ee)
          return Y == t && ee == e;
        var Se = !0;
        S.set(e, t), S.set(t, e);
        for (var te = d; ++R < k; ) {
          P = T[R];
          var Ae = e[P], ye = t[P];
          if (l)
            var Kt = d ? l(ye, Ae, P, t, e, S) : l(Ae, ye, P, e, t, S);
          if (!(Kt === n ? Ae === ye || f(Ae, ye, i, l, S) : Kt)) {
            Se = !1;
            break;
          }
          te || (te = P == "constructor");
        }
        if (Se && !te) {
          var At = e.constructor, Nt = t.constructor;
          At != Nt && "constructor" in e && "constructor" in t && !(typeof At == "function" && At instanceof At && typeof Nt == "function" && Nt instanceof Nt) && (Se = !1);
        }
        return S.delete(e), S.delete(t), Se;
      }
      function Ha(e) {
        return Ko(su(e, n, Tu), e + "");
      }
      function Bo(e) {
        return Fc(e, at, Mo);
      }
      function bo(e) {
        return Fc(e, _t, lu);
      }
      var Wo = $n ? function(e) {
        return $n.get(e);
      } : Xo;
      function hi(e) {
        for (var t = e.name + "", i = Nr[t], l = We.call(Nr, t) ? i.length : 0; l--; ) {
          var f = i[l], S = f.func;
          if (S == null || S == e)
            return f.name;
        }
        return t;
      }
      function Ur(e) {
        var t = We.call(s, "placeholder") ? s : e;
        return t.placeholder;
      }
      function $() {
        var e = s.iteratee || Qo;
        return e = e === Qo ? Bc : e, arguments.length ? e(arguments[0], arguments[1]) : e;
      }
      function si(e, t) {
        var i = e.__data__;
        return s0(t) ? i[typeof t == "string" ? "string" : "hash"] : i.map;
      }
      function Ho(e) {
        for (var t = at(e), i = t.length; i--; ) {
          var l = t[i], f = e[l];
          t[i] = [l, f, fu(f)];
        }
        return t;
      }
      function dr(e, t) {
        var i = wp(e, t);
        return vc(i) ? i : n;
      }
      function i0(e) {
        var t = We.call(e, hr), i = e[hr];
        try {
          e[hr] = n;
          var l = !0;
        } catch {
        }
        var f = xn.call(e);
        return l && (t ? e[hr] = i : delete e[hr]), f;
      }
      var Mo = io ? function(e) {
        return e == null ? [] : (e = He(e), Ua(io(e), function(t) {
          return pc.call(e, t);
        }));
      } : $o, lu = io ? function(e) {
        for (var t = []; e; )
          xa(t, Mo(e)), e = zn(e);
        return t;
      } : $o, st = dt;
      (oo && st(new oo(new ArrayBuffer(1))) != ne || nn && st(new nn()) != Lt || lo && st(lo.resolve()) != or || Kr && st(new Kr()) != it || on && st(new on()) != ur) && (st = function(e) {
        var t = dt(e), i = t == Zt ? e.constructor : n, l = i ? gr(i) : "";
        if (l)
          switch (l) {
            case Gp:
              return ne;
            case Up:
              return Lt;
            case xp:
              return or;
            case Yp:
              return it;
            case Zp:
              return ur;
          }
        return t;
      });
      function o0(e, t, i) {
        for (var l = -1, f = i.length; ++l < f; ) {
          var S = i[l], d = S.size;
          switch (S.type) {
            case "drop":
              e += d;
              break;
            case "dropRight":
              t -= d;
              break;
            case "take":
              t = ht(t, e + d);
              break;
            case "takeRight":
              e = et(e, t - d);
              break;
          }
        }
        return { start: e, end: t };
      }
      function l0(e) {
        var t = e.match(ps);
        return t ? t[1].split(Ss) : [];
      }
      function cu(e, t, i) {
        t = Qa(t, e);
        for (var l = -1, f = t.length, S = !1; ++l < f; ) {
          var d = ma(t[l]);
          if (!(S = e != null && i(e, d)))
            break;
          e = e[d];
        }
        return S || ++l != f ? S : (f = e == null ? 0 : e.length, !!f && mi(f) && Ma(d, f) && (he(e) || Ar(e)));
      }
      function c0(e) {
        var t = e.length, i = new e.constructor(t);
        return t && typeof e[0] == "string" && We.call(e, "index") && (i.index = e.index, i.input = e.input), i;
      }
      function uu(e) {
        return typeof e.constructor == "function" && !wn(e) ? Or(zn(e)) : {};
      }
      function u0(e, t, i) {
        var l = e.constructor;
        switch (t) {
          case x:
            return Fo(e);
          case Ht:
          case Yt:
            return new l(+e);
          case ne:
            return zS(e, i);
          case Be:
          case G:
          case oe:
          case _e:
          case be:
          case tt:
          case Ye:
          case Ke:
          case Ve:
            return Zc(e, i);
          case Lt:
            return new l();
          case ir:
          case cr:
            return new l(e);
          case lr:
            return JS(e);
          case it:
            return new l();
          case _r:
            return QS(e);
        }
      }
      function f0(e, t) {
        var i = t.length;
        if (!i)
          return e;
        var l = i - 1;
        return t[l] = (i > 1 ? "& " : "") + t[l], t = t.join(i > 2 ? ", " : " "), e.replace(ss, `{
/* [wrapped with ` + t + `] */
`);
      }
      function h0(e) {
        return he(e) || Ar(e) || !!(Sc && e && e[Sc]);
      }
      function Ma(e, t) {
        var i = typeof e;
        return t = t ?? pt, !!t && (i == "number" || i != "symbol" && Ds.test(e)) && e > -1 && e % 1 == 0 && e < t;
      }
      function gt(e, t, i) {
        if (!xe(i))
          return !1;
        var l = typeof t;
        return (l == "number" ? kt(i) && Ma(t, i.length) : l == "string" && t in i) ? la(i[t], e) : !1;
      }
      function Eo(e, t) {
        if (he(e))
          return !1;
        var i = typeof e;
        return i == "number" || i == "symbol" || i == "boolean" || e == null || Rt(e) ? !0 : Fa.test(e) || !Br.test(e) || t != null && e in He(t);
      }
      function s0(e) {
        var t = typeof e;
        return t == "string" || t == "number" || t == "symbol" || t == "boolean" ? e !== "__proto__" : e === null;
      }
      function Io(e) {
        var t = hi(e), i = s[t];
        if (typeof i != "function" || !(t in Le.prototype))
          return !1;
        if (e === i)
          return !0;
        var l = Wo(i);
        return !!l && e === l[0];
      }
      function p0(e) {
        return !!fc && fc in e;
      }
      var S0 = Gn ? Ea : Vo;
      function wn(e) {
        var t = e && e.constructor, i = typeof t == "function" && t.prototype || Rr;
        return e === i;
      }
      function fu(e) {
        return e === e && !xe(e);
      }
      function hu(e, t) {
        return function(i) {
          return i == null ? !1 : i[e] === t && (t !== n || e in He(i));
        };
      }
      function w0(e) {
        var t = gi(e, function(l) {
          return i.size === g && i.clear(), l;
        }), i = t.cache;
        return t;
      }
      function d0(e, t) {
        var i = e[1], l = t[1], f = i | l, S = f < (E | I | j), d = l == j && i == X || l == j && i == ie && e[7].length <= t[8] || l == (j | ie) && t[7].length <= t[8] && i == X;
        if (!(S || d))
          return e;
        l & E && (e[2] = t[2], f |= i & E ? 0 : Q);
        var T = t[3];
        if (T) {
          var k = e[3];
          e[3] = k ? Jc(k, T, t[4]) : T, e[4] = k ? Ya(e[3], A) : t[4];
        }
        return T = t[5], T && (k = e[5], e[5] = k ? Qc(k, T, t[6]) : T, e[6] = k ? Ya(e[5], A) : t[6]), T = t[7], T && (e[7] = T), l & j && (e[8] = e[8] == null ? t[8] : ht(e[8], t[8])), e[9] == null && (e[9] = t[9]), e[0] = t[0], e[1] = f, e;
      }
      function g0(e) {
        var t = [];
        if (e != null)
          for (var i in He(e))
            t.push(i);
        return t;
      }
      function A0(e) {
        return xn.call(e);
      }
      function su(e, t, i) {
        return t = et(t === n ? e.length - 1 : t, 0), function() {
          for (var l = arguments, f = -1, S = et(l.length - t, 0), d = F(S); ++f < S; )
            d[f] = l[t + f];
          f = -1;
          for (var T = F(t + 1); ++f < t; )
            T[f] = l[f];
          return T[t] = i(d), Mt(e, this, T);
        };
      }
      function pu(e, t) {
        return t.length < 2 ? e : wr(e, $t(t, 0, -1));
      }
      function m0(e, t) {
        for (var i = e.length, l = ht(t.length, i), f = Dt(e); l--; ) {
          var S = t[l];
          e[l] = Ma(S, i) ? f[S] : n;
        }
        return e;
      }
      function Ro(e, t) {
        if (!(t === "constructor" && typeof e[t] == "function") && t != "__proto__")
          return e[t];
      }
      var Su = du(Kc), dn = Ep || function(e, t) {
        return ot.setTimeout(e, t);
      }, Ko = du(US);
      function wu(e, t, i) {
        var l = t + "";
        return Ko(e, f0(l, L0(l0(l), i)));
      }
      function du(e) {
        var t = 0, i = 0;
        return function() {
          var l = Np(), f = ut - (l - i);
          if (i = l, f > 0) {
            if (++t >= q)
              return arguments[0];
          } else
            t = 0;
          return e.apply(n, arguments);
        };
      }
      function pi(e, t) {
        var i = -1, l = e.length, f = l - 1;
        for (t = t === n ? l : t; ++i < t; ) {
          var S = mo(i, f), d = e[S];
          e[S] = e[i], e[i] = d;
        }
        return e.length = t, e;
      }
      var gu = w0(function(e) {
        var t = [];
        return e.charCodeAt(0) === 46 && t.push(""), e.replace(Ca, function(i, l, f, S) {
          t.push(f ? S.replace(gs, "$1") : l || i);
        }), t;
      });
      function ma(e) {
        if (typeof e == "string" || Rt(e))
          return e;
        var t = e + "";
        return t == "0" && 1 / e == -ft ? "-0" : t;
      }
      function gr(e) {
        if (e != null) {
          try {
            return Un.call(e);
          } catch {
          }
          try {
            return e + "";
          } catch {
          }
        }
        return "";
      }
      function L0(e, t) {
        return Jt(kr, function(i) {
          var l = "_." + i[0];
          t & i[1] && !Kn(e, l) && e.push(l);
        }), e.sort();
      }
      function Au(e) {
        if (e instanceof Le)
          return e.clone();
        var t = new qt(e.__wrapped__, e.__chain__);
        return t.__actions__ = Dt(e.__actions__), t.__index__ = e.__index__, t.__values__ = e.__values__, t;
      }
      function T0(e, t, i) {
        (i ? gt(e, t, i) : t === n) ? t = 1 : t = et(pe(t), 0);
        var l = e == null ? 0 : e.length;
        if (!l || t < 1)
          return [];
        for (var f = 0, S = 0, d = F(qn(l / t)); f < l; )
          d[S++] = $t(e, f, f += t);
        return d;
      }
      function y0(e) {
        for (var t = -1, i = e == null ? 0 : e.length, l = 0, f = []; ++t < i; ) {
          var S = e[t];
          S && (f[l++] = S);
        }
        return f;
      }
      function D0() {
        var e = arguments.length;
        if (!e)
          return [];
        for (var t = F(e - 1), i = arguments[0], l = e; l--; )
          t[l - 1] = arguments[l];
        return xa(he(i) ? Dt(i) : [i], lt(t, 1));
      }
      var k0 = we(function(e, t) {
        return Je(e) ? fn(e, lt(t, 1, Je, !0)) : [];
      }), _0 = we(function(e, t) {
        var i = Vt(t);
        return Je(i) && (i = n), Je(e) ? fn(e, lt(t, 1, Je, !0), $(i, 2)) : [];
      }), F0 = we(function(e, t) {
        var i = Vt(t);
        return Je(i) && (i = n), Je(e) ? fn(e, lt(t, 1, Je, !0), n, i) : [];
      });
      function C0(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (t = i || t === n ? 1 : pe(t), $t(e, t < 0 ? 0 : t, l)) : [];
      }
      function v0(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (t = i || t === n ? 1 : pe(t), t = l - t, $t(e, 0, t < 0 ? 0 : t)) : [];
      }
      function B0(e, t) {
        return e && e.length ? ii(e, $(t, 3), !0, !0) : [];
      }
      function b0(e, t) {
        return e && e.length ? ii(e, $(t, 3), !0) : [];
      }
      function W0(e, t, i, l) {
        var f = e == null ? 0 : e.length;
        return f ? (i && typeof i != "number" && gt(e, t, i) && (i = 0, l = f), DS(e, t, i, l)) : [];
      }
      function mu(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var f = i == null ? 0 : pe(i);
        return f < 0 && (f = et(l + f, 0)), Nn(e, $(t, 3), f);
      }
      function Lu(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var f = l - 1;
        return i !== n && (f = pe(i), f = i < 0 ? et(l + f, 0) : ht(f, l - 1)), Nn(e, $(t, 3), f, !0);
      }
      function Tu(e) {
        var t = e == null ? 0 : e.length;
        return t ? lt(e, 1) : [];
      }
      function H0(e) {
        var t = e == null ? 0 : e.length;
        return t ? lt(e, ft) : [];
      }
      function M0(e, t) {
        var i = e == null ? 0 : e.length;
        return i ? (t = t === n ? 1 : pe(t), lt(e, t)) : [];
      }
      function E0(e) {
        for (var t = -1, i = e == null ? 0 : e.length, l = {}; ++t < i; ) {
          var f = e[t];
          l[f[0]] = f[1];
        }
        return l;
      }
      function yu(e) {
        return e && e.length ? e[0] : n;
      }
      function I0(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var f = i == null ? 0 : pe(i);
        return f < 0 && (f = et(l + f, 0)), Hr(e, t, f);
      }
      function R0(e) {
        var t = e == null ? 0 : e.length;
        return t ? $t(e, 0, -1) : [];
      }
      var K0 = we(function(e) {
        var t = Pe(e, ko);
        return t.length && t[0] === e[0] ? po(t) : [];
      }), N0 = we(function(e) {
        var t = Vt(e), i = Pe(e, ko);
        return t === Vt(i) ? t = n : i.pop(), i.length && i[0] === e[0] ? po(i, $(t, 2)) : [];
      }), O0 = we(function(e) {
        var t = Vt(e), i = Pe(e, ko);
        return t = typeof t == "function" ? t : n, t && i.pop(), i.length && i[0] === e[0] ? po(i, n, t) : [];
      });
      function P0(e, t) {
        return e == null ? "" : Rp.call(e, t);
      }
      function Vt(e) {
        var t = e == null ? 0 : e.length;
        return t ? e[t - 1] : n;
      }
      function G0(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var f = l;
        return i !== n && (f = pe(i), f = f < 0 ? et(l + f, 0) : ht(f, l - 1)), t === t ? Lp(e, t, f) : Nn(e, ac, f, !0);
      }
      function U0(e, t) {
        return e && e.length ? Mc(e, pe(t)) : n;
      }
      var x0 = we(Du);
      function Du(e, t) {
        return e && e.length && t && t.length ? Ao(e, t) : e;
      }
      function Y0(e, t, i) {
        return e && e.length && t && t.length ? Ao(e, t, $(i, 2)) : e;
      }
      function Z0(e, t, i) {
        return e && e.length && t && t.length ? Ao(e, t, n, i) : e;
      }
      var z0 = Ha(function(e, t) {
        var i = e == null ? 0 : e.length, l = uo(e, t);
        return Rc(e, Pe(t, function(f) {
          return Ma(f, i) ? +f : f;
        }).sort(zc)), l;
      });
      function J0(e, t) {
        var i = [];
        if (!(e && e.length))
          return i;
        var l = -1, f = [], S = e.length;
        for (t = $(t, 3); ++l < S; ) {
          var d = e[l];
          t(d, l, e) && (i.push(d), f.push(l));
        }
        return Rc(e, f), i;
      }
      function No(e) {
        return e == null ? e : Pp.call(e);
      }
      function Q0(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (i && typeof i != "number" && gt(e, t, i) ? (t = 0, i = l) : (t = t == null ? 0 : pe(t), i = i === n ? l : pe(i)), $t(e, t, i)) : [];
      }
      function q0(e, t) {
        return ni(e, t);
      }
      function X0(e, t, i) {
        return To(e, t, $(i, 2));
      }
      function $0(e, t) {
        var i = e == null ? 0 : e.length;
        if (i) {
          var l = ni(e, t);
          if (l < i && la(e[l], t))
            return l;
        }
        return -1;
      }
      function V0(e, t) {
        return ni(e, t, !0);
      }
      function j0(e, t, i) {
        return To(e, t, $(i, 2), !0);
      }
      function ew(e, t) {
        var i = e == null ? 0 : e.length;
        if (i) {
          var l = ni(e, t, !0) - 1;
          if (la(e[l], t))
            return l;
        }
        return -1;
      }
      function tw(e) {
        return e && e.length ? Nc(e) : [];
      }
      function aw(e, t) {
        return e && e.length ? Nc(e, $(t, 2)) : [];
      }
      function rw(e) {
        var t = e == null ? 0 : e.length;
        return t ? $t(e, 1, t) : [];
      }
      function nw(e, t, i) {
        return e && e.length ? (t = i || t === n ? 1 : pe(t), $t(e, 0, t < 0 ? 0 : t)) : [];
      }
      function iw(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (t = i || t === n ? 1 : pe(t), t = l - t, $t(e, t < 0 ? 0 : t, l)) : [];
      }
      function ow(e, t) {
        return e && e.length ? ii(e, $(t, 3), !1, !0) : [];
      }
      function lw(e, t) {
        return e && e.length ? ii(e, $(t, 3)) : [];
      }
      var cw = we(function(e) {
        return Ja(lt(e, 1, Je, !0));
      }), uw = we(function(e) {
        var t = Vt(e);
        return Je(t) && (t = n), Ja(lt(e, 1, Je, !0), $(t, 2));
      }), fw = we(function(e) {
        var t = Vt(e);
        return t = typeof t == "function" ? t : n, Ja(lt(e, 1, Je, !0), n, t);
      });
      function hw(e) {
        return e && e.length ? Ja(e) : [];
      }
      function sw(e, t) {
        return e && e.length ? Ja(e, $(t, 2)) : [];
      }
      function pw(e, t) {
        return t = typeof t == "function" ? t : n, e && e.length ? Ja(e, n, t) : [];
      }
      function Oo(e) {
        if (!(e && e.length))
          return [];
        var t = 0;
        return e = Ua(e, function(i) {
          if (Je(i))
            return t = et(i.length, t), !0;
        }), to(t, function(i) {
          return Pe(e, Vi(i));
        });
      }
      function ku(e, t) {
        if (!(e && e.length))
          return [];
        var i = Oo(e);
        return t == null ? i : Pe(i, function(l) {
          return Mt(t, n, l);
        });
      }
      var Sw = we(function(e, t) {
        return Je(e) ? fn(e, t) : [];
      }), ww = we(function(e) {
        return Do(Ua(e, Je));
      }), dw = we(function(e) {
        var t = Vt(e);
        return Je(t) && (t = n), Do(Ua(e, Je), $(t, 2));
      }), gw = we(function(e) {
        var t = Vt(e);
        return t = typeof t == "function" ? t : n, Do(Ua(e, Je), n, t);
      }), Aw = we(Oo);
      function mw(e, t) {
        return Uc(e || [], t || [], un);
      }
      function Lw(e, t) {
        return Uc(e || [], t || [], pn);
      }
      var Tw = we(function(e) {
        var t = e.length, i = t > 1 ? e[t - 1] : n;
        return i = typeof i == "function" ? (e.pop(), i) : n, ku(e, i);
      });
      function _u(e) {
        var t = s(e);
        return t.__chain__ = !0, t;
      }
      function yw(e, t) {
        return t(e), e;
      }
      function Si(e, t) {
        return t(e);
      }
      var Dw = Ha(function(e) {
        var t = e.length, i = t ? e[0] : 0, l = this.__wrapped__, f = function(S) {
          return uo(S, e);
        };
        return t > 1 || this.__actions__.length || !(l instanceof Le) || !Ma(i) ? this.thru(f) : (l = l.slice(i, +i + (t ? 1 : 0)), l.__actions__.push({
          func: Si,
          args: [f],
          thisArg: n
        }), new qt(l, this.__chain__).thru(function(S) {
          return t && !S.length && S.push(n), S;
        }));
      });
      function kw() {
        return _u(this);
      }
      function _w() {
        return new qt(this.value(), this.__chain__);
      }
      function Fw() {
        this.__values__ === n && (this.__values__ = Ou(this.value()));
        var e = this.__index__ >= this.__values__.length, t = e ? n : this.__values__[this.__index__++];
        return { done: e, value: t };
      }
      function Cw() {
        return this;
      }
      function vw(e) {
        for (var t, i = this; i instanceof jn; ) {
          var l = Au(i);
          l.__index__ = 0, l.__values__ = n, t ? f.__wrapped__ = l : t = l;
          var f = l;
          i = i.__wrapped__;
        }
        return f.__wrapped__ = e, t;
      }
      function Bw() {
        var e = this.__wrapped__;
        if (e instanceof Le) {
          var t = e;
          return this.__actions__.length && (t = new Le(this)), t = t.reverse(), t.__actions__.push({
            func: Si,
            args: [No],
            thisArg: n
          }), new qt(t, this.__chain__);
        }
        return this.thru(No);
      }
      function bw() {
        return Gc(this.__wrapped__, this.__actions__);
      }
      var Ww = oi(function(e, t, i) {
        We.call(e, i) ? ++e[i] : ba(e, i, 1);
      });
      function Hw(e, t, i) {
        var l = he(e) ? ec : yS;
        return i && gt(e, t, i) && (t = n), l(e, $(t, 3));
      }
      function Mw(e, t) {
        var i = he(e) ? Ua : kc;
        return i(e, $(t, 3));
      }
      var Ew = Vc(mu), Iw = Vc(Lu);
      function Rw(e, t) {
        return lt(wi(e, t), 1);
      }
      function Kw(e, t) {
        return lt(wi(e, t), ft);
      }
      function Nw(e, t, i) {
        return i = i === n ? 1 : pe(i), lt(wi(e, t), i);
      }
      function Fu(e, t) {
        var i = he(e) ? Jt : za;
        return i(e, $(t, 3));
      }
      function Cu(e, t) {
        var i = he(e) ? rp : Dc;
        return i(e, $(t, 3));
      }
      var Ow = oi(function(e, t, i) {
        We.call(e, i) ? e[i].push(t) : ba(e, i, [t]);
      });
      function Pw(e, t, i, l) {
        e = kt(e) ? e : Yr(e), i = i && !l ? pe(i) : 0;
        var f = e.length;
        return i < 0 && (i = et(f + i, 0)), Li(e) ? i <= f && e.indexOf(t, i) > -1 : !!f && Hr(e, t, i) > -1;
      }
      var Gw = we(function(e, t, i) {
        var l = -1, f = typeof t == "function", S = kt(e) ? F(e.length) : [];
        return za(e, function(d) {
          S[++l] = f ? Mt(t, d, i) : hn(d, t, i);
        }), S;
      }), Uw = oi(function(e, t, i) {
        ba(e, i, t);
      });
      function wi(e, t) {
        var i = he(e) ? Pe : bc;
        return i(e, $(t, 3));
      }
      function xw(e, t, i, l) {
        return e == null ? [] : (he(t) || (t = t == null ? [] : [t]), i = l ? n : i, he(i) || (i = i == null ? [] : [i]), Ec(e, t, i));
      }
      var Yw = oi(function(e, t, i) {
        e[i ? 0 : 1].push(t);
      }, function() {
        return [[], []];
      });
      function Zw(e, t, i) {
        var l = he(e) ? Xi : nc, f = arguments.length < 3;
        return l(e, $(t, 4), i, f, za);
      }
      function zw(e, t, i) {
        var l = he(e) ? np : nc, f = arguments.length < 3;
        return l(e, $(t, 4), i, f, Dc);
      }
      function Jw(e, t) {
        var i = he(e) ? Ua : kc;
        return i(e, Ai($(t, 3)));
      }
      function Qw(e) {
        var t = he(e) ? mc : PS;
        return t(e);
      }
      function qw(e, t, i) {
        (i ? gt(e, t, i) : t === n) ? t = 1 : t = pe(t);
        var l = he(e) ? gS : GS;
        return l(e, t);
      }
      function Xw(e) {
        var t = he(e) ? AS : xS;
        return t(e);
      }
      function $w(e) {
        if (e == null)
          return 0;
        if (kt(e))
          return Li(e) ? Er(e) : e.length;
        var t = st(e);
        return t == Lt || t == it ? e.size : wo(e).length;
      }
      function Vw(e, t, i) {
        var l = he(e) ? $i : YS;
        return i && gt(e, t, i) && (t = n), l(e, $(t, 3));
      }
      var jw = we(function(e, t) {
        if (e == null)
          return [];
        var i = t.length;
        return i > 1 && gt(e, t[0], t[1]) ? t = [] : i > 2 && gt(t[0], t[1], t[2]) && (t = [t[0]]), Ec(e, lt(t, 1), []);
      }), di = Mp || function() {
        return ot.Date.now();
      };
      function ed(e, t) {
        if (typeof t != "function")
          throw new Qt(h);
        return e = pe(e), function() {
          if (--e < 1)
            return t.apply(this, arguments);
        };
      }
      function vu(e, t, i) {
        return t = i ? n : t, t = e && t == null ? e.length : t, Wa(e, j, n, n, n, n, t);
      }
      function Bu(e, t) {
        var i;
        if (typeof t != "function")
          throw new Qt(h);
        return e = pe(e), function() {
          return --e > 0 && (i = t.apply(this, arguments)), e <= 1 && (t = n), i;
        };
      }
      var Po = we(function(e, t, i) {
        var l = E;
        if (i.length) {
          var f = Ya(i, Ur(Po));
          l |= O;
        }
        return Wa(e, l, t, i, f);
      }), bu = we(function(e, t, i) {
        var l = E | I;
        if (i.length) {
          var f = Ya(i, Ur(bu));
          l |= O;
        }
        return Wa(t, l, e, i, f);
      });
      function Wu(e, t, i) {
        t = i ? n : t;
        var l = Wa(e, X, n, n, n, n, n, t);
        return l.placeholder = Wu.placeholder, l;
      }
      function Hu(e, t, i) {
        t = i ? n : t;
        var l = Wa(e, Te, n, n, n, n, n, t);
        return l.placeholder = Hu.placeholder, l;
      }
      function Mu(e, t, i) {
        var l, f, S, d, T, k, W = 0, M = !1, R = !1, P = !0;
        if (typeof e != "function")
          throw new Qt(h);
        t = jt(t) || 0, xe(i) && (M = !!i.leading, R = "maxWait" in i, S = R ? et(jt(i.maxWait) || 0, t) : S, P = "trailing" in i ? !!i.trailing : P);
        function Y(Qe) {
          var ca = l, Ra = f;
          return l = f = n, W = Qe, d = e.apply(Ra, ca), d;
        }
        function ee(Qe) {
          return W = Qe, T = dn(Ae, t), M ? Y(Qe) : d;
        }
        function Se(Qe) {
          var ca = Qe - k, Ra = Qe - W, Vu = t - ca;
          return R ? ht(Vu, S - Ra) : Vu;
        }
        function te(Qe) {
          var ca = Qe - k, Ra = Qe - W;
          return k === n || ca >= t || ca < 0 || R && Ra >= S;
        }
        function Ae() {
          var Qe = di();
          if (te(Qe))
            return ye(Qe);
          T = dn(Ae, Se(Qe));
        }
        function ye(Qe) {
          return T = n, P && l ? Y(Qe) : (l = f = n, d);
        }
        function Kt() {
          T !== n && xc(T), W = 0, l = k = f = T = n;
        }
        function At() {
          return T === n ? d : ye(di());
        }
        function Nt() {
          var Qe = di(), ca = te(Qe);
          if (l = arguments, f = this, k = Qe, ca) {
            if (T === n)
              return ee(k);
            if (R)
              return xc(T), T = dn(Ae, t), Y(k);
          }
          return T === n && (T = dn(Ae, t)), d;
        }
        return Nt.cancel = Kt, Nt.flush = At, Nt;
      }
      var td = we(function(e, t) {
        return yc(e, 1, t);
      }), ad = we(function(e, t, i) {
        return yc(e, jt(t) || 0, i);
      });
      function rd(e) {
        return Wa(e, ge);
      }
      function gi(e, t) {
        if (typeof e != "function" || t != null && typeof t != "function")
          throw new Qt(h);
        var i = function() {
          var l = arguments, f = t ? t.apply(this, l) : l[0], S = i.cache;
          if (S.has(f))
            return S.get(f);
          var d = e.apply(this, l);
          return i.cache = S.set(f, d) || S, d;
        };
        return i.cache = new (gi.Cache || Ba)(), i;
      }
      gi.Cache = Ba;
      function Ai(e) {
        if (typeof e != "function")
          throw new Qt(h);
        return function() {
          var t = arguments;
          switch (t.length) {
            case 0:
              return !e.call(this);
            case 1:
              return !e.call(this, t[0]);
            case 2:
              return !e.call(this, t[0], t[1]);
            case 3:
              return !e.call(this, t[0], t[1], t[2]);
          }
          return !e.apply(this, t);
        };
      }
      function nd(e) {
        return Bu(2, e);
      }
      var id = ZS(function(e, t) {
        t = t.length == 1 && he(t[0]) ? Pe(t[0], Et($())) : Pe(lt(t, 1), Et($()));
        var i = t.length;
        return we(function(l) {
          for (var f = -1, S = ht(l.length, i); ++f < S; )
            l[f] = t[f].call(this, l[f]);
          return Mt(e, this, l);
        });
      }), Go = we(function(e, t) {
        var i = Ya(t, Ur(Go));
        return Wa(e, O, n, t, i);
      }), Eu = we(function(e, t) {
        var i = Ya(t, Ur(Eu));
        return Wa(e, ue, n, t, i);
      }), od = Ha(function(e, t) {
        return Wa(e, ie, n, n, n, t);
      });
      function ld(e, t) {
        if (typeof e != "function")
          throw new Qt(h);
        return t = t === n ? t : pe(t), we(e, t);
      }
      function cd(e, t) {
        if (typeof e != "function")
          throw new Qt(h);
        return t = t == null ? 0 : et(pe(t), 0), we(function(i) {
          var l = i[t], f = qa(i, 0, t);
          return l && xa(f, l), Mt(e, this, f);
        });
      }
      function ud(e, t, i) {
        var l = !0, f = !0;
        if (typeof e != "function")
          throw new Qt(h);
        return xe(i) && (l = "leading" in i ? !!i.leading : l, f = "trailing" in i ? !!i.trailing : f), Mu(e, t, {
          leading: l,
          maxWait: t,
          trailing: f
        });
      }
      function fd(e) {
        return vu(e, 1);
      }
      function hd(e, t) {
        return Go(_o(t), e);
      }
      function sd() {
        if (!arguments.length)
          return [];
        var e = arguments[0];
        return he(e) ? e : [e];
      }
      function pd(e) {
        return Xt(e, _);
      }
      function Sd(e, t) {
        return t = typeof t == "function" ? t : n, Xt(e, _, t);
      }
      function wd(e) {
        return Xt(e, L | _);
      }
      function dd(e, t) {
        return t = typeof t == "function" ? t : n, Xt(e, L | _, t);
      }
      function gd(e, t) {
        return t == null || Tc(e, t, at(t));
      }
      function la(e, t) {
        return e === t || e !== e && t !== t;
      }
      var Ad = fi(so), md = fi(function(e, t) {
        return e >= t;
      }), Ar = Cc(function() {
        return arguments;
      }()) ? Cc : function(e) {
        return Ze(e) && We.call(e, "callee") && !pc.call(e, "callee");
      }, he = F.isArray, Ld = Ql ? Et(Ql) : vS;
      function kt(e) {
        return e != null && mi(e.length) && !Ea(e);
      }
      function Je(e) {
        return Ze(e) && kt(e);
      }
      function Td(e) {
        return e === !0 || e === !1 || Ze(e) && dt(e) == Ht;
      }
      var Xa = Ip || Vo, yd = ql ? Et(ql) : BS;
      function Dd(e) {
        return Ze(e) && e.nodeType === 1 && !gn(e);
      }
      function kd(e) {
        if (e == null)
          return !0;
        if (kt(e) && (he(e) || typeof e == "string" || typeof e.splice == "function" || Xa(e) || xr(e) || Ar(e)))
          return !e.length;
        var t = st(e);
        if (t == Lt || t == it)
          return !e.size;
        if (wn(e))
          return !wo(e).length;
        for (var i in e)
          if (We.call(e, i))
            return !1;
        return !0;
      }
      function _d(e, t) {
        return sn(e, t);
      }
      function Fd(e, t, i) {
        i = typeof i == "function" ? i : n;
        var l = i ? i(e, t) : n;
        return l === n ? sn(e, t, n, i) : !!l;
      }
      function Uo(e) {
        if (!Ze(e))
          return !1;
        var t = dt(e);
        return t == Sa || t == pa || typeof e.message == "string" && typeof e.name == "string" && !gn(e);
      }
      function Cd(e) {
        return typeof e == "number" && wc(e);
      }
      function Ea(e) {
        if (!xe(e))
          return !1;
        var t = dt(e);
        return t == ra || t == wa || t == ka || t == tn;
      }
      function Iu(e) {
        return typeof e == "number" && e == pe(e);
      }
      function mi(e) {
        return typeof e == "number" && e > -1 && e % 1 == 0 && e <= pt;
      }
      function xe(e) {
        var t = typeof e;
        return e != null && (t == "object" || t == "function");
      }
      function Ze(e) {
        return e != null && typeof e == "object";
      }
      var Ru = Xl ? Et(Xl) : WS;
      function vd(e, t) {
        return e === t || So(e, t, Ho(t));
      }
      function Bd(e, t, i) {
        return i = typeof i == "function" ? i : n, So(e, t, Ho(t), i);
      }
      function bd(e) {
        return Ku(e) && e != +e;
      }
      function Wd(e) {
        if (S0(e))
          throw new fe(u);
        return vc(e);
      }
      function Hd(e) {
        return e === null;
      }
      function Md(e) {
        return e == null;
      }
      function Ku(e) {
        return typeof e == "number" || Ze(e) && dt(e) == ir;
      }
      function gn(e) {
        if (!Ze(e) || dt(e) != Zt)
          return !1;
        var t = zn(e);
        if (t === null)
          return !0;
        var i = We.call(t, "constructor") && t.constructor;
        return typeof i == "function" && i instanceof i && Un.call(i) == Bp;
      }
      var xo = $l ? Et($l) : HS;
      function Ed(e) {
        return Iu(e) && e >= -pt && e <= pt;
      }
      var Nu = Vl ? Et(Vl) : MS;
      function Li(e) {
        return typeof e == "string" || !he(e) && Ze(e) && dt(e) == cr;
      }
      function Rt(e) {
        return typeof e == "symbol" || Ze(e) && dt(e) == _r;
      }
      var xr = jl ? Et(jl) : ES;
      function Id(e) {
        return e === n;
      }
      function Rd(e) {
        return Ze(e) && st(e) == ur;
      }
      function Kd(e) {
        return Ze(e) && dt(e) == Z;
      }
      var Nd = fi(go), Od = fi(function(e, t) {
        return e <= t;
      });
      function Ou(e) {
        if (!e)
          return [];
        if (kt(e))
          return Li(e) ? ia(e) : Dt(e);
        if (rn && e[rn])
          return gp(e[rn]());
        var t = st(e), i = t == Lt ? ro : t == it ? On : Yr;
        return i(e);
      }
      function Ia(e) {
        if (!e)
          return e === 0 ? e : 0;
        if (e = jt(e), e === ft || e === -ft) {
          var t = e < 0 ? -1 : 1;
          return t * St;
        }
        return e === e ? e : 0;
      }
      function pe(e) {
        var t = Ia(e), i = t % 1;
        return t === t ? i ? t - i : t : 0;
      }
      function Pu(e) {
        return e ? Sr(pe(e), 0, $e) : 0;
      }
      function jt(e) {
        if (typeof e == "number")
          return e;
        if (Rt(e))
          return aa;
        if (xe(e)) {
          var t = typeof e.valueOf == "function" ? e.valueOf() : e;
          e = xe(t) ? t + "" : t;
        }
        if (typeof e != "string")
          return e === 0 ? e : +e;
        e = ic(e);
        var i = Ls.test(e);
        return i || ys.test(e) ? ep(e.slice(2), i ? 2 : 8) : ms.test(e) ? aa : +e;
      }
      function Gu(e) {
        return Aa(e, _t(e));
      }
      function Pd(e) {
        return e ? Sr(pe(e), -pt, pt) : e === 0 ? e : 0;
      }
      function ve(e) {
        return e == null ? "" : It(e);
      }
      var Gd = Pr(function(e, t) {
        if (wn(t) || kt(t)) {
          Aa(t, at(t), e);
          return;
        }
        for (var i in t)
          We.call(t, i) && un(e, i, t[i]);
      }), Uu = Pr(function(e, t) {
        Aa(t, _t(t), e);
      }), Ti = Pr(function(e, t, i, l) {
        Aa(t, _t(t), e, l);
      }), Ud = Pr(function(e, t, i, l) {
        Aa(t, at(t), e, l);
      }), xd = Ha(uo);
      function Yd(e, t) {
        var i = Or(e);
        return t == null ? i : Lc(i, t);
      }
      var Zd = we(function(e, t) {
        e = He(e);
        var i = -1, l = t.length, f = l > 2 ? t[2] : n;
        for (f && gt(t[0], t[1], f) && (l = 1); ++i < l; )
          for (var S = t[i], d = _t(S), T = -1, k = d.length; ++T < k; ) {
            var W = d[T], M = e[W];
            (M === n || la(M, Rr[W]) && !We.call(e, W)) && (e[W] = S[W]);
          }
        return e;
      }), zd = we(function(e) {
        return e.push(n, iu), Mt(xu, n, e);
      });
      function Jd(e, t) {
        return tc(e, $(t, 3), ga);
      }
      function Qd(e, t) {
        return tc(e, $(t, 3), ho);
      }
      function qd(e, t) {
        return e == null ? e : fo(e, $(t, 3), _t);
      }
      function Xd(e, t) {
        return e == null ? e : _c(e, $(t, 3), _t);
      }
      function $d(e, t) {
        return e && ga(e, $(t, 3));
      }
      function Vd(e, t) {
        return e && ho(e, $(t, 3));
      }
      function jd(e) {
        return e == null ? [] : ai(e, at(e));
      }
      function e1(e) {
        return e == null ? [] : ai(e, _t(e));
      }
      function Yo(e, t, i) {
        var l = e == null ? n : wr(e, t);
        return l === n ? i : l;
      }
      function t1(e, t) {
        return e != null && cu(e, t, kS);
      }
      function Zo(e, t) {
        return e != null && cu(e, t, _S);
      }
      var a1 = eu(function(e, t, i) {
        t != null && typeof t.toString != "function" && (t = xn.call(t)), e[t] = i;
      }, Jo(Ft)), r1 = eu(function(e, t, i) {
        t != null && typeof t.toString != "function" && (t = xn.call(t)), We.call(e, t) ? e[t].push(i) : e[t] = [i];
      }, $), n1 = we(hn);
      function at(e) {
        return kt(e) ? Ac(e) : wo(e);
      }
      function _t(e) {
        return kt(e) ? Ac(e, !0) : IS(e);
      }
      function i1(e, t) {
        var i = {};
        return t = $(t, 3), ga(e, function(l, f, S) {
          ba(i, t(l, f, S), l);
        }), i;
      }
      function o1(e, t) {
        var i = {};
        return t = $(t, 3), ga(e, function(l, f, S) {
          ba(i, f, t(l, f, S));
        }), i;
      }
      var l1 = Pr(function(e, t, i) {
        ri(e, t, i);
      }), xu = Pr(function(e, t, i, l) {
        ri(e, t, i, l);
      }), c1 = Ha(function(e, t) {
        var i = {};
        if (e == null)
          return i;
        var l = !1;
        t = Pe(t, function(S) {
          return S = Qa(S, e), l || (l = S.length > 1), S;
        }), Aa(e, bo(e), i), l && (i = Xt(i, L | y | _, a0));
        for (var f = t.length; f--; )
          yo(i, t[f]);
        return i;
      });
      function u1(e, t) {
        return Yu(e, Ai($(t)));
      }
      var f1 = Ha(function(e, t) {
        return e == null ? {} : KS(e, t);
      });
      function Yu(e, t) {
        if (e == null)
          return {};
        var i = Pe(bo(e), function(l) {
          return [l];
        });
        return t = $(t), Ic(e, i, function(l, f) {
          return t(l, f[0]);
        });
      }
      function h1(e, t, i) {
        t = Qa(t, e);
        var l = -1, f = t.length;
        for (f || (f = 1, e = n); ++l < f; ) {
          var S = e == null ? n : e[ma(t[l])];
          S === n && (l = f, S = i), e = Ea(S) ? S.call(e) : S;
        }
        return e;
      }
      function s1(e, t, i) {
        return e == null ? e : pn(e, t, i);
      }
      function p1(e, t, i, l) {
        return l = typeof l == "function" ? l : n, e == null ? e : pn(e, t, i, l);
      }
      var Zu = ru(at), zu = ru(_t);
      function S1(e, t, i) {
        var l = he(e), f = l || Xa(e) || xr(e);
        if (t = $(t, 4), i == null) {
          var S = e && e.constructor;
          f ? i = l ? new S() : [] : xe(e) ? i = Ea(S) ? Or(zn(e)) : {} : i = {};
        }
        return (f ? Jt : ga)(e, function(d, T, k) {
          return t(i, d, T, k);
        }), i;
      }
      function w1(e, t) {
        return e == null ? !0 : yo(e, t);
      }
      function d1(e, t, i) {
        return e == null ? e : Pc(e, t, _o(i));
      }
      function g1(e, t, i, l) {
        return l = typeof l == "function" ? l : n, e == null ? e : Pc(e, t, _o(i), l);
      }
      function Yr(e) {
        return e == null ? [] : ao(e, at(e));
      }
      function A1(e) {
        return e == null ? [] : ao(e, _t(e));
      }
      function m1(e, t, i) {
        return i === n && (i = t, t = n), i !== n && (i = jt(i), i = i === i ? i : 0), t !== n && (t = jt(t), t = t === t ? t : 0), Sr(jt(e), t, i);
      }
      function L1(e, t, i) {
        return t = Ia(t), i === n ? (i = t, t = 0) : i = Ia(i), e = jt(e), FS(e, t, i);
      }
      function T1(e, t, i) {
        if (i && typeof i != "boolean" && gt(e, t, i) && (t = i = n), i === n && (typeof t == "boolean" ? (i = t, t = n) : typeof e == "boolean" && (i = e, e = n)), e === n && t === n ? (e = 0, t = 1) : (e = Ia(e), t === n ? (t = e, e = 0) : t = Ia(t)), e > t) {
          var l = e;
          e = t, t = l;
        }
        if (i || e % 1 || t % 1) {
          var f = dc();
          return ht(e + f * (t - e + js("1e-" + ((f + "").length - 1))), t);
        }
        return mo(e, t);
      }
      var y1 = Gr(function(e, t, i) {
        return t = t.toLowerCase(), e + (i ? Ju(t) : t);
      });
      function Ju(e) {
        return zo(ve(e).toLowerCase());
      }
      function Qu(e) {
        return e = ve(e), e && e.replace(ks, sp).replace(xs, "");
      }
      function D1(e, t, i) {
        e = ve(e), t = It(t);
        var l = e.length;
        i = i === n ? l : Sr(pe(i), 0, l);
        var f = i;
        return i -= t.length, i >= 0 && e.slice(i, f) == t;
      }
      function k1(e) {
        return e = ve(e), e && yt.test(e) ? e.replace(da, pp) : e;
      }
      function _1(e) {
        return e = ve(e), e && Hn.test(e) ? e.replace(Ga, "\\$&") : e;
      }
      var F1 = Gr(function(e, t, i) {
        return e + (i ? "-" : "") + t.toLowerCase();
      }), C1 = Gr(function(e, t, i) {
        return e + (i ? " " : "") + t.toLowerCase();
      }), v1 = $c("toLowerCase");
      function B1(e, t, i) {
        e = ve(e), t = pe(t);
        var l = t ? Er(e) : 0;
        if (!t || l >= t)
          return e;
        var f = (t - l) / 2;
        return ui(Xn(f), i) + e + ui(qn(f), i);
      }
      function b1(e, t, i) {
        e = ve(e), t = pe(t);
        var l = t ? Er(e) : 0;
        return t && l < t ? e + ui(t - l, i) : e;
      }
      function W1(e, t, i) {
        e = ve(e), t = pe(t);
        var l = t ? Er(e) : 0;
        return t && l < t ? ui(t - l, i) + e : e;
      }
      function H1(e, t, i) {
        return i || t == null ? t = 0 : t && (t = +t), Op(ve(e).replace(br, ""), t || 0);
      }
      function M1(e, t, i) {
        return (i ? gt(e, t, i) : t === n) ? t = 1 : t = pe(t), Lo(ve(e), t);
      }
      function E1() {
        var e = arguments, t = ve(e[0]);
        return e.length < 3 ? t : t.replace(e[1], e[2]);
      }
      var I1 = Gr(function(e, t, i) {
        return e + (i ? "_" : "") + t.toLowerCase();
      });
      function R1(e, t, i) {
        return i && typeof i != "number" && gt(e, t, i) && (t = i = n), i = i === n ? $e : i >>> 0, i ? (e = ve(e), e && (typeof t == "string" || t != null && !xo(t)) && (t = It(t), !t && Mr(e)) ? qa(ia(e), 0, i) : e.split(t, i)) : [];
      }
      var K1 = Gr(function(e, t, i) {
        return e + (i ? " " : "") + zo(t);
      });
      function N1(e, t, i) {
        return e = ve(e), i = i == null ? 0 : Sr(pe(i), 0, e.length), t = It(t), e.slice(i, i + t.length) == t;
      }
      function O1(e, t, i) {
        var l = s.templateSettings;
        i && gt(e, t, i) && (t = n), e = ve(e), t = Ti({}, t, l, nu);
        var f = Ti({}, t.imports, l.imports, nu), S = at(f), d = ao(f, S), T, k, W = 0, M = t.interpolate || En, R = "__p += '", P = no(
          (t.escape || En).source + "|" + M.source + "|" + (M === vr ? As : En).source + "|" + (t.evaluate || En).source + "|$",
          "g"
        ), Y = "//# sourceURL=" + (We.call(t, "sourceURL") ? (t.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++Qs + "]") + `
`;
        e.replace(P, function(te, Ae, ye, Kt, At, Nt) {
          return ye || (ye = Kt), R += e.slice(W, Nt).replace(_s, Sp), Ae && (T = !0, R += `' +
__e(` + Ae + `) +
'`), At && (k = !0, R += `';
` + At + `;
__p += '`), ye && (R += `' +
((__t = (` + ye + `)) == null ? '' : __t) +
'`), W = Nt + te.length, te;
        }), R += `';
`;
        var ee = We.call(t, "variable") && t.variable;
        if (!ee)
          R = `with (obj) {
` + R + `
}
`;
        else if (ds.test(ee))
          throw new fe(p);
        R = (k ? R.replace(wt, "") : R).replace(na, "$1").replace(_a, "$1;"), R = "function(" + (ee || "obj") + `) {
` + (ee ? "" : `obj || (obj = {});
`) + "var __t, __p = ''" + (T ? ", __e = _.escape" : "") + (k ? `, __j = Array.prototype.join;
function print() { __p += __j.call(arguments, '') }
` : `;
`) + R + `return __p
}`;
        var Se = Xu(function() {
          return Fe(S, Y + "return " + R).apply(n, d);
        });
        if (Se.source = R, Uo(Se))
          throw Se;
        return Se;
      }
      function P1(e) {
        return ve(e).toLowerCase();
      }
      function G1(e) {
        return ve(e).toUpperCase();
      }
      function U1(e, t, i) {
        if (e = ve(e), e && (i || t === n))
          return ic(e);
        if (!e || !(t = It(t)))
          return e;
        var l = ia(e), f = ia(t), S = oc(l, f), d = lc(l, f) + 1;
        return qa(l, S, d).join("");
      }
      function x1(e, t, i) {
        if (e = ve(e), e && (i || t === n))
          return e.slice(0, uc(e) + 1);
        if (!e || !(t = It(t)))
          return e;
        var l = ia(e), f = lc(l, ia(t)) + 1;
        return qa(l, 0, f).join("");
      }
      function Y1(e, t, i) {
        if (e = ve(e), e && (i || t === n))
          return e.replace(br, "");
        if (!e || !(t = It(t)))
          return e;
        var l = ia(e), f = oc(l, ia(t));
        return qa(l, f).join("");
      }
      function Z1(e, t) {
        var i = H, l = K;
        if (xe(t)) {
          var f = "separator" in t ? t.separator : f;
          i = "length" in t ? pe(t.length) : i, l = "omission" in t ? It(t.omission) : l;
        }
        e = ve(e);
        var S = e.length;
        if (Mr(e)) {
          var d = ia(e);
          S = d.length;
        }
        if (i >= S)
          return e;
        var T = i - Er(l);
        if (T < 1)
          return l;
        var k = d ? qa(d, 0, T).join("") : e.slice(0, T);
        if (f === n)
          return k + l;
        if (d && (T += k.length - T), xo(f)) {
          if (e.slice(T).search(f)) {
            var W, M = k;
            for (f.global || (f = no(f.source, ve(Cl.exec(f)) + "g")), f.lastIndex = 0; W = f.exec(M); )
              var R = W.index;
            k = k.slice(0, R === n ? T : R);
          }
        } else if (e.indexOf(It(f), T) != T) {
          var P = k.lastIndexOf(f);
          P > -1 && (k = k.slice(0, P));
        }
        return k + l;
      }
      function z1(e) {
        return e = ve(e), e && Fr.test(e) ? e.replace(Tt, Tp) : e;
      }
      var J1 = Gr(function(e, t, i) {
        return e + (i ? " " : "") + t.toUpperCase();
      }), zo = $c("toUpperCase");
      function qu(e, t, i) {
        return e = ve(e), t = i ? n : t, t === n ? dp(e) ? kp(e) : lp(e) : e.match(t) || [];
      }
      var Xu = we(function(e, t) {
        try {
          return Mt(e, n, t);
        } catch (i) {
          return Uo(i) ? i : new fe(i);
        }
      }), Q1 = Ha(function(e, t) {
        return Jt(t, function(i) {
          i = ma(i), ba(e, i, Po(e[i], e));
        }), e;
      });
      function q1(e) {
        var t = e == null ? 0 : e.length, i = $();
        return e = t ? Pe(e, function(l) {
          if (typeof l[1] != "function")
            throw new Qt(h);
          return [i(l[0]), l[1]];
        }) : [], we(function(l) {
          for (var f = -1; ++f < t; ) {
            var S = e[f];
            if (Mt(S[0], this, l))
              return Mt(S[1], this, l);
          }
        });
      }
      function X1(e) {
        return TS(Xt(e, L));
      }
      function Jo(e) {
        return function() {
          return e;
        };
      }
      function $1(e, t) {
        return e == null || e !== e ? t : e;
      }
      var V1 = jc(), j1 = jc(!0);
      function Ft(e) {
        return e;
      }
      function Qo(e) {
        return Bc(typeof e == "function" ? e : Xt(e, L));
      }
      function eg(e) {
        return Wc(Xt(e, L));
      }
      function tg(e, t) {
        return Hc(e, Xt(t, L));
      }
      var ag = we(function(e, t) {
        return function(i) {
          return hn(i, e, t);
        };
      }), rg = we(function(e, t) {
        return function(i) {
          return hn(e, i, t);
        };
      });
      function qo(e, t, i) {
        var l = at(t), f = ai(t, l);
        i == null && !(xe(t) && (f.length || !l.length)) && (i = t, t = e, e = this, f = ai(t, at(t)));
        var S = !(xe(i) && "chain" in i) || !!i.chain, d = Ea(e);
        return Jt(f, function(T) {
          var k = t[T];
          e[T] = k, d && (e.prototype[T] = function() {
            var W = this.__chain__;
            if (S || W) {
              var M = e(this.__wrapped__), R = M.__actions__ = Dt(this.__actions__);
              return R.push({ func: k, args: arguments, thisArg: e }), M.__chain__ = W, M;
            }
            return k.apply(e, xa([this.value()], arguments));
          });
        }), e;
      }
      function ng() {
        return ot._ === this && (ot._ = bp), this;
      }
      function Xo() {
      }
      function ig(e) {
        return e = pe(e), we(function(t) {
          return Mc(t, e);
        });
      }
      var og = Co(Pe), lg = Co(ec), cg = Co($i);
      function $u(e) {
        return Eo(e) ? Vi(ma(e)) : NS(e);
      }
      function ug(e) {
        return function(t) {
          return e == null ? n : wr(e, t);
        };
      }
      var fg = tu(), hg = tu(!0);
      function $o() {
        return [];
      }
      function Vo() {
        return !1;
      }
      function sg() {
        return {};
      }
      function pg() {
        return "";
      }
      function Sg() {
        return !0;
      }
      function wg(e, t) {
        if (e = pe(e), e < 1 || e > pt)
          return [];
        var i = $e, l = ht(e, $e);
        t = $(t), e -= $e;
        for (var f = to(l, t); ++i < e; )
          t(i);
        return f;
      }
      function dg(e) {
        return he(e) ? Pe(e, ma) : Rt(e) ? [e] : Dt(gu(ve(e)));
      }
      function gg(e) {
        var t = ++vp;
        return ve(e) + t;
      }
      var Ag = ci(function(e, t) {
        return e + t;
      }, 0), mg = vo("ceil"), Lg = ci(function(e, t) {
        return e / t;
      }, 1), Tg = vo("floor");
      function yg(e) {
        return e && e.length ? ti(e, Ft, so) : n;
      }
      function Dg(e, t) {
        return e && e.length ? ti(e, $(t, 2), so) : n;
      }
      function kg(e) {
        return rc(e, Ft);
      }
      function _g(e, t) {
        return rc(e, $(t, 2));
      }
      function Fg(e) {
        return e && e.length ? ti(e, Ft, go) : n;
      }
      function Cg(e, t) {
        return e && e.length ? ti(e, $(t, 2), go) : n;
      }
      var vg = ci(function(e, t) {
        return e * t;
      }, 1), Bg = vo("round"), bg = ci(function(e, t) {
        return e - t;
      }, 0);
      function Wg(e) {
        return e && e.length ? eo(e, Ft) : 0;
      }
      function Hg(e, t) {
        return e && e.length ? eo(e, $(t, 2)) : 0;
      }
      return s.after = ed, s.ary = vu, s.assign = Gd, s.assignIn = Uu, s.assignInWith = Ti, s.assignWith = Ud, s.at = xd, s.before = Bu, s.bind = Po, s.bindAll = Q1, s.bindKey = bu, s.castArray = sd, s.chain = _u, s.chunk = T0, s.compact = y0, s.concat = D0, s.cond = q1, s.conforms = X1, s.constant = Jo, s.countBy = Ww, s.create = Yd, s.curry = Wu, s.curryRight = Hu, s.debounce = Mu, s.defaults = Zd, s.defaultsDeep = zd, s.defer = td, s.delay = ad, s.difference = k0, s.differenceBy = _0, s.differenceWith = F0, s.drop = C0, s.dropRight = v0, s.dropRightWhile = B0, s.dropWhile = b0, s.fill = W0, s.filter = Mw, s.flatMap = Rw, s.flatMapDeep = Kw, s.flatMapDepth = Nw, s.flatten = Tu, s.flattenDeep = H0, s.flattenDepth = M0, s.flip = rd, s.flow = V1, s.flowRight = j1, s.fromPairs = E0, s.functions = jd, s.functionsIn = e1, s.groupBy = Ow, s.initial = R0, s.intersection = K0, s.intersectionBy = N0, s.intersectionWith = O0, s.invert = a1, s.invertBy = r1, s.invokeMap = Gw, s.iteratee = Qo, s.keyBy = Uw, s.keys = at, s.keysIn = _t, s.map = wi, s.mapKeys = i1, s.mapValues = o1, s.matches = eg, s.matchesProperty = tg, s.memoize = gi, s.merge = l1, s.mergeWith = xu, s.method = ag, s.methodOf = rg, s.mixin = qo, s.negate = Ai, s.nthArg = ig, s.omit = c1, s.omitBy = u1, s.once = nd, s.orderBy = xw, s.over = og, s.overArgs = id, s.overEvery = lg, s.overSome = cg, s.partial = Go, s.partialRight = Eu, s.partition = Yw, s.pick = f1, s.pickBy = Yu, s.property = $u, s.propertyOf = ug, s.pull = x0, s.pullAll = Du, s.pullAllBy = Y0, s.pullAllWith = Z0, s.pullAt = z0, s.range = fg, s.rangeRight = hg, s.rearg = od, s.reject = Jw, s.remove = J0, s.rest = ld, s.reverse = No, s.sampleSize = qw, s.set = s1, s.setWith = p1, s.shuffle = Xw, s.slice = Q0, s.sortBy = jw, s.sortedUniq = tw, s.sortedUniqBy = aw, s.split = R1, s.spread = cd, s.tail = rw, s.take = nw, s.takeRight = iw, s.takeRightWhile = ow, s.takeWhile = lw, s.tap = yw, s.throttle = ud, s.thru = Si, s.toArray = Ou, s.toPairs = Zu, s.toPairsIn = zu, s.toPath = dg, s.toPlainObject = Gu, s.transform = S1, s.unary = fd, s.union = cw, s.unionBy = uw, s.unionWith = fw, s.uniq = hw, s.uniqBy = sw, s.uniqWith = pw, s.unset = w1, s.unzip = Oo, s.unzipWith = ku, s.update = d1, s.updateWith = g1, s.values = Yr, s.valuesIn = A1, s.without = Sw, s.words = qu, s.wrap = hd, s.xor = ww, s.xorBy = dw, s.xorWith = gw, s.zip = Aw, s.zipObject = mw, s.zipObjectDeep = Lw, s.zipWith = Tw, s.entries = Zu, s.entriesIn = zu, s.extend = Uu, s.extendWith = Ti, qo(s, s), s.add = Ag, s.attempt = Xu, s.camelCase = y1, s.capitalize = Ju, s.ceil = mg, s.clamp = m1, s.clone = pd, s.cloneDeep = wd, s.cloneDeepWith = dd, s.cloneWith = Sd, s.conformsTo = gd, s.deburr = Qu, s.defaultTo = $1, s.divide = Lg, s.endsWith = D1, s.eq = la, s.escape = k1, s.escapeRegExp = _1, s.every = Hw, s.find = Ew, s.findIndex = mu, s.findKey = Jd, s.findLast = Iw, s.findLastIndex = Lu, s.findLastKey = Qd, s.floor = Tg, s.forEach = Fu, s.forEachRight = Cu, s.forIn = qd, s.forInRight = Xd, s.forOwn = $d, s.forOwnRight = Vd, s.get = Yo, s.gt = Ad, s.gte = md, s.has = t1, s.hasIn = Zo, s.head = yu, s.identity = Ft, s.includes = Pw, s.indexOf = I0, s.inRange = L1, s.invoke = n1, s.isArguments = Ar, s.isArray = he, s.isArrayBuffer = Ld, s.isArrayLike = kt, s.isArrayLikeObject = Je, s.isBoolean = Td, s.isBuffer = Xa, s.isDate = yd, s.isElement = Dd, s.isEmpty = kd, s.isEqual = _d, s.isEqualWith = Fd, s.isError = Uo, s.isFinite = Cd, s.isFunction = Ea, s.isInteger = Iu, s.isLength = mi, s.isMap = Ru, s.isMatch = vd, s.isMatchWith = Bd, s.isNaN = bd, s.isNative = Wd, s.isNil = Md, s.isNull = Hd, s.isNumber = Ku, s.isObject = xe, s.isObjectLike = Ze, s.isPlainObject = gn, s.isRegExp = xo, s.isSafeInteger = Ed, s.isSet = Nu, s.isString = Li, s.isSymbol = Rt, s.isTypedArray = xr, s.isUndefined = Id, s.isWeakMap = Rd, s.isWeakSet = Kd, s.join = P0, s.kebabCase = F1, s.last = Vt, s.lastIndexOf = G0, s.lowerCase = C1, s.lowerFirst = v1, s.lt = Nd, s.lte = Od, s.max = yg, s.maxBy = Dg, s.mean = kg, s.meanBy = _g, s.min = Fg, s.minBy = Cg, s.stubArray = $o, s.stubFalse = Vo, s.stubObject = sg, s.stubString = pg, s.stubTrue = Sg, s.multiply = vg, s.nth = U0, s.noConflict = ng, s.noop = Xo, s.now = di, s.pad = B1, s.padEnd = b1, s.padStart = W1, s.parseInt = H1, s.random = T1, s.reduce = Zw, s.reduceRight = zw, s.repeat = M1, s.replace = E1, s.result = h1, s.round = Bg, s.runInContext = D, s.sample = Qw, s.size = $w, s.snakeCase = I1, s.some = Vw, s.sortedIndex = q0, s.sortedIndexBy = X0, s.sortedIndexOf = $0, s.sortedLastIndex = V0, s.sortedLastIndexBy = j0, s.sortedLastIndexOf = ew, s.startCase = K1, s.startsWith = N1, s.subtract = bg, s.sum = Wg, s.sumBy = Hg, s.template = O1, s.times = wg, s.toFinite = Ia, s.toInteger = pe, s.toLength = Pu, s.toLower = P1, s.toNumber = jt, s.toSafeInteger = Pd, s.toString = ve, s.toUpper = G1, s.trim = U1, s.trimEnd = x1, s.trimStart = Y1, s.truncate = Z1, s.unescape = z1, s.uniqueId = gg, s.upperCase = J1, s.upperFirst = zo, s.each = Fu, s.eachRight = Cu, s.first = yu, qo(s, function() {
        var e = {};
        return ga(s, function(t, i) {
          We.call(s.prototype, i) || (e[i] = t);
        }), e;
      }(), { chain: !1 }), s.VERSION = o, Jt(["bind", "bindKey", "curry", "curryRight", "partial", "partialRight"], function(e) {
        s[e].placeholder = s;
      }), Jt(["drop", "take"], function(e, t) {
        Le.prototype[e] = function(i) {
          i = i === n ? 1 : et(pe(i), 0);
          var l = this.__filtered__ && !t ? new Le(this) : this.clone();
          return l.__filtered__ ? l.__takeCount__ = ht(i, l.__takeCount__) : l.__views__.push({
            size: ht(i, $e),
            type: e + (l.__dir__ < 0 ? "Right" : "")
          }), l;
        }, Le.prototype[e + "Right"] = function(i) {
          return this.reverse()[e](i).reverse();
        };
      }), Jt(["filter", "map", "takeWhile"], function(e, t) {
        var i = t + 1, l = i == Ee || i == se;
        Le.prototype[e] = function(f) {
          var S = this.clone();
          return S.__iteratees__.push({
            iteratee: $(f, 3),
            type: i
          }), S.__filtered__ = S.__filtered__ || l, S;
        };
      }), Jt(["head", "last"], function(e, t) {
        var i = "take" + (t ? "Right" : "");
        Le.prototype[e] = function() {
          return this[i](1).value()[0];
        };
      }), Jt(["initial", "tail"], function(e, t) {
        var i = "drop" + (t ? "" : "Right");
        Le.prototype[e] = function() {
          return this.__filtered__ ? new Le(this) : this[i](1);
        };
      }), Le.prototype.compact = function() {
        return this.filter(Ft);
      }, Le.prototype.find = function(e) {
        return this.filter(e).head();
      }, Le.prototype.findLast = function(e) {
        return this.reverse().find(e);
      }, Le.prototype.invokeMap = we(function(e, t) {
        return typeof e == "function" ? new Le(this) : this.map(function(i) {
          return hn(i, e, t);
        });
      }), Le.prototype.reject = function(e) {
        return this.filter(Ai($(e)));
      }, Le.prototype.slice = function(e, t) {
        e = pe(e);
        var i = this;
        return i.__filtered__ && (e > 0 || t < 0) ? new Le(i) : (e < 0 ? i = i.takeRight(-e) : e && (i = i.drop(e)), t !== n && (t = pe(t), i = t < 0 ? i.dropRight(-t) : i.take(t - e)), i);
      }, Le.prototype.takeRightWhile = function(e) {
        return this.reverse().takeWhile(e).reverse();
      }, Le.prototype.toArray = function() {
        return this.take($e);
      }, ga(Le.prototype, function(e, t) {
        var i = /^(?:filter|find|map|reject)|While$/.test(t), l = /^(?:head|last)$/.test(t), f = s[l ? "take" + (t == "last" ? "Right" : "") : t], S = l || /^find/.test(t);
        f && (s.prototype[t] = function() {
          var d = this.__wrapped__, T = l ? [1] : arguments, k = d instanceof Le, W = T[0], M = k || he(d), R = function(Ae) {
            var ye = f.apply(s, xa([Ae], T));
            return l && P ? ye[0] : ye;
          };
          M && i && typeof W == "function" && W.length != 1 && (k = M = !1);
          var P = this.__chain__, Y = !!this.__actions__.length, ee = S && !P, Se = k && !Y;
          if (!S && M) {
            d = Se ? d : new Le(this);
            var te = e.apply(d, T);
            return te.__actions__.push({ func: Si, args: [R], thisArg: n }), new qt(te, P);
          }
          return ee && Se ? e.apply(this, T) : (te = this.thru(R), ee ? l ? te.value()[0] : te.value() : te);
        });
      }), Jt(["pop", "push", "shift", "sort", "splice", "unshift"], function(e) {
        var t = Pn[e], i = /^(?:push|sort|unshift)$/.test(e) ? "tap" : "thru", l = /^(?:pop|shift)$/.test(e);
        s.prototype[e] = function() {
          var f = arguments;
          if (l && !this.__chain__) {
            var S = this.value();
            return t.apply(he(S) ? S : [], f);
          }
          return this[i](function(d) {
            return t.apply(he(d) ? d : [], f);
          });
        };
      }), ga(Le.prototype, function(e, t) {
        var i = s[t];
        if (i) {
          var l = i.name + "";
          We.call(Nr, l) || (Nr[l] = []), Nr[l].push({ name: t, func: i });
        }
      }), Nr[li(n, I).name] = [{
        name: "wrapper",
        func: n
      }], Le.prototype.clone = zp, Le.prototype.reverse = Jp, Le.prototype.value = Qp, s.prototype.at = Dw, s.prototype.chain = kw, s.prototype.commit = _w, s.prototype.next = Fw, s.prototype.plant = vw, s.prototype.reverse = Bw, s.prototype.toJSON = s.prototype.valueOf = s.prototype.value = bw, s.prototype.first = s.prototype.head, rn && (s.prototype[rn] = Cw), s;
    }, Ir = _p();
    fr ? ((fr.exports = Ir)._ = Ir, Ji._ = Ir) : ot._ = Ir;
  }).call(An);
})(Ei, Ei.exports);
var nf = Ei.exports;
const Zg = (a) => {
  const r = Tl[a];
  if (!r)
    return;
  const n = [
    [r.leftXBoundary, r.lowerYBoundary],
    [r.rightXBoundary, r.upperYBoundary]
  ];
  return [
    [n[0][0], n[0][1]],
    [n[1][0], n[1][1]]
  ];
}, sl = (a) => {
  const r = Zg(a);
  if (!r)
    return;
  const n = 5, o = r[1][0] - r[0][0], c = r[1][1] - r[0][1];
  return [
    [r[0][0] + o / n, r[0][1] + c / n],
    [r[1][0] - o / n, r[1][1] - c / n]
  ];
}, zr = [];
function zg(a, r = ct) {
  let n;
  const o = /* @__PURE__ */ new Set();
  function c(p) {
    if (tr(a, p) && (a = p, n)) {
      const w = !zr.length;
      for (const g of o)
        g[1](), zr.push(g, a);
      if (w) {
        for (let g = 0; g < zr.length; g += 2)
          zr[g][0](zr[g + 1]);
        zr.length = 0;
      }
    }
  }
  function u(p) {
    c(p(a));
  }
  function h(p, w = ct) {
    const g = [p, w];
    return o.add(g), o.size === 1 && (n = r(c) || ct), p(a), () => {
      o.delete(g), o.size === 0 && n && (n(), n = null);
    };
  }
  return { set: c, update: u, subscribe: h };
}
const Jg = zg(null);
function of(a, r, n) {
  const o = a.slice();
  return o[11] = r[n], o;
}
function lf(a) {
  let r, n, o, c, u, h, p, w = (
    /*showBounds*/
    a[0] && cf(a)
  ), g = (
    /*platforms*/
    a[3]
  ), A = [];
  for (let _ = 0; _ < g.length; _ += 1)
    A[_] = uf(of(a, g, _));
  let L = (
    /*stage*/
    a[1].getRandallPosition && ff(a)
  ), y = (
    /*offStageZone*/
    a[4] && /*showBounds*/
    a[0] && hf(a)
  );
  return {
    c() {
      w && w.c(), r = vt(), n = le("polyline"), c = vt();
      for (let _ = 0; _ < A.length; _ += 1)
        A[_].c();
      u = vt(), L && L.c(), h = vt(), y && y.c(), p = rt(), m(n, "points", o = /*stage*/
      a[1].mainStage.join(" "));
    },
    m(_, v) {
      w && w.m(_, v), re(_, r, v), re(_, n, v), re(_, c, v);
      for (let C = 0; C < A.length; C += 1)
        A[C] && A[C].m(_, v);
      re(_, u, v), L && L.m(_, v), re(_, h, v), y && y.m(_, v), re(_, p, v);
    },
    p(_, v) {
      if (/*showBounds*/
      _[0] ? w ? w.p(_, v) : (w = cf(_), w.c(), w.m(r.parentNode, r)) : w && (w.d(1), w = null), v & /*stage*/
      2 && o !== (o = /*stage*/
      _[1].mainStage.join(" ")) && m(n, "points", o), v & /*platforms*/
      8) {
        g = /*platforms*/
        _[3];
        let C;
        for (C = 0; C < g.length; C += 1) {
          const E = of(_, g, C);
          A[C] ? A[C].p(E, v) : (A[C] = uf(E), A[C].c(), A[C].m(u.parentNode, u));
        }
        for (; C < A.length; C += 1)
          A[C].d(1);
        A.length = g.length;
      }
      /*stage*/
      _[1].getRandallPosition ? L ? L.p(_, v) : (L = ff(_), L.c(), L.m(h.parentNode, h)) : L && (L.d(1), L = null), /*offStageZone*/
      _[4] && /*showBounds*/
      _[0] ? y ? y.p(_, v) : (y = hf(_), y.c(), y.m(p.parentNode, p)) : y && (y.d(1), y = null);
    },
    d(_) {
      w && w.d(_), _ && V(r), _ && V(n), _ && V(c), Dn(A, _), _ && V(u), L && L.d(_), _ && V(h), y && y.d(_), _ && V(p);
    }
  };
}
function cf(a) {
  let r, n, o, c, u;
  return {
    c() {
      r = le("rect"), m(r, "x", n = /*stage*/
      a[1].blastZones[0][0]), m(r, "y", o = /*stage*/
      a[1].blastZones[0][1]), m(r, "width", c = /*stage*/
      a[1].blastZones[1][0] - /*stage*/
      a[1].blastZones[0][0]), m(r, "height", u = /*stage*/
      a[1].blastZones[1][1] - /*stage*/
      a[1].blastZones[0][1]);
    },
    m(h, p) {
      re(h, r, p);
    },
    p(h, p) {
      p & /*stage*/
      2 && n !== (n = /*stage*/
      h[1].blastZones[0][0]) && m(r, "x", n), p & /*stage*/
      2 && o !== (o = /*stage*/
      h[1].blastZones[0][1]) && m(r, "y", o), p & /*stage*/
      2 && c !== (c = /*stage*/
      h[1].blastZones[1][0] - /*stage*/
      h[1].blastZones[0][0]) && m(r, "width", c), p & /*stage*/
      2 && u !== (u = /*stage*/
      h[1].blastZones[1][1] - /*stage*/
      h[1].blastZones[0][1]) && m(r, "height", u);
    },
    d(h) {
      h && V(r);
    }
  };
}
function uf(a) {
  let r, n;
  return {
    c() {
      r = le("polyline"), m(r, "points", n = /*platform*/
      a[11].join(" "));
    },
    m(o, c) {
      re(o, r, c);
    },
    p(o, c) {
      c & /*platforms*/
      8 && n !== (n = /*platform*/
      o[11].join(" ")) && m(r, "points", n);
    },
    d(o) {
      o && V(r);
    }
  };
}
function ff(a) {
  let r, n;
  return {
    c() {
      var o, c, u;
      r = le("polyline"), m(r, "points", n = /*stage*/
      (u = (c = a[1]) == null ? void 0 : c.getRandallPosition(
        /*effFrame*/
        ((o = a[2]) == null ? void 0 : o.frame) ?? 0
      )) == null ? void 0 : u.join(" "));
    },
    m(o, c) {
      re(o, r, c);
    },
    p(o, c) {
      var u, h, p;
      c & /*stage, effFrame*/
      6 && n !== (n = /*stage*/
      (p = (h = o[1]) == null ? void 0 : h.getRandallPosition(
        /*effFrame*/
        ((u = o[2]) == null ? void 0 : u.frame) ?? 0
      )) == null ? void 0 : p.join(" ")) && m(r, "points", n);
    },
    d(o) {
      o && V(r);
    }
  };
}
function hf(a) {
  let r, n, o, c, u;
  return {
    c() {
      r = le("rect"), m(r, "class", "opacity-50"), m(r, "x", n = /*offStageZone*/
      a[4][0][0]), m(r, "y", o = /*offStageZone*/
      a[4][0][1]), m(r, "width", c = /*offStageZone*/
      a[4][1][0] - /*offStageZone*/
      a[4][0][0]), m(r, "height", u = /*offStageZone*/
      a[4][1][1] - /*offStageZone*/
      a[4][0][1]);
    },
    m(h, p) {
      re(h, r, p);
    },
    p(h, p) {
      p & /*offStageZone*/
      16 && n !== (n = /*offStageZone*/
      h[4][0][0]) && m(r, "x", n), p & /*offStageZone*/
      16 && o !== (o = /*offStageZone*/
      h[4][0][1]) && m(r, "y", o), p & /*offStageZone*/
      16 && c !== (c = /*offStageZone*/
      h[4][1][0] - /*offStageZone*/
      h[4][0][0]) && m(r, "width", c), p & /*offStageZone*/
      16 && u !== (u = /*offStageZone*/
      h[4][1][1] - /*offStageZone*/
      h[4][0][1]) && m(r, "height", u);
    },
    d(h) {
      h && V(r);
    }
  };
}
function Qg(a) {
  let r = !nf.isNil(
    /*stage*/
    a[1]
  ), n, o = r && lf(a);
  return {
    c() {
      o && o.c(), n = rt();
    },
    m(c, u) {
      o && o.m(c, u), re(c, n, u);
    },
    p(c, [u]) {
      u & /*stage*/
      2 && (r = !nf.isNil(
        /*stage*/
        c[1]
      )), r ? o ? o.p(c, u) : (o = lf(c), o.c(), o.m(n.parentNode, n)) : o && (o.d(1), o = null);
    },
    i: ct,
    o: ct,
    d(c) {
      o && o.d(c), c && V(n);
    }
  };
}
const sf = 2, qg = 0.80625, pf = 16.125, Sf = 22.125;
function wf(a, r) {
  return a.map((n) => `${n.split(",")[0].trim()}, ${r}`);
}
function Xg(a, r, n) {
  let o, c, u, h, p;
  Ig(a, Jg, (v) => n(10, p = v));
  let { showBounds: w = !0 } = r, { stageId: g } = r, { frame: A = void 0 } = r, L = pf, y = Sf, _ = null;
  return a.$$set = (v) => {
    "showBounds" in v && n(0, w = v.showBounds), "stageId" in v && n(5, g = v.stageId), "frame" in v && n(6, A = v.frame);
  }, a.$$.update = () => {
    if (a.$$.dirty & /*stageId*/
    32 && n(1, o = Tl[g]), a.$$.dirty & /*stageId*/
    32 && n(4, c = sl(g)), a.$$.dirty & /*frame, $gameFrame*/
    1088 && n(2, u = A ?? p), a.$$.dirty & /*stageId, effFrame, lastFodFrame*/
    548 && g === sf && u) {
      const v = u.frame ?? 0;
      (_ === null || v < _) && (n(7, L = pf), n(8, y = Sf)), n(9, _ = v);
      const C = u.stageEvents ?? [];
      for (const E of C)
        if (E && E.height != null && E.platform != null) {
          const I = E.height * qg;
          E.platform === 1 ? n(7, L = I) : E.platform === 0 && n(8, y = I);
        }
    }
    a.$$.dirty & /*stage, stageId, fodLeftY, fodRightY*/
    418 && n(3, h = (() => {
      if (!(o != null && o.platforms))
        return [];
      if (g !== sf)
        return o.platforms;
      const v = o.platforms.map((C) => [...C]);
      return v[0] && (v[0] = wf(o.platforms[0], L)), v[1] && (v[1] = wf(o.platforms[1], y)), v;
    })());
  }, [
    w,
    o,
    u,
    h,
    c,
    g,
    A,
    L,
    y,
    _,
    p
  ];
}
class Gh extends Cn {
  constructor(r) {
    super(), Fn(this, r, Xg, Qg, tr, { showBounds: 0, stageId: 5, frame: 6 });
  }
}
const df = (a) => `translate(${B(a.x)} ${B(a.y)}) scale(${B(a.flip ? -a.size : a.size)} ${B(a.size)}) rotate(${B(a.turn)})`, B = (a) => Math.round(a * 100) / 100, Gt = (a, r = 0, n = 1) => Math.min(n, Math.max(r, a)), me = (a, r, n = 0) => Math.sin((a / r + n) * 2 * Math.PI), de = (a, r, n) => Gt((a - r) / (n - r)), Bt = (a) => {
  const r = Math.sin(a * 127.1 + 11.7) * 43758.5453;
  return r - Math.floor(r);
}, $g = "#9ca3af", Uh = (a) => [1, 3, 5].map((r) => parseInt(a.slice(r, r + 2), 16)), gf = (a, r, n) => `#${Uh(a).map((o) => Math.round(o + (r - o) * n).toString(16).padStart(2, "0")).join("")}`, Vg = (a) => ({ light: gf(a, 255, 0.72), color: a, dark: gf(a, 0, 0.72) }), Af = (a) => {
  const [r, n, o] = Uh(a);
  return (0.299 * r + 0.587 * n + 0.114 * o) / 255;
}, el = /* @__PURE__ */ new Map(), mf = (a, r, n) => {
  const o = a + r + (n ?? "");
  return el.has(o) || el.set(o, Vg(r)[n ?? (a === r ? "color" : Af(a) > 0.8 ? "light" : Af(a) < 0.25 ? "dark" : "color")]), el.get(o);
}, jg = (a, r) => a.map(({ fill: n = "none", stroke: o, tone: c, ...u }) => ({ ...u, fill: n === "none" ? n : mf(n, r, c), stroke: o && mf(o, r, n === "none" ? c : void 0) })), e3 = "#141414", z = (a, r, n) => ({ d: a, fill: r, stroke: e3, width: 0.3, opacity: n }), N = (a, r, n) => ({ d: a, fill: r, opacity: n }), ae = (a, r, n, o) => ({ d: a, fill: "none", stroke: r, width: n, opacity: o }), Me = (a, r) => ({ ...r, tone: a }), Ue = (a, r) => [a * Math.cos(r * Math.PI / 180), a * Math.sin(r * Math.PI / 180)], ha = (a, r = !0) => `M${a.map(([n, o]) => `${B(n)} ${B(o)}`).join("L")}${r ? "Z" : ""}`, De = (a, r, n = 0, o = 0) => `M${B(n - a)} ${B(o)}a${B(a)} ${B(r)} 0 1 0 ${B(2 * a)} 0a${B(a)} ${B(r)} 0 1 0 ${B(-2 * a)} 0Z`, ce = (a, r = 0, n = 0) => De(a, a, r, n), Ut = (a, r, n, o) => `M${B(a)} ${B(r)}h${B(n)}v${B(o)}h${B(-n)}Z`, ke = (a, r, n, o = 90, c = 0, u = 0) => ha(Array.from({ length: a * 2 }, (h, p) => Ue(p % 2 ? r * n : r, o + p * 180 / a)).map(([h, p]) => [h + c, p + u])), Ii = (a, r, n, o = 0) => {
  const c = a * 0.7 * me(n, 7), u = r * (1 + 0.18 * me(n, 5, 0.3));
  return `M${B(o)} ${B(-a)}A${B(a)} ${B(a)} 0 0 1 ${B(o)} ${B(a)}Q${B(o - u * 0.45)} ${B(a * 0.95 + c * 0.3)} ${B(o - u)} ${B(c)}Q${B(o - u * 0.45)} ${B(-a * 0.95 + c * 0.3)} ${B(o)} ${B(-a)}Z`;
}, Da = (a, r, n, [o, c]) => [
  z(Ii(a, r, n), o),
  Me("light", N(Ii(a * 0.58, r * 0.55, n + 2), c))
], Xr = (a, r, n, o, c = 0, u = 0) => {
  const h = a / n, p = (g) => r * (0.55 + 0.45 * Math.sin(Math.PI * (g + 0.5) / n)) * (0.82 + 0.18 * me(o, 9, Bt(g))), w = (g) => {
    const A = c - a / 2 + g * h, L = A + h * (0.5 + 0.22 * me(o, 11, Bt(g + 9)));
    return `Q${B(A - h * 0.1)} ${B(u + p(g) * 0.55)} ${B(L)} ${B(u + p(g))}Q${B(A + h * 1.1)} ${B(u + p(g) * 0.5)} ${B(A + h)} ${B(u + (g === n - 1 ? 0 : r * 0.22))}`;
  };
  return `M${B(c - a / 2)} ${B(u)}${Array.from({ length: n }, (g, A) => w(A)).join("")}Z`;
}, pl = (a, r, n, o = 5) => {
  const c = Math.max(2, Math.round(a / o)), u = Math.floor(n / 2) * 31;
  return ha(Array.from({ length: c + 1 }, (h, p) => [a * p / c, p && p < c ? (Bt(u + p) - 0.5) * 2 * r : 0]), !1);
}, bt = (a, r, n, o) => {
  const c = Math.floor(o / 2) * 17;
  return Array.from({ length: a }, (u, h) => {
    const p = 360 * (h + Bt(c + h)) / a, w = (g) => r + (n - r) * g;
    return ha([Ue(w(0), p), Ue(w(0.4), p + 13), Ue(w(0.6), p - 9), Ue(w(1), p + 5)], !1);
  }).join("");
}, _n = (a, r, n, [o, c]) => {
  const u = a / r;
  if (u >= 1)
    return null;
  const h = n * (1 - 0.65 * (1 - Gt(u)) ** 8), p = 1 - de(u, 0.3, 0.75);
  return {
    opacity: 1 - Gt(u) ** 3,
    shapes: [
      ...[0, 1, 2, 3, 4, 5].map((w) => {
        const [g, A] = Ue(h * (0.35 + 0.3 * u), w * 60 + 20);
        return N(ce(h * (0.42 - 0.2 * u), g, A + u * 3), "#57534e", 0.55 * de(u, 0.1, 0.5));
      }),
      ...p > 0 ? [z(ke(11, h, 0.68, a * 2), o, p), Me("light", N(ke(9, h * 0.66, 0.7, -a * 3), c, p)), N(ce(h * 0.34 * p), "#ffffff", p)] : []
    ]
  };
};
function Lf(a, r, n) {
  const o = a.slice();
  return o[3] = r[n].d, o[4] = r[n].fill, o[5] = r[n].stroke, o[6] = r[n].width, o[7] = r[n].opacity, o;
}
function Tf(a) {
  let r, n, o, c, u, h;
  return {
    c() {
      r = le("path"), m(r, "d", n = /*d*/
      a[3]), m(r, "fill", o = /*fill*/
      a[4] ?? "none"), m(r, "stroke", c = /*stroke*/
      a[5]), m(r, "stroke-width", u = /*width*/
      a[6]), m(r, "opacity", h = /*opacity*/
      a[7]), m(r, "stroke-linejoin", "round"), m(r, "stroke-linecap", "round");
    },
    m(p, w) {
      re(p, r, w);
    },
    p(p, w) {
      w & /*shapes*/
      2 && n !== (n = /*d*/
      p[3]) && m(r, "d", n), w & /*shapes*/
      2 && o !== (o = /*fill*/
      p[4] ?? "none") && m(r, "fill", o), w & /*shapes*/
      2 && c !== (c = /*stroke*/
      p[5]) && m(r, "stroke", c), w & /*shapes*/
      2 && u !== (u = /*width*/
      p[6]) && m(r, "stroke-width", u), w & /*shapes*/
      2 && h !== (h = /*opacity*/
      p[7]) && m(r, "opacity", h);
    },
    d(p) {
      p && V(r);
    }
  };
}
function t3(a) {
  let r, n, o, c = (
    /*shapes*/
    a[1]
  ), u = [];
  for (let h = 0; h < c.length; h += 1)
    u[h] = Tf(Lf(a, c, h));
  return {
    c() {
      r = le("g");
      for (let h = 0; h < u.length; h += 1)
        u[h].c();
      m(r, "transform", n = df(
        /*art*/
        a[0]
      )), m(r, "opacity", o = /*art*/
      a[0].opacity);
    },
    m(h, p) {
      re(h, r, p);
      for (let w = 0; w < u.length; w += 1)
        u[w] && u[w].m(r, null);
    },
    p(h, [p]) {
      if (p & /*shapes*/
      2) {
        c = /*shapes*/
        h[1];
        let w;
        for (w = 0; w < c.length; w += 1) {
          const g = Lf(h, c, w);
          u[w] ? u[w].p(g, p) : (u[w] = Tf(g), u[w].c(), u[w].m(r, null));
        }
        for (; w < u.length; w += 1)
          u[w].d(1);
        u.length = c.length;
      }
      p & /*art*/
      1 && n !== (n = df(
        /*art*/
        h[0]
      )) && m(r, "transform", n), p & /*art*/
      1 && o !== (o = /*art*/
      h[0].opacity) && m(r, "opacity", o);
    },
    i: ct,
    o: ct,
    d(h) {
      h && V(r), Dn(u, h);
    }
  };
}
function a3(a, r, n) {
  let o, { art: c } = r, { color: u = null } = r;
  return a.$$set = (h) => {
    "art" in h && n(0, c = h.art), "color" in h && n(2, u = h.color);
  }, a.$$.update = () => {
    a.$$.dirty & /*color, art*/
    5 && n(1, o = u ? jg(c.shapes, u) : c.shapes);
  }, [c, o, u];
}
class yl extends Cn {
  constructor(r) {
    super(), Fn(this, r, a3, t3, tr, { art: 0, color: 2 });
  }
}
var Pt = Uint8Array, Qr = Uint16Array, r3 = Int32Array, xh = new Pt([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), Yh = new Pt([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), n3 = new Pt([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Zh = function(a, r) {
  for (var n = new Qr(31), o = 0; o < 31; ++o)
    n[o] = r += 1 << a[o - 1];
  for (var c = new r3(n[30]), o = 1; o < 30; ++o)
    for (var u = n[o]; u < n[o + 1]; ++u)
      c[u] = u - n[o] << 5 | o;
  return { b: n, r: c };
}, zh = Zh(xh, 2), Jh = zh.b, i3 = zh.r;
Jh[28] = 258, i3[258] = 28;
var o3 = Zh(Yh, 0), l3 = o3.b, Sl = new Qr(32768);
for (var Oe = 0; Oe < 32768; ++Oe) {
  var $a = (Oe & 43690) >> 1 | (Oe & 21845) << 1;
  $a = ($a & 52428) >> 2 | ($a & 13107) << 2, $a = ($a & 61680) >> 4 | ($a & 3855) << 4, Sl[Oe] = (($a & 65280) >> 8 | ($a & 255) << 8) >> 1;
}
var Tn = function(a, r, n) {
  for (var o = a.length, c = 0, u = new Qr(r); c < o; ++c)
    a[c] && ++u[a[c] - 1];
  var h = new Qr(r);
  for (c = 1; c < r; ++c)
    h[c] = h[c - 1] + u[c - 1] << 1;
  var p;
  if (n) {
    p = new Qr(1 << r);
    var w = 15 - r;
    for (c = 0; c < o; ++c)
      if (a[c])
        for (var g = c << 4 | a[c], A = r - a[c], L = h[a[c] - 1]++ << A, y = L | (1 << A) - 1; L <= y; ++L)
          p[Sl[L] >> w] = g;
  } else
    for (p = new Qr(o), c = 0; c < o; ++c)
      a[c] && (p[c] = Sl[h[a[c] - 1]++] >> 15 - a[c]);
  return p;
}, vn = new Pt(288);
for (var Oe = 0; Oe < 144; ++Oe)
  vn[Oe] = 8;
for (var Oe = 144; Oe < 256; ++Oe)
  vn[Oe] = 9;
for (var Oe = 256; Oe < 280; ++Oe)
  vn[Oe] = 7;
for (var Oe = 280; Oe < 288; ++Oe)
  vn[Oe] = 8;
var Qh = new Pt(32);
for (var Oe = 0; Oe < 32; ++Oe)
  Qh[Oe] = 5;
var c3 = /* @__PURE__ */ Tn(vn, 9, 1), u3 = /* @__PURE__ */ Tn(Qh, 5, 1), tl = function(a) {
  for (var r = a[0], n = 1; n < a.length; ++n)
    a[n] > r && (r = a[n]);
  return r;
}, ua = function(a, r, n) {
  var o = r / 8 | 0;
  return (a[o] | a[o + 1] << 8) >> (r & 7) & n;
}, al = function(a, r) {
  var n = r / 8 | 0;
  return (a[n] | a[n + 1] << 8 | a[n + 2] << 16) >> (r & 7);
}, f3 = function(a) {
  return (a + 7) / 8 | 0;
}, Dl = function(a, r, n) {
  return (r == null || r < 0) && (r = 0), (n == null || n > a.length) && (n = a.length), new Pt(a.subarray(r, n));
}, h3 = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
], Ot = function(a, r, n) {
  var o = new Error(r || h3[a]);
  if (o.code = a, Error.captureStackTrace && Error.captureStackTrace(o, Ot), !n)
    throw o;
  return o;
}, s3 = function(a, r, n, o) {
  var c = a.length, u = o ? o.length : 0;
  if (!c || r.f && !r.l)
    return n || new Pt(0);
  var h = !n, p = h || r.i != 2, w = r.i;
  h && (n = new Pt(c * 3));
  var g = function(Sa) {
    var ra = n.length;
    if (Sa > ra) {
      var wa = new Pt(Math.max(ra * 2, Sa));
      wa.set(n), n = wa;
    }
  }, A = r.f || 0, L = r.p || 0, y = r.b || 0, _ = r.l, v = r.d, C = r.m, E = r.n, I = c * 8;
  do {
    if (!_) {
      A = ua(a, L, 1);
      var Q = ua(a, L + 1, 3);
      if (L += 3, Q)
        if (Q == 1)
          _ = c3, v = u3, C = 9, E = 5;
        else if (Q == 2) {
          var ue = ua(a, L, 31) + 257, j = ua(a, L + 10, 15) + 4, ie = ue + ua(a, L + 5, 31) + 1;
          L += 14;
          for (var ge = new Pt(ie), H = new Pt(19), K = 0; K < j; ++K)
            H[n3[K]] = ua(a, L + K * 3, 7);
          L += j * 3;
          for (var q = tl(H), ut = (1 << q) - 1, Ee = Tn(H, q, 1), K = 0; K < ie; ) {
            var Ie = Ee[ua(a, L, ut)];
            L += Ie & 15;
            var X = Ie >> 4;
            if (X < 16)
              ge[K++] = X;
            else {
              var se = 0, ft = 0;
              for (X == 16 ? (ft = 3 + ua(a, L, 3), L += 2, se = ge[K - 1]) : X == 17 ? (ft = 3 + ua(a, L, 7), L += 3) : X == 18 && (ft = 11 + ua(a, L, 127), L += 7); ft--; )
                ge[K++] = se;
            }
          }
          var pt = ge.subarray(0, ue), St = ge.subarray(ue);
          C = tl(pt), E = tl(St), _ = Tn(pt, C, 1), v = Tn(St, E, 1);
        } else
          Ot(1);
      else {
        var X = f3(L) + 4, Te = a[X - 4] | a[X - 3] << 8, O = X + Te;
        if (O > c) {
          w && Ot(0);
          break;
        }
        p && g(y + Te), n.set(a.subarray(X, O), y), r.b = y += Te, r.p = L = O * 8, r.f = A;
        continue;
      }
      if (L > I) {
        w && Ot(0);
        break;
      }
    }
    p && g(y + 131072);
    for (var aa = (1 << C) - 1, $e = (1 << E) - 1, nr = L; ; nr = L) {
      var se = _[al(a, L) & aa], sa = se >> 4;
      if (L += se & 15, L > I) {
        w && Ot(0);
        break;
      }
      if (se || Ot(2), sa < 256)
        n[y++] = sa;
      else if (sa == 256) {
        nr = L, _ = null;
        break;
      } else {
        var kr = sa - 254;
        if (sa > 264) {
          var K = sa - 257, nt = xh[K];
          kr = ua(a, L, (1 << nt) - 1) + Jh[K], L += nt;
        }
        var mt = v[al(a, L) & $e], ka = mt >> 4;
        mt || Ot(3), L += mt & 15;
        var St = l3[ka];
        if (ka > 3) {
          var nt = Yh[ka];
          St += al(a, L) & (1 << nt) - 1, L += nt;
        }
        if (L > I) {
          w && Ot(0);
          break;
        }
        p && g(y + 131072);
        var Ht = y + kr;
        if (y < St) {
          var Yt = u - St, pa = Math.min(St, Ht);
          for (Yt + y < 0 && Ot(3); y < pa; ++y)
            n[y] = o[Yt + y];
        }
        for (; y < Ht; ++y)
          n[y] = n[y - St];
      }
    }
    r.l = _, r.p = nr, r.b = y, r.f = A, _ && (A = 1, r.m = C, r.d = v, r.n = E);
  } while (!A);
  return y != n.length && h ? Dl(n, 0, y) : n.subarray(0, y);
}, p3 = /* @__PURE__ */ new Pt(0), Ta = function(a, r) {
  return a[r] | a[r + 1] << 8;
}, ea = function(a, r) {
  return (a[r] | a[r + 1] << 8 | a[r + 2] << 16 | a[r + 3] << 24) >>> 0;
}, rl = function(a, r) {
  return ea(a, r) + ea(a, r + 4) * 4294967296;
};
function S3(a, r) {
  return s3(a, { i: 2 }, r && r.out, r && r.dictionary);
}
var wl = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), w3 = 0;
try {
  wl.decode(p3, { stream: !0 }), w3 = 1;
} catch {
}
var d3 = function(a) {
  for (var r = "", n = 0; ; ) {
    var o = a[n++], c = (o > 127) + (o > 223) + (o > 239);
    if (n + c > a.length)
      return { s: r, r: Dl(a, n - 1) };
    c ? c == 3 ? (o = ((o & 15) << 18 | (a[n++] & 63) << 12 | (a[n++] & 63) << 6 | a[n++] & 63) - 65536, r += String.fromCharCode(55296 | o >> 10, 56320 | o & 1023)) : c & 1 ? r += String.fromCharCode((o & 31) << 6 | a[n++] & 63) : r += String.fromCharCode((o & 15) << 12 | (a[n++] & 63) << 6 | a[n++] & 63) : r += String.fromCharCode(o);
  }
};
function qh(a, r) {
  if (r) {
    for (var n = "", o = 0; o < a.length; o += 16384)
      n += String.fromCharCode.apply(null, a.subarray(o, o + 16384));
    return n;
  } else {
    if (wl)
      return wl.decode(a);
    var c = d3(a), u = c.s, n = c.r;
    return n.length && Ot(8), u;
  }
}
var g3 = function(a, r) {
  return r + 30 + Ta(a, r + 26) + Ta(a, r + 28);
}, A3 = function(a, r, n) {
  var o = Ta(a, r + 28), c = Ta(a, r + 30), u = qh(a.subarray(r + 46, r + 46 + o), !(Ta(a, r + 8) & 2048)), h = r + 46 + o, p = m3(a, h, c, n, ea(a, r + 20), ea(a, r + 24), ea(a, r + 42)), w = p[0], g = p[1], A = p[2];
  return [Ta(a, r + 10), w, g, u, h + c + Ta(a, r + 32), A];
}, m3 = function(a, r, n, o, c, u, h) {
  var p = c == 4294967295, w = u == 4294967295, g = h == 4294967295, A = r + n, L = p + w + g;
  if (o && L) {
    for (; r + 4 < A; r += 4 + Ta(a, r + 2))
      if (Ta(a, r) == 1)
        return [
          p ? rl(a, r + 4 + 8 * w) : c,
          w ? rl(a, r + 4) : u,
          g ? rl(a, r + 4 + 8 * (w + p)) : h,
          1
        ];
    o < 2 && Ot(13);
  }
  return [c, u, h, 0];
};
function L3(a, r) {
  for (var n = {}, o = a.length - 22; ea(a, o) != 101010256; --o)
    (!o || a.length - o > 65558) && Ot(13);
  var c = Ta(a, o + 8);
  if (!c)
    return {};
  var u = ea(a, o + 16), h = ea(a, o - 20) == 117853008;
  if (h) {
    var p = ea(a, o - 12);
    h = ea(a, p) == 101075792, h && (c = ea(a, p + 32), u = ea(a, p + 48));
  }
  for (var w = r && r.filter, g = 0; g < c; ++g) {
    var A = A3(a, u, h), L = A[0], y = A[1], _ = A[2], v = A[3], C = A[4], E = A[5], I = g3(a, E);
    u = C, (!w || w({
      name: v,
      size: y,
      originalSize: _,
      compression: L
    })) && (L ? L == 8 ? n[v] = S3(a.subarray(I, I + y), { out: new Pt(_) }) : Ot(14, "unknown compression type " + L) : n[v] = Dl(a, I, I + y));
  }
  return n;
}
let Xh = "";
const T3 = (a) => Xh = a.replace(/\/$/, ""), Ri = (a) => Xh + a, dl = /* @__PURE__ */ new Map(), _i = /* @__PURE__ */ new Map(), $h = [
  "/animations/captainFalcon.zip",
  "/animations/donkeyKong.zip",
  "/animations/fox.zip",
  "/animations/mrGameAndWatch.zip",
  "/animations/kirby.zip",
  "/animations/bowser.zip",
  "/animations/link.zip",
  "/animations/luigi.zip",
  "/animations/mario.zip",
  "/animations/marth.zip",
  "/animations/mewtwo.zip",
  "/animations/ness.zip",
  "/animations/peach.zip",
  "/animations/pikachu.zip",
  "/animations/iceClimbers.zip",
  "/animations/jigglypuff.zip",
  "/animations/samus.zip",
  "/animations/yoshi.zip",
  "/animations/zelda.zip",
  "/animations/sheik.zip",
  "/animations/falco.zip",
  "/animations/youngLink.zip",
  "/animations/doctorMario.zip",
  "/animations/roy.zip",
  "/animations/pichu.zip",
  "/animations/ganondorf.zip"
];
function Vh(a) {
  for (const r of a)
    r >= 0 && !dl.has(r) && jh(r).catch(() => {
    });
}
async function jh(a) {
  const r = dl.get(a);
  if (r)
    return r;
  const n = _i.get(a);
  if (n)
    return n;
  const o = $h[a];
  if (!o)
    return {};
  const c = Ri(o), u = es(c).then((h) => (dl.set(a, h), _i.delete(a), h)).catch((h) => {
    throw _i.delete(a), h;
  });
  return _i.set(a, u), u;
}
let nl;
async function y3(a) {
  var r;
  return nl ?? (nl = es(Ri("/animations/hands.zip")).catch(() => (nl = void 0, {}))), (await nl)[(r = $h[a]) == null ? void 0 : r.slice(12, -4)];
}
async function es(a) {
  const r = await fetch(a, { headers: { "ngrok-skip-browser-warning": "true" } }), n = new Uint8Array(await r.arrayBuffer()), o = L3(n);
  return Object.fromEntries(
    Object.entries(o).map(([c, u]) => [
      c.replace(".json", ""),
      JSON.parse(qh(u))
    ])
  );
}
const kl = [
  "Captain Falcon",
  // 0, 0x0
  "Donkey Kong",
  // 1, 0x1
  "Fox",
  // 2, 0x2
  "Mr. Game & Watch",
  // 3, 0x3
  "Kirby",
  // 4, 0x4
  "Bowser",
  // 5, 0x5
  "Link",
  // 6, 0x6
  "Luigi",
  // 7, 0x7
  "Mario",
  // 8, 0x8
  "Marth",
  // 9, 0x9
  "Mewtwo",
  // 10, 0xa
  "Ness",
  // 11, 0xb
  "Peach",
  // 12, 0xc
  "Pikachu",
  // 13, 0xd
  "Ice Climbers",
  // 14, 0xe
  "Jigglypuff",
  // 15, 0xf
  "Samus",
  // 16, 0x10
  "Yoshi",
  // 17, 0x11
  "Zelda",
  // 18, 0x12
  "Sheik",
  // 19, 0x13
  "Falco",
  // 20, 0x14
  "Young Link",
  // 21, 0x15
  "Dr. Mario",
  // 22, 0x16
  "Roy",
  // 23, 0x17
  "Pichu",
  // 24, 0x18
  "Ganondorf",
  // 25, 0x19
  "Master Hand",
  // 26, 0x1a
  "Wireframe Male",
  // 27, 0x1b
  "Wireframe Female",
  // 28, 0x1c
  "Giga Bowser",
  // 29, 0x1d
  "Crazy Hand",
  // 30, 0x1e
  "Sandbag",
  // 31, 0x1f
  "Popo"
  // 32, 0x20
], Dr = [
  "Mario",
  // 0, 0x0
  "Fox",
  // 1, 0x1
  "Captain Falcon",
  // 2, 0x2
  "Donkey Kong",
  // 3, 0x3
  "Kirby",
  // 4, 0x4
  "Bowser",
  // 5, 0x5
  "Link",
  // 6, 0x6
  "Sheik",
  // 7, 0x7
  "Ness",
  // 8, 0x8
  "Peach",
  // 9, 0x9
  "Popo",
  // 10, 0xa
  "Nana",
  // 11, 0xb
  "Pikachu",
  // 12, 0xc
  "Samus",
  // 13, 0xd
  "Yoshi",
  // 14, 0xe
  "Jigglypuff",
  // 15, 0xf
  "Mewtwo",
  // 16, 0x10
  "Luigi",
  // 17, 0x11
  "Marth",
  // 18, 0x12
  "Zelda",
  // 19, 0x13
  "Young Link",
  // 20, 0x14
  "Dr. Mario",
  // 21, 0x15
  "Falco",
  // 22, 0x16
  "Pichu",
  // 23, 0x17
  "Mr. Game & Watch",
  // 24, 0x18
  "Ganondorf",
  // 25, 0x19
  "Roy",
  // 26, 0x1a
  "Master Hand",
  // 27, 0x1b
  "Crazy Hand",
  // 28, 0x1c
  "Wireframe Male (Boy)",
  // 29, 0x1d
  "Wireframe Female (Girl)",
  // 30, 0x1e
  "Giga Bowser",
  // 31, 0x1f
  "Sandbag"
  // 32, 0x20
], D3 = [
  "DeadDown",
  // 0, 0x0
  "DeadLeft",
  // 1, 0x1
  "DeadRight",
  // 2, 0x2
  "DeadUp",
  // 3, 0x3
  "DeadUpStar",
  // 4, 0x4
  "DeadUpStarIce",
  // 5, 0x5
  "DeadUpFall",
  // 6, 0x6
  "DeadUpFallHitCamera",
  // 7, 0x7
  "DeadUpFallHitCameraFlat",
  // 8, 0x8
  "DeadUpFallIce",
  // 9, 0x9
  "DeadUpFallHitCameraIce",
  // 10, 0xa
  "Sleep",
  // 11, 0xb
  "Rebirth",
  // 12, 0xc
  "RebirthWait",
  // 13, 0xd
  "Wait",
  // 14, 0xe
  "WalkSlow",
  // 15, 0xf
  "WalkMiddle",
  // 16, 0x10
  "WalkFast",
  // 17, 0x11
  "Turn",
  // 18, 0x12
  "TurnRun",
  // 19, 0x13
  "Dash",
  // 20, 0x14
  "Run",
  // 21, 0x15
  "RunDirect",
  // 22, 0x16
  "RunBrake",
  // 23, 0x17
  "KneeBend",
  // 24, 0x18
  "JumpF",
  // 25, 0x19
  "JumpB",
  // 26, 0x1a
  "JumpAerialF",
  // 27, 0x1b
  "JumpAerialB",
  // 28, 0x1c
  "Fall",
  // 29, 0x1d
  "FallF",
  // 30, 0x1e
  "FallB",
  // 31, 0x1f
  "FallAerial",
  // 32, 0x20
  "FallAerialF",
  // 33, 0x21
  "FallAerialB",
  // 34, 0x22
  "FallSpecial",
  // 35, 0x23
  "FallSpecialF",
  // 36, 0x24
  "FallSpecialB",
  // 37, 0x25
  "DamageFall",
  // 38, 0x26
  "Squat",
  // 39, 0x27
  "SquatWait",
  // 40, 0x28
  "SquatRv",
  // 41, 0x29
  "Landing",
  // 42, 0x2a
  "LandingFallSpecial",
  // 43, 0x2b
  "Attack11",
  // 44, 0x2c
  "Attack12",
  // 45, 0x2d
  "Attack13",
  // 46, 0x2e
  "Attack100Start",
  // 47, 0x2f
  "Attack100Loop",
  // 48, 0x30
  "Attack100End",
  // 49, 0x31
  "AttackDash",
  // 50, 0x32
  "AttackS3Hi",
  // 51, 0x33
  "AttackS3HiS",
  // 52, 0x34
  "AttackS3S",
  // 53, 0x35
  "AttackS3LwS",
  // 54, 0x36
  "AttackS3Lw",
  // 55, 0x37
  "AttackHi3",
  // 56, 0x38
  "AttackLw3",
  // 57, 0x39
  "AttackS4Hi",
  // 58, 0x3a
  "AttackS4HiS",
  // 59, 0x3b
  "AttackS4S",
  // 60, 0x3c
  "AttackS4LwS",
  // 61, 0x3d
  "AttackS4Lw",
  // 62, 0x3e
  "AttackHi4",
  // 63, 0x3f
  "AttackLw4",
  // 64, 0x40
  "AttackAirN",
  // 65, 0x41
  "AttackAirF",
  // 66, 0x42
  "AttackAirB",
  // 67, 0x43
  "AttackAirHi",
  // 68, 0x44
  "AttackAirLw",
  // 69, 0x45
  "LandingAirN",
  // 70, 0x46
  "LandingAirF",
  // 71, 0x47
  "LandingAirB",
  // 72, 0x48
  "LandingAirHi",
  // 73, 0x49
  "LandingAirLw",
  // 74, 0x4a
  "DamageHi1",
  // 75, 0x4b
  "DamageHi2",
  // 76, 0x4c
  "DamageHi3",
  // 77, 0x4d
  "DamageN1",
  // 78, 0x4e
  "DamageN2",
  // 79, 0x4f
  "DamageN3",
  // 80, 0x50
  "DamageLw1",
  // 81, 0x51
  "DamageLw2",
  // 82, 0x52
  "DamageLw3",
  // 83, 0x53
  "DamageAir1",
  // 84, 0x54
  "DamageAir2",
  // 85, 0x55
  "DamageAir3",
  // 86, 0x56
  "DamageFlyHi",
  // 87, 0x57
  "DamageFlyN",
  // 88, 0x58
  "DamageFlyLw",
  // 89, 0x59
  "DamageFlyTop",
  // 90, 0x5a
  "DamageFlyRoll",
  // 91, 0x5b
  "LightGet",
  // 92, 0x5c
  "HeavyGet",
  // 93, 0x5d
  "LightThrowF",
  // 94, 0x5e
  "LightThrowB",
  // 95, 0x5f
  "LightThrowHi",
  // 96, 0x60
  "LightThrowLw",
  // 97, 0x61
  "LightThrowDash",
  // 98, 0x62
  "LightThrowDrop",
  // 99, 0x63
  "LightThrowAirF",
  // 100, 0x64
  "LightThrowAirB",
  // 101, 0x65
  "LightThrowAirHi",
  // 102, 0x66
  "LightThrowAirLw",
  // 103, 0x67
  "HeavyThrowF",
  // 104, 0x68
  "HeavyThrowB",
  // 105, 0x69
  "HeavyThrowHi",
  // 106, 0x6a
  "HeavyThrowLw",
  // 107, 0x6b
  "LightThrowF4",
  // 108, 0x6c
  "LightThrowB4",
  // 109, 0x6d
  "LightThrowHi4",
  // 110, 0x6e
  "LightThrowLw4",
  // 111, 0x6f
  "LightThrowAirF4",
  // 112, 0x70
  "LightThrowAirB4",
  // 113, 0x71
  "LightThrowAirHi4",
  // 114, 0x72
  "LightThrowAirLw4",
  // 115, 0x73
  "HeavyThrowF4",
  // 116, 0x74
  "HeavyThrowB4",
  // 117, 0x75
  "HeavyThrowHi4",
  // 118, 0x76
  "HeavyThrowLw4",
  // 119, 0x77
  "SwordSwing1",
  // 120, 0x78
  "SwordSwing3",
  // 121, 0x79
  "SwordSwing4",
  // 122, 0x7a
  "SwordSwingDash",
  // 123, 0x7b
  "BatSwing1",
  // 124, 0x7c
  "BatSwing3",
  // 125, 0x7d
  "BatSwing4",
  // 126, 0x7e
  "BatSwingDash",
  // 127, 0x7f
  "ParasolSwing1",
  // 128, 0x80
  "ParasolSwing3",
  // 129, 0x81
  "ParasolSwing4",
  // 130, 0x82
  "ParasolSwingDash",
  // 131, 0x83
  "HarisenSwing1",
  // 132, 0x84
  "HarisenSwing3",
  // 133, 0x85
  "HarisenSwing4",
  // 134, 0x86
  "HarisenSwingDash",
  // 135, 0x87
  "StarRodSwing1",
  // 136, 0x88
  "StarRodSwing3",
  // 137, 0x89
  "StarRodSwing4",
  // 138, 0x8a
  "StarRodSwingDash",
  // 139, 0x8b
  "LipStickSwing1",
  // 140, 0x8c
  "LipStickSwing3",
  // 141, 0x8d
  "LipStickSwing4",
  // 142, 0x8e
  "LipStickSwingDash",
  // 143, 0x8f
  "ItemParasolOpen",
  // 144, 0x90
  "ItemParasolFall",
  // 145, 0x91
  "ItemParasolFallSpecial",
  // 146, 0x92
  "ItemParasolDamageFall",
  // 147, 0x93
  "LGunShoot",
  // 148, 0x94
  "LGunShootAir",
  // 149, 0x95
  "LGunShootEmpty",
  // 150, 0x96
  "LGunShootAirEmpty",
  // 151, 0x97
  "FireFlowerShoot",
  // 152, 0x98
  "FireFlowerShootAir",
  // 153, 0x99
  "ItemScrew",
  // 154, 0x9a
  "ItemScrewAir",
  // 155, 0x9b
  "DamageScrew",
  // 156, 0x9c
  "DamageScrewAir",
  // 157, 0x9d
  "ItemScopeStart",
  // 158, 0x9e
  "ItemScopeRapid",
  // 159, 0x9f
  "ItemScopeFire",
  // 160, 0xa0
  "ItemScopeEnd",
  // 161, 0xa1
  "ItemScopeAirStart",
  // 162, 0xa2
  "ItemScopeAirRapid",
  // 163, 0xa3
  "ItemScopeAirFire",
  // 164, 0xa4
  "ItemScopeAirEnd",
  // 165, 0xa5
  "ItemScopeStartEmpty",
  // 166, 0xa6
  "ItemScopeRapidEmpty",
  // 167, 0xa7
  "ItemScopeFireEmpty",
  // 168, 0xa8
  "ItemScopeEndEmpty",
  // 169, 0xa9
  "ItemScopeAirStartEmpty",
  // 170, 0xaa
  "ItemScopeAirRapidEmpty",
  // 171, 0xab
  "ItemScopeAirFireEmpty",
  // 172, 0xac
  "ItemScopeAirEndEmpty",
  // 173, 0xad
  "LiftWait",
  // 174, 0xae
  "LiftWalk1",
  // 175, 0xaf
  "LiftWalk2",
  // 176, 0xb0
  "LiftTurn",
  // 177, 0xb1
  "GuardOn",
  // 178, 0xb2
  "Guard",
  // 179, 0xb3
  "GuardOff",
  // 180, 0xb4
  "GuardSetOff",
  // 181, 0xb5
  "GuardReflect",
  // 182, 0xb6
  "DownBoundU",
  // 183, 0xb7
  "DownWaitU",
  // 184, 0xb8
  "DownDamageU",
  // 185, 0xb9
  "DownStandU",
  // 186, 0xba
  "DownAttackU",
  // 187, 0xbb
  "DownFowardU",
  // 188, 0xbc
  "DownBackU",
  // 189, 0xbd
  "DownSpotU",
  // 190, 0xbe
  "DownBoundD",
  // 191, 0xbf
  "DownWaitD",
  // 192, 0xc0
  "DownDamageD",
  // 193, 0xc1
  "DownStandD",
  // 194, 0xc2
  "DownAttackD",
  // 195, 0xc3
  "DownFowardD",
  // 196, 0xc4
  "DownBackD",
  // 197, 0xc5
  "DownSpotD",
  // 198, 0xc6
  "Passive",
  // 199, 0xc7
  "PassiveStandF",
  // 200, 0xc8
  "PassiveStandB",
  // 201, 0xc9
  "PassiveWall",
  // 202, 0xca
  "PassiveWallJump",
  // 203, 0xcb
  "PassiveCeil",
  // 204, 0xcc
  "ShieldBreakFly",
  // 205, 0xcd
  "ShieldBreakFall",
  // 206, 0xce
  "ShieldBreakDownU",
  // 207, 0xcf
  "ShieldBreakDownD",
  // 208, 0xd0
  "ShieldBreakStandU",
  // 209, 0xd1
  "ShieldBreakStandD",
  // 210, 0xd2
  "FuraFura",
  // 211, 0xd3
  "Catch",
  // 212, 0xd4
  "CatchPull",
  // 213, 0xd5
  "CatchDash",
  // 214, 0xd6
  "CatchDashPull",
  // 215, 0xd7
  "CatchWait",
  // 216, 0xd8
  "CatchAttack",
  // 217, 0xd9
  "CatchCut",
  // 218, 0xda
  "ThrowF",
  // 219, 0xdb
  "ThrowB",
  // 220, 0xdc
  "ThrowHi",
  // 221, 0xdd
  "ThrowLw",
  // 222, 0xde
  "CapturePulledHi",
  // 223, 0xdf
  "CaptureWaitHi",
  // 224, 0xe0
  "CaptureDamageHi",
  // 225, 0xe1
  "CapturePulledLw",
  // 226, 0xe2
  "CaptureWaitLw",
  // 227, 0xe3
  "CaptureDamageLw",
  // 228, 0xe4
  "CaptureCut",
  // 229, 0xe5
  "CaptureJump",
  // 230, 0xe6
  "CaptureNeck",
  // 231, 0xe7
  "CaptureFoot",
  // 232, 0xe8
  "EscapeF",
  // 233, 0xe9
  "EscapeB",
  // 234, 0xea
  "Escape",
  // 235, 0xeb
  "EscapeAir",
  // 236, 0xec
  "ReboundStop",
  // 237, 0xed
  "Rebound",
  // 238, 0xee
  "ThrownF",
  // 239, 0xef
  "ThrownB",
  // 240, 0xf0
  "ThrownHi",
  // 241, 0xf1
  "ThrownLw",
  // 242, 0xf2
  "ThrownLwWomen",
  // 243, 0xf3
  "Pass",
  // 244, 0xf4
  "Ottotto",
  // 245, 0xf5
  "OttottoWait",
  // 246, 0xf6
  "FlyReflectWall",
  // 247, 0xf7
  "FlyReflectCeil",
  // 248, 0xf8
  "StopWall",
  // 249, 0xf9
  "StopCeil",
  // 250, 0xfa
  "MissFoot",
  // 251, 0xfb
  "CliffCatch",
  // 252, 0xfc
  "CliffWait",
  // 253, 0xfd
  "CliffClimbSlow",
  // 254, 0xfe
  "CliffClimbQuick",
  // 255, 0xff
  "CliffAttackSlow",
  // 256, 0x100
  "CliffAttackQuick",
  // 257, 0x101
  "CliffEscapeSlow",
  // 258, 0x102
  "CliffEscapeQuick",
  // 259, 0x103
  "CliffJumpSlow1",
  // 260, 0x104
  "CliffJumpSlow2",
  // 261, 0x105
  "CliffJumpQuick1",
  // 262, 0x106
  "CliffJumpQuick2",
  // 263, 0x107
  "AppealR",
  // 264, 0x108
  "AppealL",
  // 265, 0x109
  "ShoulderedWait",
  // 266, 0x10a
  "ShoulderedWalkSlow",
  // 267, 0x10b
  "ShoulderedWalkMiddle",
  // 268, 0x10c
  "ShoulderedWalkFast",
  // 269, 0x10d
  "ShoulderedTurn",
  // 270, 0x10e
  "ThrownFF",
  // 271, 0x10f
  "ThrownFB",
  // 272, 0x110
  "ThrownFHi",
  // 273, 0x111
  "ThrownFLw",
  // 274, 0x112
  "CaptureCaptain",
  // 275, 0x113
  "CaptureYoshi",
  // 276, 0x114
  "YoshiEgg",
  // 277, 0x115
  "CaptureKoopa",
  // 278, 0x116
  "CaptureDamageKoopa",
  // 279, 0x117
  "CaptureWaitKoopa",
  // 280, 0x118
  "ThrownKoopaF",
  // 281, 0x119
  "ThrownKoopaB",
  // 282, 0x11a
  "CaptureKoopaAir",
  // 283, 0x11b
  "CaptureDamageKoopaAir",
  // 284, 0x11c
  "CaptureWaitKoopaAir",
  // 285, 0x11d
  "ThrownKoopaAirF",
  // 286, 0x11e
  "ThrownKoopaAirB",
  // 287, 0x11f
  "CaptureKirby",
  // 288, 0x120
  "CaptureWaitKirby",
  // 289, 0x121
  "ThrownKirbyStar",
  // 290, 0x122
  "ThrownCopyStar",
  // 291, 0x123
  "ThrownKirby",
  // 292, 0x124
  "BarrelWait",
  // 293, 0x125
  "Bury",
  // 294, 0x126
  "BuryWait",
  // 295, 0x127
  "BuryJump",
  // 296, 0x128
  "DamageSong",
  // 297, 0x129
  "DamageSongWait",
  // 298, 0x12a
  "DamageSongRv",
  // 299, 0x12b
  "DamageBind",
  // 300, 0x12c
  "CaptureMewtwo",
  // 301, 0x12d
  "CaptureMewtwoAir",
  // 302, 0x12e
  "ThrownMewtwo",
  // 303, 0x12f
  "ThrownMewtwoAir",
  // 304, 0x130
  "WarpStarJump",
  // 305, 0x131
  "WarpStarFall",
  // 306, 0x132
  "HammerWait",
  // 307, 0x133
  "HammerWalk",
  // 308, 0x134
  "HammerTurn",
  // 309, 0x135
  "HammerKneeBend",
  // 310, 0x136
  "HammerFall",
  // 311, 0x137
  "HammerJump",
  // 312, 0x138
  "HammerLanding",
  // 313, 0x139
  "KinokoGiantStart",
  // 314, 0x13a
  "KinokoGiantStartAir",
  // 315, 0x13b
  "KinokoGiantEnd",
  // 316, 0x13c
  "KinokoGiantEndAir",
  // 317, 0x13d
  "KinokoSmallStart",
  // 318, 0x13e
  "KinokoSmallStartAir",
  // 319, 0x13f
  "KinokoSmallEnd",
  // 320, 0x140
  "KinokoSmallEndAir",
  // 321, 0x141
  "Entry",
  // 322, 0x142
  "EntryStart",
  // 323, 0x143
  "EntryEnd",
  // 324, 0x144
  "DamageIce",
  // 325, 0x145
  "DamageIceJump",
  // 326, 0x146
  "CaptureMasterhand",
  // 327, 0x147
  "CapturedamageMasterhand",
  // 328, 0x148
  "CapturewaitMasterhand",
  // 329, 0x149
  "ThrownMasterhand",
  // 330, 0x14a
  "CaptureKirbyYoshi",
  // 331, 0x14b
  "KirbyYoshiEgg",
  // 332, 0x14c
  "CaptureLeadead",
  // 333, 0x14d
  "CaptureLikelike",
  // 334, 0x14e
  "DownReflect",
  // 335, 0x14f
  "CaptureCrazyhand",
  // 336, 0x150
  "CapturedamageCrazyhand",
  // 337, 0x151
  "CapturewaitCrazyhand",
  // 338, 0x152
  "ThrownCrazyhand",
  // 339, 0x153
  "BarrelCannonWait"
  // 340, 0x154
], k3 = {
  scale: 0.69,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 0.69 * 31.25,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialNStart"],
    [342, "SpecialN"],
    [343, "SpecialNEnd"],
    [344, "SpecialAirNStart"],
    [345, "SpecialAirN"],
    [346, "SpecialAirNEnd"],
    [347, "SpecialSStart"],
    [348, "SpecialSHit"],
    [349, "SpecialSHit"],
    [350, "SpecialSHit"],
    [351, "SpecialSEndF"],
    [352, "SpecialSEndB"],
    [353, "SpecialAirSStart"],
    [354, "SpecialAirSHit"],
    [355, "SpecialAirSHit"],
    [356, "SpecialAirSHit"],
    [357, "SpecialAirSEndF"],
    [358, "SpecialAirSEndB"],
    [359, "SpecialHi"],
    [360, "SpecialAirHi"],
    [361, "SpecialLw"],
    [362, "SpecialAirLw"],
    [363, "SpecialLwLanding"]
  ])
}, _3 = {
  scale: 0.97,
  shieldOffset: [0.2, 10.447],
  shieldSize: 0.97 * 15,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["CliffWait", "CliffWait1"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [347, "SpecialN"],
    [348, "SpecialAirN"],
    [349, "SpecialSStart"],
    [350, "SpecialS"],
    [351, "SpecialAirSStart"],
    [352, "SpecialAirS"],
    [353, "SpecialHi"],
    [354, "SpecialAirHi"],
    [355, "SpecialHiCatch"],
    [356, "SpecialHiThrow"],
    [357, "SpecialLw"],
    [358, "SpecialLwEnd"],
    [359, "SpecialAirLw"],
    [360, "SpecialAirLwEnd"],
    [361, "SpecialAirLwEndAir"],
    [362, "SpecialLwEndAir"],
    [363, "SpecialHiThrow"]
  ])
}, F3 = {
  scale: 1.1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.1 * 10.75,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "Appeal"],
    [343, "SpecialN"],
    [344, "SpecialAirN"],
    [345, "SpecialS"],
    [346, "SpecialSAir"],
    [347, "SpecialHi"],
    [348, "SpecialAirHi"],
    [349, "SpecialLw"],
    [350, "SpecialAirLw"]
  ])
}, C3 = {
  scale: 1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1 * 17.75,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [351, "ThrowFWait"],
    [352, "ThrowFWalkSlow"],
    [353, "ThrowFWalkMiddle"],
    [354, "ThrowFWalkFast"],
    [355, "ThrowFTurn"],
    [356, "ThrowFWait"],
    // jump squat
    [357, "ThrowFWait"],
    // fall
    [358, "ThrowFWait"],
    // jump
    [359, "ThrowFWait"],
    // landing
    [360, ""],
    // unused
    [361, "ThrowFF"],
    [362, "ThrowFB"],
    [363, "ThrowFHi"],
    [364, "ThrowFLw"],
    [365, "ThrowFF"],
    [366, "ThrowFB"],
    [367, "ThrowFHi"],
    [368, "ThrowFLw"],
    [369, "SpecialNStart"],
    [370, "SpecialNLoop"],
    [371, "SpecialNCansel"],
    [372, "SpecialN"],
    [373, "SpecialN"],
    [374, "SpecialAirNStart"],
    [375, "SpecialAirNLoop"],
    [376, "SpecialAirNCancel"],
    [377, "SpecialAirN"],
    [378, "SpecialAirN"],
    [379, "SpecialS"],
    [380, "SpecialAirS"],
    [381, "SpecialHi"],
    [382, "SpecialAirHi"],
    [383, "SpecialLwStart"],
    [384, "SpecialLwLoop"],
    [385, "SpecialLwEnd"]
  ])
}, v3 = {
  scale: 1.1,
  shieldOffset: [2.724, 9.003],
  shieldSize: 1.1 * 12.5,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialNStart"],
    [342, "SpecialNLoop"],
    [343, "SpecialNEnd"],
    [344, "SpecialAirNStart"],
    [345, "SpecialAirNLoop"],
    [346, "SpecialAirNEnd"],
    [347, "SpecialSStart"],
    [348, "SpecialS"],
    [349, "SpecialSEnd"],
    [350, "SpecialAirSStart"],
    [351, "SpecialAirS"],
    [352, "SpecialAirSEnd"],
    [353, "SpecialHiHold"],
    [354, "SpecialHiHoldAir"],
    [355, "SpecialHi"],
    [356, "SpecialHi"],
    [357, "SpecialHiLanding"],
    [358, "SpecialHiFall"],
    [359, "SpecialHiBound"],
    [360, "SpecialLwStart"],
    [361, "SpecialLwLoop"],
    [362, "SpecialLwHit"],
    [363, "SpecialLwEnd"],
    [364, "SpecialLwLoop"],
    [365, "SpecialAirLwStart"],
    [366, "SpecialAirLwLoop"],
    [367, "SpecialAirLwHit"],
    [368, "SpecialAirLwEnd"],
    [369, "SpecialAirLwLoop"],
    [370, "AppealSStartR"],
    [371, "AppealSStartL"],
    [372, "AppealSR"],
    [373, "AppealSL"],
    [374, "AppealSEndR"],
    [375, "AppealSEndL"]
  ])
}, B3 = {
  scale: 0.96,
  shieldOffset: [2.724, 9.003],
  // model units
  shieldSize: 0.96 * 14.375,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialNStart"],
    [342, "SpecialNLoop"],
    [343, "SpecialNEnd"],
    [344, "SpecialAirNStart"],
    [345, "SpecialAirNLoop"],
    [346, "SpecialAirNEnd"],
    [347, "SpecialSStart"],
    [348, "SpecialS"],
    [349, "SpecialSEnd"],
    [350, "SpecialAirSStart"],
    [351, "SpecialAirS"],
    [352, "SpecialAirSEnd"],
    [353, "SpecialHiHold"],
    [354, "SpecialHiHoldAir"],
    [355, "SpecialHi"],
    [356, "SpecialHi"],
    [357, "SpecialHiLanding"],
    [358, "SpecialHiFall"],
    [359, "SpecialHiBound"],
    [360, "SpecialLwStart"],
    [361, "SpecialLwLoop"],
    [362, "SpecialLwHit"],
    [363, "SpecialLwEnd"],
    [364, "SpecialLwLoop"],
    [365, "SpecialAirLwStart"],
    [366, "SpecialAirLwLoop"],
    [367, "SpecialAirLwHit"],
    [368, "SpecialAirLwEnd"],
    [369, "SpecialAirLwLoop"],
    [370, "Appeal"],
    [371, "Appeal"],
    [372, "Appeal"],
    [373, "Appeal"],
    [374, "Appeal"],
    [375, "Appeal"]
  ])
}, b3 = {
  scale: 1.08,
  shieldOffset: [0.2, 10.447],
  // TODO
  shieldSize: 1.08 * 15,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["CliffWait", "CliffWait1"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, ""],
    [342, ""],
    [343, ""],
    [344, ""],
    [345, ""],
    [346, ""],
    [347, "SpecialN"],
    [348, "SpecialAirN"],
    [349, "SpecialSStart"],
    [350, "SpecialS"],
    [351, "SpecialAirSStart"],
    [352, "SpecialAirS"],
    [353, "SpecialHi"],
    [354, "SpecialAirHi"],
    [355, "SpecialHiCatch"],
    [356, "SpecialHiThrow"],
    [357, "SpecialLw"],
    [358, "SpecialLwEnd"],
    [359, "SpecialAirLw"],
    [360, "SpecialAirLwEnd"],
    [361, "SpecialAirLwEndAir"],
    [362, "SpecialLwEndAir"],
    [363, "SpecialHiThrow"]
  ])
}, yf = {
  scale: 1.15,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.15 * 10.75,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialN"],
    [342, "SpecialAirN"],
    [343, "SpecialS1"],
    [344, "SpecialS2"],
    [345, "SpecialAirS1"],
    [346, "SpecialAirS2"],
    [347, "SpecialHiStart"],
    // popo throwing nana
    [348, "SpecialHiThrow"],
    // popo animation while nana flies up
    [349, ""],
    [350, "SpecialHiStart"],
    // failed
    [351, "SpecialHiThrow"],
    // failed 2
    [352, "SpecialAirHiStart"],
    // pop throwing nana in the air
    [353, "SpecialAirHiThrow"],
    // popo air animation while nana flies up
    [354, "SpecialAirHiThrow2"],
    // popo flying up pulled by nana
    [355, "SpecialAirHiStart"],
    // failed air
    [356, "SpecialAirHiThrow"],
    // failed air 2
    [357, "SpecialLw"],
    [358, "SpecialAirLw"],
    [359, "NanaSpecialS2"],
    [360, "NanaSpecialAirS2"],
    [361, "NanaSpecialHiStart"],
    // nana getting ready to be thrown
    [362, "NanaSpecialAirHiThrow"],
    [363, ""],
    [364, ""],
    [365, "NanaSpecialHiThrow"]
    // nana being thrown by popo
  ])
}, W3 = {
  scale: 0.94,
  shieldOffset: [0, 4.828],
  shieldSize: 0.94 * 13.125,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SquatWait", "SquatWait1"],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "JumpAerialF1"],
    [342, "JumpAerialF2"],
    [343, "JumpAerialF3"],
    [344, "JumpAerialF4"],
    [345, "JumpAerialF5"],
    [346, "SpecialNStartR"],
    [347, "SpecialNStartL"],
    [348, "SpecialN"],
    [349, "SpecialN"],
    [350, "SpecialN"],
    [351, "SpecialN"],
    [352, "SpecialNEndR"],
    [353, "SpecialNEndL"],
    [354, "SpecialAirNStartR"],
    [355, "SpecialAirNStartL"],
    [356, "SpecialN"],
    [357, "SpecialN"],
    [358, "SpecialN"],
    [359, "SpecialN"],
    [360, "SpecialAirNEndR"],
    [361, "SpecialAirNEndL"],
    [362, "DamageFall"],
    [363, "SpecialS"],
    [364, "SpecialAirS"],
    [365, "SpecialHiL"],
    [366, "SpecialAirHiL"],
    [367, "SpecialHiR"],
    [368, "SpecialAirHiR"],
    [369, "SpecialLwL"],
    [370, "SpecialAirLwL"],
    [371, "SpecialLwR"],
    [372, "SpecialAirLwR"]
  ])
}, Fi = "SpecialNStart SpecialNLoop SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd", La = "SpecialN SpecialAirN", H3 = "SpecialNStart SpecialNHold SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialNHold SpecialNHold SpecialNCancel SpecialAirN", Df = "SpecialNStart SpecialNLoop SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd SpecialAirNEnd", M3 = [
  ["Mr", La],
  ["Lk", Fi],
  ["Ss", "SpecialNStart SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialAirN"],
  ["Ys", "SpecialN1 SpecialN2 SpecialN2 SpecialN2 SpecialN2 SpecialAirN1 SpecialAirN2 SpecialAirN2 SpecialAirN2 SpecialAirN2"],
  ["Fx", Fi],
  ["Pk", La],
  ["Lg", La],
  ["Ca", La],
  ["Ns", "SpecialNStart SpecialNHold SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNHold SpecialAirNEnd SpecialAirNEnd"],
  ["Kp", "SpecialNStart SpecialN SpecialNEnd SpecialAirNStart SpecialAirN SpecialAirNEnd"],
  ["Pe", "SpecialLw SpecialLwHit SpecialAirLw SpecialAirLwHit"],
  ["Pp", La],
  ["Dk", "SpecialNStart SpecialNLoop SpecialNCansel SpecialN SpecialN SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirN SpecialAirN"],
  ["Zd", La],
  ["Sk", "SpecialNStart SpecialNLoop SpecialNCancel SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirNEnd"],
  ["", "- - - - - - - - - - - - - - - - -"],
  // Jigglypuff's roll: no drawings
  ["Ms", Df],
  ["Ss", H3],
  // Mewtwo's: no drawings, Samus's come close
  ["Gw", La],
  ["Mr", La],
  // Dr. Mario
  ["Lk", Fi],
  // Young Link
  ["Fc", Fi],
  ["Pk", La],
  // Pichu
  ["Gn", La],
  ["Ms", Df]
  // Roy
].flatMap(([a, r]) => r.split(" ").map((n) => a + n)).map((a, r) => [399 + r, a]), E3 = {
  scale: 0.92,
  shieldOffset: [0, 4.828],
  shieldSize: 0.92 * 14.7,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SquatWait", "SquatWait1"],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: new Map([
    [341, "JumpAerialF1"],
    [342, "JumpAerialF2"],
    [343, "JumpAerialF3"],
    [344, "JumpAerialF4"],
    [345, "JumpAerialF5"],
    [346, "JumpAerialF1Met"],
    [347, "JumpAerialF2Met"],
    [348, "JumpAerialF3Met"],
    [349, "JumpAerialF4Met"],
    [350, "JumpAerialF5Met"],
    [351, "AttackDash"],
    [352, "AttackDash"],
    [353, "SpecialN"],
    // Ground Startup (Drink?)
    [354, "SpecialNLoop"],
    [355, "SpecialNEnd"],
    [356, "Eat"],
    // Capture (Eat?)
    [357, ""],
    // ???
    [358, "EatWait"],
    // Captured
    [359, "EatWait"],
    [360, "EatWalkSlow"],
    [361, "EatWalkMiddle"],
    [362, "EatWalkFast"],
    [363, "EatTurn"],
    [364, "EatLanding"],
    [365, "EatJump1"],
    [366, "EatLanding"],
    [367, "SpecialNDrink"],
    // Digest (Drink?)
    [368, ""],
    // ???
    [369, "SpecialNSpit"],
    // Spit
    [370, ""],
    // ???
    [371, "SpecialN"],
    // Air Startup (Drink?)
    [372, "SpecialNLoop"],
    [373, "SpecialNEnd"],
    [374, "Eat"],
    // Air Capture (Eat?)
    [375, ""],
    // ???
    [376, "EatWait"],
    // Air Captured
    [377, "EatWait"],
    [378, "SpecialNDrink"],
    // Air Digest (Drink?)
    [379, ""],
    // ???
    [380, "SpecialNSpit"],
    // Air Spit
    [381, ""],
    // ???
    [382, "EatTurn"],
    [383, "SpecialS"],
    [384, "SpecialAirS"],
    [385, "SpecialHi1"],
    [386, "SpecialHi2"],
    [387, "SpecialHi3"],
    [388, "SpecialHi4"],
    [389, "SpecialAirHi1"],
    [390, "SpecialAirHi2"],
    [391, "SpecialAirHi3"],
    [392, "SpecialAirHi4"],
    [393, "SpecialLw1"],
    [394, "SpecialLw1"],
    [395, "SpecialLw2"],
    [396, "SpecialAirLw1"],
    [397, "SpecialAirLw1"],
    [398, "SpecialAirLw2"],
    ...M3
  ])
}, I3 = {
  scale: 1.22,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.22 * 11.625,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS41"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "AttackS42"],
    [342, ""],
    [343, ""],
    [344, "SpecialNStart"],
    [345, "SpecialNLoop"],
    [346, "SpecialNEnd"],
    [347, "SpecialAirNStart"],
    [348, "SpecialAirNLoop"],
    [349, "SpecialAirNEnd"],
    [350, "SpecialS1"],
    [351, "SpecialS2"],
    [352, "SpecialS1"],
    [353, "SpecialAirS1"],
    [354, "SpecialAirS2"],
    [355, "SpecialAirS1"],
    [356, "SpecialHi"],
    [357, "SpecialAirHi"],
    [358, "SpecialLw"],
    [359, "SpecialAirLw"],
    [360, "AirCatch"],
    [361, "AirCatchHit"]
  ])
}, R3 = {
  scale: 1.25,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.25 * 10.75,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialN"],
    [342, "SpecialAirN"],
    [343, "SpecialSStart"],
    [344, "SpecialSHold"],
    [345, "SpecialSHold"],
    // Unused
    [346, "SpecialSEnd"],
    [347, "SpecialS"],
    [348, "SpecialS"],
    [349, "SpecialAirSStart"],
    [350, "SpecialAirSHold"],
    [351, "SpecialS"],
    [352, "SpecialAirSEnd"],
    [353, "SpecialS"],
    [354, "SpecialS"],
    [355, "SpecialHi"],
    [356, "SpecialAirHi"],
    [357, "SpecialLw"],
    [358, "SpecialAirLw"]
  ])
}, K3 = {
  scale: 1.1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.1 * 10.75,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [343, "SpecialN"],
    [344, "SpecialAirN"],
    [345, "SpecialS"],
    [346, "SpecialSAir"],
    [347, "SpecialHi"],
    [348, "SpecialAirHi"],
    [349, "SpecialLw"],
    [350, "SpecialAirLw"]
  ])
}, N3 = {
  scale: 1.15,
  shieldOffset: [0.893, 7.257],
  shieldSize: 1.15 * 11.75,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS31"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialNStart"],
    [342, "SpecialNLoop"],
    [343, "SpecialNEnd"],
    [344, "SpecialNEnd"],
    [345, "SpecialAirNStart"],
    [346, "SpecialAirNLoop"],
    [347, "SpecialAirNEnd"],
    [348, "SpecialAirNEnd"],
    [349, "SpecialS1"],
    [350, "SpecialS2Hi"],
    [351, "SpecialS2Lw"],
    [352, "SpecialS3Hi"],
    [353, "SpecialS3S"],
    [354, "SpecialS3Lw"],
    [355, "SpecialS4Hi"],
    [356, "SpecialS4S"],
    [357, "SpecialS4Lw"],
    [358, "SpecialAirS1"],
    [359, "SpecialAirS2Hi"],
    [360, "SpecialAirS2Lw"],
    [361, "SpecialAirS3Hi"],
    [362, "SpecialAirS3S"],
    [363, "SpecialAirS3Lw"],
    [364, "SpecialAirS4Hi"],
    [365, "SpecialAirS4S"],
    [366, "SpecialAirS4Lw"],
    [367, "SpecialHi"],
    [368, "SpecialAirHi"],
    [369, "SpecialLw"],
    [370, "SpecialLwHit"],
    [371, "SpecialAirLw"],
    [372, "SpecialAirLwHit"]
  ])
}, O3 = {
  scale: 1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1 * 16.25,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialNStart"],
    [342, "SpecialNLoop"],
    [343, "SpecialNLoop"],
    [344, "SpecialNCancel"],
    [345, "SpecialNEnd"],
    [346, "SpecialAirNStart"],
    [347, "SpecialAirNLoop"],
    [348, "SpecialAirNLoop"],
    [349, "SpecialAirNCancel"],
    [350, "SpecialAirNEnd"],
    [351, "SpecialS"],
    [352, "SpecialAirS"],
    [353, "SpecialHiStart"],
    [354, "SpecialHiLost"],
    [355, "SpecialHi"],
    [356, "SpecialAirHiStart"],
    [357, "SpecialHiLost"],
    [358, "SpecialAirHi"],
    [359, "SpecialLw"],
    [360, "SpecialAirLw"]
  ])
}, P3 = {
  scale: 1.02,
  shieldOffset: [0, 4.828],
  // TODO
  shieldSize: 1.02 * 10.75,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "Attack11"],
    [342, "Attack11"],
    [343, "Attack100Start"],
    [344, "Attack100End"],
    [345, "AttackLw3"],
    [346, "AttackS4"],
    [347, "AttackAirN"],
    [348, "AttackAirB"],
    [349, "AttackAirHi"],
    [350, "LandingAirN"],
    [351, "LandingAirB"],
    [352, "LandingAirHi"],
    [353, "SpecialN"],
    [354, "SpecialAirN"],
    [355, "SpecialS"],
    // 1
    [356, "SpecialS"],
    // 2
    [357, "SpecialS"],
    // 3
    [358, "SpecialS"],
    // 4
    [359, "SpecialS"],
    // 5
    [360, "SpecialS"],
    // 6
    [361, "SpecialS"],
    // 7
    [362, "SpecialS"],
    // 8
    [363, "SpecialS"],
    // 9
    [364, "SpecialAirS"],
    // 1
    [365, "SpecialAirS"],
    // 2
    [366, "SpecialAirS"],
    // 3
    [367, "SpecialAirS"],
    // 4
    [368, "SpecialAirS"],
    // 5
    [369, "SpecialAirS"],
    // 6
    [370, "SpecialAirS"],
    // 7
    [371, "SpecialAirS"],
    // 8
    [372, "SpecialAirS"],
    // 9
    [373, "SpecialHi"],
    [374, "SpecialAirHi"],
    [375, "SpecialLw"],
    [376, "SpecialLwCatch"],
    [377, "SpecialLwShoot"],
    [378, "SpecialAirLw"],
    [379, "SpecialAirLwCatch"],
    [380, "SpecialAirLwShoot"]
  ])
}, G3 = {
  scale: 1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1 * 13.75,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SquatWait", "SquatWait1"],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "AttackS4"],
    [342, "AttackHi4"],
    [343, "AttackHi4"],
    [344, "AttackHi4"],
    [345, "AttackLw4"],
    [346, "AttackLw4"],
    [347, "AttackLw4"],
    [348, "SpecialNStart"],
    [349, "SpecialNHold"],
    [350, "SpecialNEnd"],
    [351, "SpecialNEnd"],
    [352, "SpecialAirNStart"],
    [353, "SpecialAirNHold"],
    [354, "SpecialAirNEnd"],
    [355, "SpecialAirNEnd"],
    [356, "SpecialS"],
    [357, "SpecialAirS"],
    [358, "SpecialHiStart"],
    [359, "SpecialHiHold"],
    [360, "SpecialHiEnd"],
    [361, "SpecialHi"],
    [362, "SpecialAirHiStart"],
    [363, "SpecialAirHiHold"],
    [364, "SpecialAirHiEnd"],
    [365, "SpecialHi"],
    [366, "SpecialHi"],
    [367, "SpecialLwStart"],
    [368, "SpecialLwHold"],
    [369, "SpecialLwHit"],
    [370, "SpecialLwEnd"],
    [371, ""],
    [372, "SpecialAirLwStart"],
    [373, "SpecialAirLwHold"],
    [374, "SpecialAirLwHit"],
    [375, "SpecialAirLwEnd"],
    [376, ""]
  ])
}, U3 = {
  scale: 1.15,
  shieldOffset: [5 / 4.5, 34 / 4.5],
  // guess
  shieldSize: 1.15 * 11.875,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "Fuwafuwa"],
    [342, "FallF"],
    [343, "FallB"],
    [344, "AttackAirN"],
    [345, "AttackAirF"],
    [346, "AttackAirB"],
    [347, "AttackAirHi"],
    [348, "AttackAirLw"],
    [349, "AttackS4"],
    // Golf
    [350, "AttackS4"],
    // Frying
    [351, "AttackS4"],
    // Tennis
    [352, "SpecialN"],
    [353, "SpecialN"],
    [354, "SpecialSStart"],
    [355, "SpecialSEnd"],
    [356, "SpecialSJump"],
    [357, "SpecialAirSStart"],
    [358, "SpecialAirSEnd"],
    [359, "SpecialSJump"],
    [360, "SpecialSJump"],
    [361, "SpecialHiStart"],
    [362, "SpecialHiEnd"],
    [363, "SpecialAirHiStart"],
    [364, "SpecialAirHiEnd"],
    [365, "SpecialLw"],
    [366, "SpecialLwHit"],
    [367, "SpecialAirLw"],
    [368, "SpecialAirLwHit"],
    [369, "ItemParasolOpen"],
    [370, "ItemParasolFall"]
  ])
}, x3 = {
  scale: 0.5,
  shieldOffset: [2.724, 9.003],
  // TODO
  shieldSize: 0.5 * 24.3,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialN"],
    [342, "SpecialN"],
    [343, "SpecialSStart"],
    [344, "SpecialSHold"],
    [345, "UNSUPPORTED"],
    [346, "SpecialSEnd"],
    [347, "SpecialS"],
    [348, "SpecialAirSStart"],
    [349, "SpecialAirSHold"],
    [350, "SpecialS"],
    [351, "SpecialAirSEnd"],
    [352, "SpecialS"],
    [353, "SpecialHiStart"],
    [354, "SpecialHiStart"],
    [355, "SpecialHiEnd"],
    [356, "SpecialAirHiStart"],
    [357, "SpecialAirHiStart"],
    [358, "SpecialAirHiEnd"],
    [359, "SpecialLwStart"],
    [360, "SpecialLwLoop"],
    [361, "SpecialLwEnd"],
    [362, "SpecialLwEnd"],
    [363, "SpecialAirLwStart"],
    [364, "SpecialAirLwLoop"],
    [365, "SpecialAirLwEnd"],
    [366, "SpecialAirLwEnd"]
  ])
}, Y3 = {
  scale: 0.9,
  shieldOffset: [2.724, 9.003],
  // TODO
  shieldSize: 0.9 * 12,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialN"],
    [342, "SpecialN"],
    [343, "SpecialSStart"],
    [344, "SpecialSHold"],
    [345, "UNSUPPORTED"],
    [346, "SpecialSEnd"],
    [347, "SpecialS"],
    [348, "SpecialAirSStart"],
    [349, "SpecialAirSHold"],
    [350, "SpecialS"],
    [351, "SpecialAirSEnd"],
    [352, "SpecialS"],
    [353, "SpecialHiStart"],
    [354, "SpecialHiStart"],
    [355, "SpecialHiEnd"],
    [356, "SpecialAirHiStart"],
    [357, "SpecialAirHiStart"],
    [358, "SpecialAirHiEnd"],
    [359, "SpecialLwStart"],
    [360, "SpecialLwLoop"],
    [361, "SpecialLwEnd"],
    [362, "SpecialLwEnd"],
    [363, "SpecialAirLwStart"],
    [364, "SpecialAirLwLoop"],
    [365, "SpecialAirLwEnd"],
    [366, "SpecialAirLwEnd"]
  ])
}, Z3 = {
  scale: 1.08,
  shieldOffset: [0.893, 7.257],
  // TODO
  shieldSize: 1.08 * 11.75,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS31"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialNStart"],
    [342, "SpecialNLoop"],
    [343, "SpecialNEnd"],
    [344, "SpecialNEnd"],
    [345, "SpecialAirNStart"],
    [346, "SpecialAirNLoop"],
    [347, "SpecialAirNEnd"],
    [348, "SpecialAirNEnd"],
    [349, "SpecialS1"],
    [350, "SpecialS2Hi"],
    [351, "SpecialS2Lw"],
    [352, "SpecialS3Hi"],
    [353, "SpecialS3S"],
    [354, "SpecialS3Lw"],
    [355, "SpecialS4Hi"],
    [356, "SpecialS4S"],
    [357, "SpecialS4Lw"],
    [358, "SpecialAirS1"],
    [359, "SpecialAirS2Hi"],
    [360, "SpecialAirS2Lw"],
    [361, "SpecialAirS3Hi"],
    [362, "SpecialAirS3S"],
    [363, "SpecialAirS3Lw"],
    [364, "SpecialAirS4Hi"],
    [365, "SpecialAirS4S"],
    [366, "SpecialAirS4Lw"],
    [367, "SpecialHi"],
    [368, "SpecialAirHi"],
    [369, "SpecialLw"],
    [370, "SpecialLwHit"],
    [371, "SpecialAirLw"],
    [372, "SpecialAirLwHit"]
  ])
}, z3 = {
  scale: 0.88,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 0.88 * 16.25,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4HiS"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4LwS"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialLw"],
    [342, "SpecialAirLw"],
    [343, "SpecialNStart"],
    [344, "SpecialNHold"],
    [345, "SpecialNCancel"],
    [346, "SpecialN"],
    [347, "SpecialAirNStart"],
    [348, "SpecialAirN"],
    [349, "SpecialS"],
    [350, "SpecialS"],
    [351, "SpecialAirS"],
    [352, "SpecialAirS"],
    [353, "SpecialHi"],
    [354, "SpecialAirHi"],
    [355, "SpecialLw"],
    [356, "SpecialAirLw"],
    [357, "AirCatch"],
    [358, "AirCatchHit"]
  ])
}, J3 = {
  scale: 1.4,
  shieldOffset: [0.541, 6.969],
  shieldSize: 1.4 * 11.625,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "Appeal"],
    ["AppealR", "Appeal"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "GuardOn"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialNStart"],
    [342, "SpecialNLoop"],
    [343, "SpecialNCansel"],
    [344, "SpecialNEnd"],
    [345, "SpecialAirNStart"],
    [346, "SpecialAirNLoop"],
    [347, "SpecialAirNCansel"],
    [348, "SpecialAirNEnd"],
    [349, "SpecialSStart"],
    [350, "SpecialS"],
    [351, "SpecialSEnd"],
    [352, "SpecialAirSStart"],
    [353, "SpecialAirS"],
    [354, "SpecialAirSEnd"],
    [355, "SpecialHiStart"],
    [356, "Unsupported"],
    // Invisible
    [357, "SpecialHi"],
    [358, "SpecialAirHiStart"],
    [359, "Unsupported"],
    // Invisible
    [360, "SpecialAirHi"],
    [361, "SpecialLw"],
    [362, "SpecialLw2"],
    [363, "SpecialAirLw"],
    [364, "SpecialAirLw2"]
  ])
}, Q3 = {
  scale: 1.05,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.05 * 6,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "Guard"],
    [342, "Guard"],
    [343, "GuardOff"],
    [344, "GuardDamage"],
    [345, "GuardOn"],
    [346, "SpecialN1"],
    [347, "SpecialN2"],
    [348, ""],
    [349, "SpecialN2"],
    [350, ""],
    [351, "SpecialAirN1"],
    [352, "SpecialAirN2"],
    [353, ""],
    [354, "SpecialAirN2"],
    [355, ""],
    [356, "SpecialSStart"],
    [357, "SpecialSLoop"],
    [358, "SpecialSLoop"],
    [359, "SpecialSEnd"],
    [360, "SpecialAirSStart"],
    [361, "SpecialSLoop"],
    [362, "SpecialSLoop"],
    [363, "SpecialAirSEnd"],
    [364, "SpecialHi"],
    [365, "SpecialAirHi"],
    [366, "SpecialLw"],
    [367, "SpecialLwLanding"],
    [368, "SpecialAirLw"]
  ])
}, q3 = {
  scale: 0.96,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 0.96 * 11.625,
  // world units
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3Hi"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3Lw"],
    ["AttackS3S", "AttackS3"],
    ["AttackS4Hi", "AttackS4Hi"],
    ["AttackS4HiS", "AttackS4Hi"],
    ["AttackS4Lw", "AttackS4Lw"],
    ["AttackS4LwS", "AttackS4Lw"],
    ["AttackS4S", "AttackS41"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "AttackS42"],
    [342, "AppealR"],
    [343, "AppealL"],
    [344, "SpecialNStart"],
    [345, "SpecialNLoop"],
    [346, "SpecialNEnd"],
    [347, "SpecialAirNStart"],
    [348, "SpecialAirNLoop"],
    [349, "SpecialAirNEnd"],
    [350, "SpecialS1"],
    [351, "SpecialS2"],
    [352, "SpecialS1"],
    [353, "SpecialAirS1"],
    [354, "SpecialAirS2"],
    [355, "SpecialAirS1"],
    [356, "SpecialHi"],
    [357, "SpecialAirHi"],
    [358, "SpecialLw"],
    [359, "SpecialAirLw"],
    [360, "AirCatch"],
    [361, "AirCatchHit"]
  ])
}, X3 = {
  scale: 1.26,
  shieldOffset: [0.541, 6.969],
  shieldSize: 1.26 * 11.875,
  animationMap: /* @__PURE__ */ new Map([
    ["AppealL", "AppealL"],
    ["AppealR", "AppealR"],
    ["AttackS3Hi", "AttackS3Hi"],
    ["AttackS3HiS", "AttackS3HiS"],
    ["AttackS3Lw", "AttackS3Lw"],
    ["AttackS3LwS", "AttackS3LwS"],
    ["AttackS3S", "AttackS3S"],
    ["AttackS4Hi", ""],
    ["AttackS4HiS", ""],
    ["AttackS4Lw", ""],
    ["AttackS4LwS", ""],
    ["AttackS4S", "AttackS4S"],
    ["BarrelWait", ""],
    ["Bury", ""],
    ["BuryJump", ""],
    ["BuryWait", ""],
    ["CaptureCaptain", ""],
    ["CaptureDamageKoopa", ""],
    ["CaptureDamageKoopaAir", ""],
    ["CaptureKirby", ""],
    ["CaptureKirbyYoshi", ""],
    ["CaptureKoopa", ""],
    ["CaptureKoopaAir", ""],
    ["CaptureMewtwo", ""],
    ["CaptureMewtwoAir", ""],
    ["CaptureWaitKirby", ""],
    ["CaptureWaitKoopa", ""],
    ["CaptureWaitKoopaAir", ""],
    ["CaptureYoshi", ""],
    ["CatchDashPull", "CatchWait"],
    ["CatchPull", "CatchWait"],
    ["DamageBind", ""],
    ["DamageIce", ""],
    ["DamageIceJump", "Fall"],
    ["DamageSong", "FuraSleepStart"],
    ["DamageSongRv", "FuraSleepEnd"],
    ["DamageSongWait", "FuraSleepLoop"],
    ["DeadDown", ""],
    ["DeadLeft", ""],
    ["DeadRight", ""],
    ["DeadUpFallHitCamera", ""],
    ["DeadUpFallHitCameraIce", ""],
    ["DeadUpFallIce", ""],
    ["DeadUpStar", ""],
    ["DeadUpStarIce", ""],
    ["DownReflect", ""],
    ["EntryEnd", "Entry"],
    ["EntryStart", "Entry"],
    ["Escape", "EscapeN"],
    ["FlyReflectCeil", ""],
    ["FlyReflectWall", "WallDamage"],
    ["Guard", "Guard"],
    ["GuardOff", "GuardOff"],
    ["GuardOn", "GuardOn"],
    ["GuardReflect", "Guard"],
    ["GuardSetOff", "GuardDamage"],
    ["ItemParasolDamageFall", ""],
    ["ItemParasolFall", ""],
    ["ItemParasolFallSpecial", ""],
    ["ItemParasolOpen", ""],
    ["KirbyYoshiEgg", ""],
    ["KneeBend", "Landing"],
    ["LandingFallSpecial", "Landing"],
    ["LiftTurn", ""],
    ["LiftWait", ""],
    ["LiftWalk1", ""],
    ["LiftWalk2", ""],
    ["LightThrowAirB4", "LightThrowAirB"],
    ["LightThrowAirF4", "LightThrowAirF"],
    ["LightThrowAirHi4", "LightThrowAirHi"],
    ["LightThrowAirLw4", "LightThrowAirLw"],
    ["LightThrowB4", "LightThrowB"],
    ["LightThrowF4", "LightThrowF"],
    ["LightThrowHi4", "LightThrowHi"],
    ["LightThrowLw4", "LightThrowLw"],
    ["Rebirth", "Entry"],
    ["RebirthWait", "Wait1"],
    ["ReboundStop", "Rebound"],
    ["RunDirect", ""],
    ["ShieldBreakDownD", "DownBoundD"],
    ["ShieldBreakDownU", "DownBoundU"],
    ["ShieldBreakFall", "DamageFall"],
    ["ShieldBreakFly", ""],
    ["ShieldBreakStandD", "DownStandD"],
    ["ShieldBreakStandU", "DownStandU"],
    ["ShoulderedTurn", ""],
    ["ShoulderedWait", ""],
    ["ShoulderedWalkFast", ""],
    ["ShoulderedWalkMiddle", ""],
    ["ShoulderedWalkSlow", ""],
    ["SwordSwing1", "Swing1"],
    ["SwordSwing3", "Swing3"],
    ["SwordSwing4", "Swing4"],
    ["SwordSwingDash", "SwingDash"],
    ["ThrownB", ""],
    ["ThrownCopyStar", ""],
    ["ThrownF", ""],
    ["ThrownFB", ""],
    ["ThrownFF", ""],
    ["ThrownFHi", ""],
    ["ThrownFLw", ""],
    ["ThrownHi", ""],
    ["ThrownKirby", ""],
    ["ThrownKirbyStar", ""],
    ["ThrownKoopaAirB", ""],
    ["ThrownKoopaAirF", ""],
    ["ThrownKoopaB", ""],
    ["ThrownKoopaF", ""],
    ["ThrownLw", ""],
    ["ThrownLwWomen", ""],
    ["ThrownMewtwo", ""],
    ["ThrownMewtwoAir", ""],
    ["Wait", "Wait1"],
    ["YoshiEgg", ""]
  ]),
  specialsMap: /* @__PURE__ */ new Map([
    [341, "SpecialN"],
    [342, "SpecialAirN"],
    [343, "SpecialSStart"],
    [344, "SpecialSLoop"],
    [345, "SpecialSEnd"],
    [346, "SpecialAirSStart"],
    [347, "SpecialAirSLoop"],
    [348, "SpecialAirSEnd"],
    [349, "SpecialHiStart"],
    [350, "Unsupported"],
    // invisible
    [351, "SpecialHi"],
    [352, "SpecialAirHiStart"],
    [353, "Unsupported"],
    // invisible
    [354, "SpecialAirHi"],
    [355, "SpecialLw"],
    [356, "SpecialLw2"],
    [357, "SpecialAirLw"],
    [358, "SpecialAirLw2"]
  ])
}, ts = [
  K3,
  B3,
  _3,
  C3,
  E3,
  k3,
  I3,
  J3,
  G3,
  U3,
  yf,
  // Popo
  yf,
  // Nana
  Y3,
  z3,
  Q3,
  W3,
  O3,
  R3,
  N3,
  X3,
  q3,
  F3,
  v3,
  x3,
  P3,
  b3,
  Z3
], Va = ["#f97316", "#fde047"], il = ["#16a34a", "#bbf7d0"], $3 = ["#6d28d9", "#c4b5fd"], Lr = "#facc15", kf = "#bae6fd", ze = "#ffffff", as = "#cbd5e1", Bn = "#a16207", ta = (a, r, n = r / 4) => a.left == null || a.left > r ? n : r - a.left, Oi = (a) => {
  const r = Math.cos(a.dir * Math.PI / 180) < -1e-3;
  return { flip: r, turn: r ? 180 - a.dir : a.dir };
}, Ct = (a, r) => ({ flip: !1, turn: -(a.frame * r + a.id * 40) * (Math.cos(a.dir * Math.PI / 180) < 0 ? -1 : 1) }), _l = (a, r, n, o = 0) => a.owner ? { x: a.owner.x + a.owner.facing * r, y: a.owner.y + n, flip: a.owner.facing < 0, turn: o } : { x: a.x, y: a.y, flip: a.facing < 0, turn: o }, Xe = (a, r, n, o = 0, c = 0) => {
  var u, h, p, w;
  return { ..._l(a, r, n, o), ...((h = (u = a.owner) == null ? void 0 : u.hands) == null ? void 0 : h[c]) ?? ((w = (p = a.owner) == null ? void 0 : p.hands) == null ? void 0 : w[0]) };
}, bn = (a, r, n) => {
  var u, h, p, w;
  const o = (h = (u = a.owner) == null ? void 0 : u.hands) == null ? void 0 : h[r], c = (w = (p = a.owner) == null ? void 0 : p.hands) == null ? void 0 : w[n];
  return o && c ? { far: Math.hypot(c.x - o.x, c.y - o.y), turn: Math.atan2(c.y - o.y, (c.x - o.x) * a.owner.facing) * 180 / Math.PI } : null;
}, $r = (a, r, n, o) => {
  var c;
  return Xe(a, r, n, ((c = bn(a, 0, 2)) == null ? void 0 : c.turn) ?? o);
}, Fl = (a, r, n = 0) => {
  const o = Math.cos(a.turn * Math.PI / 180), c = Math.sin(a.turn * Math.PI / 180);
  return { ...a, x: a.x + (a.flip ? -1 : 1) * (r * o - n * c), y: a.y + r * c + n * o };
}, Ki = (a, r, n, o, c) => {
  var u;
  return o + (c - o) * de(((u = a.owner) == null ? void 0 : u.counter) ?? n, r, n);
}, ja = (a, ...r) => !!a.owner && r.includes(a.owner.action), Wi = (a, r, n, o) => [
  N(ce(a * (1.3 + 0.1 * me(o, 8))), r, 0.35),
  z(ce(a), r),
  Me("light", N(ce(a * 0.62, -a * 0.1, a * 0.1), n)),
  N(ce(a * 0.3, -a * 0.2, a * 0.2), ze)
], _f = (a, r) => (n) => ({
  turn: n.dir,
  shapes: [N(`M${-a} 0L-2 -1.1H0.4L1.6 0L0.4 1.1H-2Z`, r), N(`M${-a * 0.75} 0L-2 -0.45H0.2L0.8 0L0.2 0.45H-2Z`, ze)]
}), Ff = (a) => (r) => {
  if (r.state === 5)
    return _n(ta(r, 80, 5), 34, 10, Va);
  const n = r.left != null && r.left < 60 && r.frame % 8 < 4, o = r.state === 0 && ja(r, 358, 359);
  return {
    ...r.state === 0 ? Xe(r, o ? 1 : 4, o ? 13 : 8) : r.state === 4 ? Ct(r, 9) : Ct(r, r.still ? 0 : 6),
    shapes: [
      ae("M0 2Q0.4 3.8 1.8 3.9", Bn, 0.6),
      z(Ut(-0.8, 1.6, 1.6, 1), "#64748b"),
      n ? Me("light", z(ce(2.2), "#dc2626")) : z(ce(2.2), a),
      N(De(0.6, 0.9, -0.8, 0.8), ze, 0.6),
      N(ke(5, 1.1, 0.45, r.frame * 25, 1.9, 4), r.frame % 6 < 3 ? Lr : "#f97316")
    ]
  };
}, Cf = (a, r) => (n) => ({
  // Held at the end of one arm.
  ...n.state === 0 ? Fl(Xe(n, -4, 9, 0, 1), 2.5 * a, 2.4 * a) : Ct(n, 38),
  size: a,
  shapes: [z("M-3.2 -2.6L-0.9 1.7Q0 3 0.9 1.7L3.2 -2.6L1.9 -3.1L0 0.2L-1.9 -3.1Z", r), Me("light", ae("M-2.5 -2.7L-1.9 -1.5M2.5 -2.7L1.9 -1.5", "#b91c1c", 0.7))]
}), V3 = [ae("M-6.6 0H-0.6", Bn, 0.6), z("M1.4 0L-1 1L-0.4 0L-1 -1Z", as), Me("light", N("M-6.8 0L-7.8 1.1H-6L-5 0L-6 -1.1H-7.8Z", "#e2e8f0"))], vf = (a) => (r) => {
  var o;
  const n = a && (r.state !== 4 || (r.left ?? 0) > 0);
  return {
    // Its tail in the one hand, pointing to the bow in the other.
    ...r.state === 0 ? Fl(Xe(r, 1.5, 9.5, ((o = bn(r, 1, 0)) == null ? void 0 : o.turn) ?? 0, 1), 6.8) : r.state === 4 ? { flip: r.facing < 0, turn: -28 } : Oi(r),
    opacity: r.state === 4 ? 0.8 : 1,
    shapes: [...V3, ...n ? Da(1.4, 5, r.frame, Va) : []]
  };
}, Bf = (a) => (r) => {
  var A;
  const n = r.state % 3, o = ((A = r.owner) == null ? void 0 : A.counter) ?? 0, c = n === 1 || n === 0 && o >= 10 ? bn(r, 1, 0) : null, u = c ? c.far / a : 0, h = de(u, 3, 10), p = -2.4 - 2.2 * h, w = 5.6 - 1.1 * h, g = c ? -u : p + (n === 2 ? 1.6 * Math.cos(o * Math.PI / 2) * (1 - de(o, 0, 10)) : 0);
  return { ...Xe(r, 3.5, 9.5, (c == null ? void 0 : c.turn) ?? 0), size: a, shapes: [ae(`M${B(p)} ${B(w)}Q${B(0.9 + 0.5 * h)} ${B(w * 0.62)} 0 0Q${B(0.9 + 0.5 * h)} ${B(-w * 0.62)} ${B(p)} ${B(-w)}`, Bn, 0.9), Me("light", ae(`M${B(p)} ${B(w)}${c ? "L" : "Q"}${B(c ? g : 2 * g - p)} 0${c ? "L" : " "}${B(p)} ${B(-w)}`, "#e2e8f0", 0.25))] };
}, ol = (a, r, n, o = 0) => (c) => {
  var A;
  const u = ((A = c.owner) == null ? void 0 : A.counter) ?? 14, h = c.state >= 6, p = ja(c, 357, 358, 360, 361);
  if (c.state === 0)
    return null;
  const w = h ? a * 0.6 : c.state === 1 ? a * de(u, p ? 7 : 9, p ? 13 : 15) : c.state === 3 ? a * (1 - 0.75 * de(u, 17, 50)) : a * 0.25;
  if (w < 1.5)
    return null;
  const g = Array.from({ length: Math.floor(w / 2.2) }, (L, y) => De(0.95, y % 2 ? 0.25 : 0.65, y * 2.2 + 1, 0.5 * me(c.frame, 10, y / 9))).join("");
  return { ...Xe(c, 4, 9, h ? 15 : 0, o), shapes: [Me("color", ae(g, r, 0.45)), n(w)] };
}, bf = (a) => z(`M${B(a + 2.4)} 0L${B(a - 0.4)} 1.2L${B(a + 0.3)} 0L${B(a - 0.4)} -1.2Z`, "#e2e8f0"), Wf = (a) => (r) => ({
  // In the throws he points it at the one he threw.
  ...$r(r, 5, 10, ja(r, 221) ? 80 : ja(r, 222) ? -80 : ja(r, 220) ? 160 : 0),
  shapes: [z("M-0.9 -0.8H0.5L0.9 0.4H4.6V2H-1.1Z", "#94a3b8"), N(Ut(2.4, 1, 2, 0.5), a)]
}), Hi = z("M2.4 0L-1.6 0.5L-2.4 0L-1.6 -0.5Z", "#e2e8f0"), j3 = (a) => a.state === 2 ? { flip: a.facing < 0, turn: -50, y: a.y + 1.2, opacity: 0.4 + 0.6 * Gt((a.left ?? 120) / 40), shapes: [Hi] } : a.state === 4 ? { ...Ct(a, 33), shapes: [Hi] } : { ...Oi(a), shapes: [N("M-8 0L-2 0.3V-0.3Z", ze, 0.5), Hi] }, e4 = (a) => {
  var o, c;
  const r = Gt(((o = a.owner) == null ? void 0 : o.needles) ?? 1, 1, 6), n = Math.min(28, 95 / Math.max(1, r - 1));
  return { ...Xe(a, -8, 11, ((c = bn(a, 1, 2)) == null ? void 0 : c.turn) ?? 110, 1), size: 0.85, shapes: Array.from({ length: r }, (u, h) => {
    const p = (h - (r - 1) / 2) * n;
    return { ...Hi, d: ha([Ue(5, p), Ue(1.6, p + 14), Ue(0.6, p), Ue(1.6, p - 14)]) };
  }) };
}, Hf = (a, r) => (n) => {
  if (n.state === 0)
    return { shapes: [N(De(9, 3.4, -4, 0) + De(7, 4.6, 4, 1.6) + De(9, 3, 7, -0.6), "#475569", 0.9), Me("light", ae(bt(4, 3, 8, n.frame), r, 0.6))] };
  const o = pl(n.state === 1 ? Math.min(ta(n, a, 8) * 5, 40) : 40, 3.2, n.frame + n.id, 7);
  return { turn: 90, opacity: n.state === 2 ? 0.35 + 0.65 * Gt((n.left ?? 8) / 8) : 1, shapes: [ae(o, r, 3.4, 0.45), ae(o, r, 1.8), ae(o, ze, 0.8), N(ke(6, 4.4, 0.45, n.frame * 17), r, 0.8), N(ce(1.8), ze)] };
}, Mf = (a) => (r) => ({ size: a, shapes: [N(ce(2.4 + 0.4 * me(r.frame, 6)), Lr, 0.4), ae(bt(6, 0.8, 3.6, r.frame), "#eab308", 0.9), ae(bt(6, 0.8, 3.4, r.frame), ze, 0.35), N(ce(1.1), ze)] }), Ef = (a) => (r) => ({ size: a, shapes: [ae(ha([[-2.4, 0], [-1.1, 2.4 + me(r.frame, 5)], [0, 0.6], [1, 3.4 + me(r.frame, 7)], [2.4, 0]], !1), "#eab308", 1), ae(ha([[-2.4, 0], [-1.1, 2.2 + me(r.frame, 5)], [0, 0.6], [1, 3 + me(r.frame, 7)], [2.4, 0]], !1), ze, 0.4)] }), If = (a) => (r) => {
  var h;
  const n = ((h = r.owner) == null ? void 0 : h.counter) ?? 14, o = de(n, 5, 11) * (1 - 0.7 * de(n, 24, 34));
  if (o < 0.1)
    return null;
  const c = 9 * o, u = me(r.frame, 12);
  return { ...Xe(r, 2.5, 10.5), shapes: [z(`M0 0.6Q${B(c * 0.5)} ${B(2 + u)} ${B(c)} ${B(1 + u * 0.8)}Q${B(c * 1.12)} -4 ${B(c * 0.92)} ${B(-8 - u)}Q${B(c * 0.55)} -6.4 ${B(c * 0.3)} -7.6Q${B(c * 0.1)} -4 0 0.6Z`, a), ae(`M${B(c * 0.45)} ${B(1 + u * 0.6)}Q${B(c * 0.6)} -3.4 ${B(c * 0.52)} -6.6`, "#000000", 0.35, 0.25)] };
}, t4 = (a) => {
  const r = ta(a, 80) / 45;
  return r >= 1 ? null : { opacity: 0.85 * (1 - r ** 2), shapes: [7, 0, 1, 2, 3, 4, 5, 6].map((n) => {
    const [o, c] = Ue(n === 7 ? 0 : 2.5 + 6 * Math.sqrt(r) * (0.6 + 0.6 * Bt(n)), n * 52 + 15);
    return N(ce(2.2 + 2.6 * Math.sqrt(r) * (0.6 + 0.6 * Bt(n + 7)), o, c + 5), n % 2 ? "#e7e5e4" : "#d6d3d1");
  }) };
}, a4 = (a, r) => `M0 ${r}C${B(a * 0.85)} ${r} ${a} ${B(r * 0.1)} ${a} ${B(-r * 0.25)}A${a} ${B(r * 0.75)} 0 0 0 ${-a} ${B(-r * 0.25)}C${-a} ${B(r * 0.1)} ${B(-a * 0.85)} ${r} 0 ${r}Z`, Ni = (a) => {
  const r = a / 4;
  return [z(a4(B(3.1 * r), a), "#fefce8"), ...[[-1, 1.2, 0.8], [1.3, 0.2, 1], [-1.1, -1.6, 1], [0.7, -2.3, 0.6]].map(([n, o, c]) => N(ce(c * r, n * r, o * r), "#22c55e"))];
}, r4 = (a) => {
  if (a.state !== 2)
    return a.state === 0 ? { ...Fl(Xe(a, 0, 12, 0, 1), 0.8, 2), shapes: Ni(3.4) } : { ...Ct(a, 14), shapes: Ni(3.4) };
  const r = ta(a, 20, 4) / 20;
  return { opacity: 1 - r ** 3, shapes: [N(ke(9, 8.5 * (0.5 + 0.5 * Math.sqrt(r)), 0.65, a.id * 9), "#fef08a", 0.8 * (1 - de(r, 0.1, 0.5))), ...[0, 1, 2, 3, 4, 5, 6].map((n) => {
    const [o, c] = Ue(2 + 7 * Math.sqrt(r), n * 51 + 12);
    return z(ha([Ue(1.5, n * 70 + r * 200), Ue(1.5, n * 70 + 110 + r * 200), Ue(1.3, n * 70 + 230 + r * 200)].map(([u, h]) => [u + o, h + c - 4 * r * r])), n % 3 ? "#fefce8" : "#22c55e");
  })] };
}, n4 = [1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4.7], i4 = (a) => {
  const r = n4[Math.min(7, a.charge)] ?? 1.2, n = a.state === 0 ? 1 + 0.12 * me(a.frame, 6) : 1;
  return { ...a.state === 0 ? Xe(a, 7.5, 9, 0, 1) : { turn: a.dir }, shapes: [...a.state ? [N(Ii(r * 1.15, r * 4, a.frame), "#0ea5e9", 0.45)] : [], ...Wi(r * n, "#0ea5e9", "#a5f3fc", a.frame), ...a.charge > 5 ? [Me("color", ae(bt(5, r, r * 1.7, a.frame), ze, 0.4))] : []] };
}, o4 = (a) => {
  const r = (900 + Math.min(7, a.charge) * 220) / 256, n = a.state === 9 ? 2 : r, o = a.state === 0 ? 0 : 1.2 * me(a.frame, 14);
  return {
    // Charged behind his back.
    ...a.state === 0 ? Xe(a, -7, 8, 0, 1) : { turn: a.dir, y: a.y + o },
    shapes: [
      N(ke(11, n * 1.22, 0.8, a.frame * 13), "#7c3aed", 0.5),
      Me("color", z(ce(n), "#4c1d95")),
      ...[0, 120, 240].map((c) => Me("light", ae(ha([0, 25, 50, 75, 100].map((u) => Ue(n * (0.8 - u / 160), c + u - a.frame * 15)), !1), $3[1], n * 0.13, 0.85))),
      N(ce(n * 0.16), ze, 0.9)
    ]
  };
}, l4 = (a) => {
  const r = a.state === 1 || a.state === 3;
  return a.state >= 2 ? _n(ta(a, 80, 5), 32, r ? 9 : 6.5, Va) : { ...Oi(a), size: r ? 1.25 : 1, shapes: [N(Ii(0.9, 5, a.frame, -2.6), "#f97316"), z("M-2.8 -1.1H1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1H-2.8Z", r ? "#16a34a" : "#cbd5e1"), z("M-2.8 1.1L-3.9 2.2H-2.2L-1.2 1.1ZM-2.8 -1.1L-3.9 -2.2H-2.2L-1.2 -1.1Z", "#dc2626"), z("M1 -1.1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1Z", "#dc2626")] };
}, Rf = "M-1.2 -2.3Q0 -3.2 1.2 -2.3", ll = "M0 -2.4V-2.9", Kf = De(0.45, 0.4, 0, -2.7), Nf = [
  `M-0.8 0.3V-1.4M0.8 0.3V-1.4${Rf}`,
  `M-1.9 0H-0.7M-1.2 0V-1.5M0.7 0H1.9M1.2 0V-1.5${ll}`,
  `M-2.1 -0.7H-0.6M0.6 -0.7H2.1${ll}`,
  `${De(0.85, 1.05, -1.2, -0.7)}${De(0.85, 1.05, 1.2, -0.7)}${Kf}`,
  `M-1.9 -1.4Q-1.2 1.6 -0.5 -1.4M0.5 -1.4Q1.2 1.6 1.9 -1.4${Kf}`,
  `M-1 0.3V-1.4M2.1 -0.1L0.7 -0.8L2.1 -1.4${ll}`,
  `M-1.1 -0.6V-0.8M1.1 -0.6V-0.8${Rf}`,
  "M-2.1 -0.4L-0.8 0M-2.2 -1.4L-0.7 -0.9M2.1 -0.4L0.8 0M2.2 -1.4L0.7 -0.9M-1.3 -3Q0 -2 1.3 -3M-0.7 -2.1V-2.9M0 -1.9V-2.8M0.7 -2.1V-2.9"
], c4 = (a) => ({
  ...a.state === 0 ? Xe(a, 4.5, 8.5) : Ct(a, a.still ? 0 : a.state === 4 ? 4 : 11),
  shapes: [
    z("M-0.3 1Q-3.1 2.1 -3 4.3Q-1 4 0 1.9Q0.5 4.7 2.5 4.7Q3 2.5 0.4 1Z", "#22c55e"),
    z("M0 -4.6Q-3.5 -3.2 -3.3 -0.7Q-2.9 1.5 0 1.4Q2.9 1.5 3.3 -0.7Q3.5 -3.2 0 -4.6Z", "#fdf2f8"),
    ae(Nf[a.face] ?? Nf[0], "#1c1917", 0.5)
  ]
}), u4 = (a) => {
  const r = a.state === 1 ? ja(a, 369) ? de(a.owner.counter, 5, 13) : 1 : 0, n = 0.8 + 5.4 * r, o = 5 + 2.6 * r, c = o - 0.9 * r;
  return {
    ...$r(a, 3.4, 10, 75),
    shapes: [
      ae("M-1.6 0H11.8", Bn, 0.6),
      z(`M${B(o)} ${B(-n)}Q${B(o + 3.4 * r)} ${B(-n * 0.9)} 11.4 0Q${B(o + 3.4 * r)} ${B(n * 0.9)} ${B(o)} ${B(n)}Q${B(c)} ${B(n * 0.66)} ${B(o)} ${B(n * 0.33)}Q${B(c)} 0 ${B(o)} ${B(-n * 0.33)}Q${B(c)} ${B(-n * 0.66)} ${B(o)} ${B(-n)}Z`, "#f472b6"),
      N(`M${B(o)} ${B(-n * 0.33)}Q${B(o + 3 * r)} ${B(-n * 0.3)} 11.2 0Q${B(o + 3 * r)} ${B(n * 0.3)} ${B(o)} ${B(n * 0.33)}Q${B(c)} 0 ${B(o)} ${B(-n * 0.33)}Z`, "#fce7f3", 0.9)
    ]
  };
}, f4 = (a) => ({
  ...Xe(a, 6.5, 4.5 + (ja(a, 366, 368) ? 0.5 * me(a.frame, 4) : 0)),
  shapes: [z("M-1.7 0.4L-1.9 -3.6H1.9L1.7 0.4Z", "#3b82f6"), z(De(2.2, 1.9, 0, 1), "#fde2c8"), z("M-3.4 2.1Q-3.4 5.8 0 5.8Q3.4 5.8 3.4 2.1Q0 1 -3.4 2.1Z", "#fafafa"), N(ce(1.1, 0, 4) + ce(0.7, -2.4, 3.2) + ce(0.7, 2.4, 3.2), "#dc2626"), N(De(0.25, 0.45, -0.7, 1) + De(0.25, 0.45, 0.7, 1), "#1c1917")]
}), Oa = (a, ...r) => (n) => ({ ...a(n), shapes: r.map((o) => {
  var c;
  return { d: o(n), fill: ((c = n.owner) == null ? void 0 : c.color) ?? "#18181b", stroke: "#000000", width: 0.2 };
}) }), h4 = Oa((a) => Xe(a, 6.5, 7), () => "M-1.6 -2.4H1.6V1.4H-1.6ZM-0.6 1.4H0.6V2.6H1.8V3.6H-0.6Z", (a) => [0, 1, 2, 3].map((r) => {
  const n = (a.frame + r * 3) % 12 / 12;
  return ce(0.35 + n * 0.7, 2.6 + n * 5, 3.1 + (r - 1.5) * n * 1.5);
}).join("")), s4 = Oa((a) => {
  var r, n, o, c;
  return Xe(a, 11, 1 + 3.5 * de(((r = a.owner) == null ? void 0 : r.counter) ?? 8, 3, 6) * (1 - de(((n = a.owner) == null ? void 0 : n.counter) ?? 8, 9, 18)), 20 * de(((o = a.owner) == null ? void 0 : o.counter) ?? 8, 3, 6) * (1 - de(((c = a.owner) == null ? void 0 : c.counter) ?? 8, 9, 18)));
}, () => De(5, 1.1)), p4 = Oa((a) => $r(a, 5, 9, Ki(a, 14, 18, 110, 0)), () => "M-0.4 -0.6H6.5V0.6H-0.4Z", (a) => Xr(3.6, 5.5, 3, a.frame, 6.8, -0.8)), S4 = Oa((a) => _l(a, 0, 15), () => "M-7 0Q-7 7 0 7.2Q7 7 7 0Q5 1.4 3.4 0Q1.7 1.4 0 0Q-1.7 1.4 -3.4 0Q-5 1.4 -7 0Z", () => "M-6.6 0L0 -6L0.3 -6L-3.2 0ZM6.6 0L0 -6L-0.3 -6L3.2 0Z"), w4 = Oa((a) => Xe(a, -7, 7, 0, 1), () => "M-3.6 -1.6Q-3.4 2.4 0.4 2.4Q3.6 2.2 3.6 -1.6Z", () => "M-3.4 -0.8L-6.6 0.9Q-7.2 -0.4 -6 -1.1L-3.4 -1.8Z", (a) => {
  const r = me(a.frame, 10) * 0.6;
  return Ut(-2.4 + r, -3, 1.4, 1.6) + Ut(1.4 - r, -3, 1.4, 1.6);
}), d4 = Oa((a) => _l(a, 0, 17), (a) => ke(8, 3.6, 0.6, a.frame * 9), (a) => ke(8, 6, 0.18, a.frame * -13)), g4 = Oa((a) => Xe(a, 3, 9, Ki(a, 12, 16, 120, -20), 1), () => "M0 -0.45H8V0.45H0Z", () => "M7 -2.6H10.4V2.6H7Z"), A4 = Oa((a) => a.state === 1 ? { turn: 0, y: a.y + 0.8 } : Ct(a, 16), () => "M-1.8 -1.2H1.8A1.2 1.2 0 0 1 1.8 1.2H-1.8A1.2 1.2 0 0 1 -1.8 -1.2Z"), m4 = Oa(() => ({ turn: 0 }), (a) => {
  var n;
  const r = -1.6 * me(Gt(((n = a.owner) == null ? void 0 : n.counter) ?? 0, 0, 12), 24);
  return `M-5.5 1.8Q0 ${B(1.8 + 2 * r)} 5.5 1.8V2.5Q0 ${B(2.5 + 2 * r)} -5.5 2.5Z`;
}, () => [-6.6, 6.6].map((a) => ce(1.1, a, 4.4) + Ut(a - 0.8, -0.4, 1.6, 3.8) + Ut(a - 1, -2.6, 0.8, 2.4) + Ut(a + 0.2, -2.6, 0.8, 2.4)).join("")), L4 = (a) => {
  if (a.state === 11)
    return _n(ta(a, 80, 5), 40, 13, Va);
  const r = a.state === 5, n = a.state === 2, o = r && a.frame % 12 < 6, c = (u, h) => z(De(1.15, 0.65, n ? 0.35 + 1.8 * me(a.frame, 24, h) : u, -3.25 + (n ? 0.7 * Math.max(0, me(a.frame, 24, h + 0.25)) : 0)), Lr);
  return {
    ...a.state === 7 ? Xe(a, 4.5, 8) : a.state === 9 ? Ct(a, 9) : { flip: a.facing < 0, turn: n ? 4 * me(a.frame, 24) : 0 },
    size: r ? 1.08 + 0.1 * me(a.frame, 12) : 1,
    shapes: [
      c(-0.7, 0),
      ae("M0 3.2Q-0.5 4 0.1 4.7", "#d6d3d1", 0.7),
      { ...o ? Me("light", z(ce(3), "#dc2626")) : z(ce(3), "#1c1f24"), stroke: "#6b7280" },
      z(Ut(-1.3, 2.6, 2.6, 0.8), as),
      N(De(0.5, 1, 0.9, 0.6) + De(0.42, 1, 2.1, 0.55), ze),
      c(1.6, 0.5),
      Me("light", N(ke(5, 1.1, 0.45, a.frame * 25, 0.2, 5), a.frame % 6 < 3 ? Lr : "#f97316"))
    ]
  };
}, T4 = (a) => {
  const r = a.state === 1 ? 0.7 * me(a.frame, 20) : a.state === 3 ? 0.7 * me(a.frame, 8) : 0;
  return {
    ...a.state === 4 ? Xe(a, 4.5, 8) : a.state === 5 ? Ct(a, 9) : { flip: a.facing < 0, y: a.y + 0.25 * Math.abs(r) },
    shapes: [
      ae("M-0.4 2.8Q-0.7 4.2 -1.8 5", "#44403c", 0.35),
      z("M-0.9 4.1L-2.6 4.3L-2.2 3ZM-0.9 4.1L0.6 5L0.7 3.6Z", "#dc2626"),
      z(De(1.3, 0.6, -1 + r, -2.8) + De(1.3, 0.6, 1.5 - r, -2.8), "#fbdcc2"),
      z("M-3.1 -0.8Q-3.2 3.1 -0.2 3.1Q2.7 3.1 2.8 -0.2Q2.8 -2.7 0.8 -2.7H-1.6Q-3.1 -2.6 -3.1 -0.8Z", "#fbdcc2"),
      z(De(1.6, 1.3, 3.1, -0.3), "#e8a87c"),
      ae("M-0.4 1.9L0.8 1.7M1.7 1.8L2.6 1.6", "#1c1917", 0.6),
      ae("M0.4 0.9V0.7M2 0.8V0.6", "#1c1917", 0.6),
      ae("M-0.4 -0.5L-3.9 0.1M-0.4 -1.2L-3.8 -1.6", "#44403c", 0.3)
    ]
  };
}, y4 = (a) => {
  const r = a.state === 3 || a.state === 4;
  return {
    flip: a.facing < 0,
    turn: r ? a.frame * 14 : 6 * me(a.frame, 60, a.id / 7),
    y: a.y + 1,
    shapes: [
      ...r ? [] : [ae(`M0 3.6V5.2M${B(-3.2 * me(a.frame, 6))} 5.4H${B(3.2 * me(a.frame, 6))}`, "#a1a1aa", 0.7)],
      z("M-3 -3.4Q-3.6 3.8 0 3.9Q3.6 3.8 3 -3.4Q0 -4.4 -3 -3.4Z", "#dc2626"),
      z(De(1.9, 2.1, 0.5, 1), "#fafafa"),
      N(De(0.42, 0.6, -0.2, 1.6) + De(0.42, 0.6, 1.3, 1.6) + De(0.4, 0.5, 0.55, 0.1), "#18181b")
    ]
  };
}, Of = (a) => ({ flip: a.facing < 0, y: a.y + 6, opacity: 0.25 + 0.45 * Gt((a.left ?? 2) / 4), shapes: [N("M9 0Q4 6 -14 4.6Q-6 2.4 -20 0.6Q-6 -0.6 -16 -3.6Q4 -6 9 0Z", "#60a5fa", 0.7), N("M7 0Q2 3.2 -9 2.2Q-2 0.6 -11 -1.4Q2 -3.2 7 0Z", "#dbeafe")] }), D4 = {
  6: L4,
  7: T4,
  // 2 in the hand, 3 thrown, 0 lies on the ground (its place is 7 above it).
  12: (a) => ({ ...a.state === 2 ? $r(a, 4.5, 8, 55) : a.state === 3 ? Ct(a, 16) : { x: a.x - 7, y: a.y - 6 }, shapes: [N("M1 -1H15.6L16.6 0L15.6 1H1Z", "#f472b6", 0.55), N("M1 -0.45H15.2V0.45H1Z", ze), z("M-2.2 -0.7H1V0.7H-2.2Z", "#71717a")] }),
  48: (a) => ({ turn: a.dir, shapes: Da(2.3, 6, a.frame, Va) }),
  49: (a) => {
    const [r, n] = [["#dc2626", "#fafafa"], ["#2563eb", "#facc15"], ["#16a34a", "#fafafa"], ["#facc15", "#dc2626"]][a.id % 4];
    return { ...Ct(a, 17), shapes: [z("M0 -1.35H1.4A1.35 1.35 0 0 1 1.4 1.35H0Z", r), Me("light", z("M0 -1.35H-1.4A1.35 1.35 0 0 0 -1.4 1.35H0Z", n)), N("M-1.6 0.5H1.6V0.9H-1.6Z", ze, 0.5)] };
  },
  50: (a) => ({ ...Oi(a), y: a.y + 5, opacity: 0.25 + 0.75 * Gt((a.left ?? 14) / 14), shapes: [z("M-1.6 -6.6Q5.4 0 -1.6 6.6Q1.4 0 -1.6 -6.6Z", "#7dd3fc"), N("M-0.2 -4.4Q3.6 0 -0.2 4.4Q1.8 0 -0.2 -4.4Z", ze)] }),
  51: (a) => ({ ...$r(a, 2, 5.5, Ki(a, 10, 17, 150, -10)), shapes: [z(Ut(-1, -0.5, 9, 1), Bn), z("M7.4 -3.9H12.4V3.9H7.4Z", "#d97706"), N(Ut(7.4, -3.2, 1, 6.4) + Ut(11.4, -3.2, 1, 6.4), "#fbbf24")] }),
  52: (a) => ({ ...Ct(a, 12), opacity: Gt((a.left ?? 20) / 12), shapes: [z(ke(5, 3.6, 0.5), Lr), N(De(0.35, 0.7, -0.7, 0.5) + De(0.35, 0.7, 0.7, 0.5), "#1c1917")] }),
  54: _f(9, "#ef4444"),
  55: _f(11, "#3b82f6"),
  56: Of,
  57: Of,
  58: Ff("#2f55c9"),
  59: Ff("#2f55c9"),
  60: Cf(1.1, "#eab308"),
  61: Cf(0.95, "#eab308"),
  62: ol(29, "#cbd5e1", bf),
  63: ol(25, "#cbd5e1", bf),
  64: vf(!1),
  65: vf(!0),
  66: (a) => ({ turn: a.dir, shapes: [ae(pl(5, 1.4, a.frame, 1.6), Lr, 1.2), ae(pl(5, 1.4, a.frame, 1.6), ze, 0.4), N(ke(4, 1.7, 0.4, a.frame * 21, 5), "#f97316")] }),
  67: (a) => {
    const r = Math.min(1, (a.left ?? 60) / 25), n = 5 + 10 * r;
    return { y: a.y - 1.5, shapes: [z(Xr(9, n, 3, a.frame), Va[0]), N(Xr(6, n * 0.68, 3, a.frame + 4), Va[1]), N(Xr(3, n * 0.35, 2, a.frame + 8), ze, 0.8)] };
  },
  68: (a) => ({ size: a.state === 0 ? 0.6 + 0.9 * Gt(ta(a, 119, 60) / 119) : 1.5, shapes: [N(ke(8, 5, 0.55, a.frame * 7), il[0], 0.45), ...Wi(2.4, "#22c55e", "#dcfce7", a.frame), ae(bt(5, 2.6, 5, a.frame), il[1], 0.35)] }),
  78: (a) => ({ shapes: [N(ce(13 + me(a.frame, 6)), "#22c55e", 0.35), z(ke(12, 11, 0.7, a.frame * 6), "#4ade80"), N(ke(9, 7.5, 0.7, -a.frame * 9), "#dcfce7"), N(ce(3.6), ze)] }),
  69: (a) => ({ shapes: [N(ce(3 + 0.4 * me(a.frame, 6)), "#60a5fa", 0.5), ae(bt(6, 1.4, 4.4, a.frame), "#93c5fd", 0.7), z(ce(1.8), "#3b82f6"), N(ce(1.1), ze)] }),
  ...Object.fromEntries([70, 71, 72, 73].map((a, r) => [a, (n) => ({ shapes: [N(ce(2.2 - r * 0.35), "#60a5fa", 0.55 - r * 0.08), ae(bt(4, 0.4, 3 - r * 0.4, n.frame + r), "#bfdbfe", 0.5), N(ce(1 - r * 0.15), ze, 0.9)] })])),
  74: Wf("#ef4444"),
  75: Wf("#3b82f6"),
  76: Bf(1),
  77: Bf(0.8),
  79: j3,
  80: e4,
  81: Hf(60, "#facc15"),
  82: Hf(40, "#facc15"),
  83: If("#facc15"),
  84: If("#f8fafc"),
  85: t4,
  86: r4,
  88: (a) => ({ ...Ct(a, 18), shapes: [z(ke(5, 2.4, 0.5), Lr)] }),
  89: Mf(1.15),
  90: Ef(1.15),
  91: Mf(1),
  92: Ef(1),
  93: (a) => a.state === 3 ? _n(ta(a, 80, 5), 26, 6, ["#38bdf8", "#e0f2fe"]) : { shapes: [N(ce(2.4 + 0.4 * me(a.frame, a.left != null && a.left < 20 ? 6 : 18)), "#38bdf8", 0.4), ...Wi(1.7, "#0284c7", "#a5f3fc", a.frame)] },
  94: i4,
  95: l4,
  96: ol(38, "#38bdf8", (a) => N(ce(1.3, a), "#e0f2fe"), 1),
  97: (a) => {
    var n;
    const r = a.state === 0 ? 4 : a.state === 1 ? 22 * de(((n = a.owner) == null ? void 0 : n.counter) ?? 25, 16, 26) || 8 : a.state === 4 ? 9 : 26;
    return { ...Xe(a, 4, 9.5, 0, 1), shapes: [Me("color", ae(`M0 0${Array.from({ length: 16 }, (o, c) => `L${B(r * (c + 1) / 16)} ${B((c + 1) / 16 * 2.6 * me(a.frame, 16, -c / 10))}`).join("")}`, "#cbd5e1", 0.7))] };
  },
  98: (a) => ({ shapes: [z(ke(10, 6.5, 0.65, a.frame * 9), "#f472b6"), N(ke(8, 4, 0.65, -a.frame * 9), "#fce7f3")] }),
  99: c4,
  100: (a) => {
    const r = ta(a, 28, 12) / 28, n = 1.4 + 2.6 * Math.sqrt(r);
    return { turn: a.dir, opacity: 1 - r ** 4, shapes: Da(n, n * 2, a.frame + a.id * 3, Va) };
  },
  101: (a) => ({ ...$r(a, 3, 6, Ki(a, 18, 23, 140, -10)), shapes: [z("M-0.4 -0.4H3L9 -1.1A1.1 1.1 0 0 1 9 1.1L3 0.4H-0.4Z", "#d6a35c"), N(Ut(0, -0.42, 1.6, 0.84), "#b91c1c")] }),
  102: (a) => {
    var u;
    const r = ((u = a.owner) == null ? void 0 : u.counter) ?? 20, n = bn(a, 0, 1), [o, c] = n ? Ue(n.far, n.turn) : ja(a, 345, 346, 347) ? [-9 + 18 * de(r, 18, 34), -4.6] : Ue(10, -20 + 200 * de(r, 6, 34));
    return { ...Xe(a, 1.5, 7), shapes: [Me("color", ae(`M0 0L${B(o)} ${B(c)}`, "#e2e8f0", 0.3)), z(ce(1.9, o, c), "#dc2626"), N(ke(4, 1.5, 0.4, a.frame * 30, o, c), "#fecaca")] };
  },
  103: u4,
  104: f4,
  105: (a) => ({ turn: a.dir, shapes: Da(2, 5, a.frame, il) }),
  106: (a) => ({ ...a.state === 1 ? { flip: a.facing < 0 } : Ct(a, a.state === 3 ? 7 : 0), opacity: a.left != null && a.left < 8 && a.state > 1 ? 0.5 : 1, shapes: [z("M-2.6 -1.9L-1.8 1.9L1.4 2.4L2.7 0.4L2.1 -2Z", kf), N("M-1.8 1.9L-0.4 0.3L2.7 0.4L1.4 2.4Z", "#f0f9ff")] }),
  107: (a) => {
    const r = ta(a, 10, 4) / 11;
    return { turn: a.dir, opacity: 0.9 * (1 - r ** 3), shapes: [0, 1, 2].map((n) => Me(n % 2 ? "light" : "color", N(ce(1.2 + r * 1.8, (n - 1) * 2.2, (Bt(a.id + n) - 0.5) * 3), n % 2 ? ze : kf, 0.75))).concat(N(ke(6, 1.4, 0.35, a.frame * 12), ze)) };
  },
  108: (a) => {
    const r = a.state === 1 ? 2.4 : 1.2 + 1.4 * Gt(ta(a, 64, 30) / 64);
    return { shapes: [N(ke(7, r * 1.9, 0.6, a.frame * 11), "#f97316", 0.6), ...Wi(r, "#dc2626", "#fdba74", a.frame)] };
  },
  109: (a) => _n(ta(a, 58, 6), 34, 8, ["#dc2626", "#fdba74"]),
  110: (a) => ({ turn: a.dir, shapes: [N(De(3, 1.1), "#a3e635", 0.5), z(ke(4, 1.9, 0.35, a.frame * 24), "#ecfccb")] }),
  111: (a) => ({ turn: a.dir, shapes: [0, 1, 2, 3, 4].map((r) => N(ce(0.7 + 0.5 * Bt(r), (r - 2) * 1.8, 3 * (Bt(r + a.id) - 0.5)), r % 2 ? "#fef08a" : "#facc15", 0.85)) }),
  112: o4,
  113: (a) => {
    const r = a.owner, n = r == null ? void 0 : r.partner;
    if (!r || !n)
      return null;
    const o = n.x - r.x, c = n.y - r.y;
    return { x: r.x, y: r.y + 5, shapes: [Me("color", ae(`M0 0Q${B(o / 2)} ${B(c / 2 - 3)} ${B(o)} ${B(c)}`, "#fde68a", 0.6))] };
  },
  114: h4,
  115: s4,
  116: p4,
  117: S4,
  118: w4,
  119: d4,
  120: g4,
  122: A4,
  124: m4,
  210: y4
}, k4 = { 130: 48, 131: 49, 132: 105, 133: 106, 134: 104, 135: 111, 136: 54, 137: 55, 138: 74, 139: 75, 140: 64, 141: 65, 142: 76, 143: 77, 144: 112, 145: 68, 146: 78, 147: 89, 148: 90, 149: 91, 150: 92, 151: 94, 152: 79, 153: 80, 154: 100, 155: 122 };
function _4(a, { frame: r, owner: n }) {
  const o = a.typeId ?? -1, c = D4[k4[o] ?? o];
  if (!c)
    return null;
  const u = a.positionX ?? 0, h = a.positionY ?? 0, p = a.velocityX ?? 0, w = a.velocityY ?? 0, g = (a.facingDirection ?? 1) < 0 ? -1 : 1, A = Math.hypot(p, w) < 0.01, L = c({ state: a.state ?? 0, x: u, y: h, facing: g, still: A, dir: A ? g < 0 ? 180 : 0 : Math.atan2(w, p) * 180 / Math.PI, left: a.expirationTimer ?? null, frame: r, charge: a.chargePower ?? 0, face: a.turnipFace ?? 0, id: Math.abs(a.spawnId ?? 0), owner: n });
  return L && { x: u, y: h, flip: !1, turn: 0, size: 1, opacity: 1, ...L };
}
const ya = ["#f97316", "#fde047"], Ci = ["#7e22ce", "#e879f9"], xt = "#ffffff", rs = (a, r, n, o = 4) => de(a, r - 1, r + o - 1) * (1 - de(a, n - o, n)), Wt = (a, r, n) => (o) => {
  const c = rs(o.c, a, r);
  return c > 0 ? n(o, c) : null;
}, en = (a, r, n, o, c, u = 0) => Array.from({ length: a }, (h, p) => {
  const w = (o / 22 + Bt(p)) % 1, g = Math.floor(o / 22 + Bt(p));
  return N(ke(4, 1.7 * Math.sin(Math.PI * w), 0.28, 90, (Bt(p * 7 + g) - 0.5) * r, u + (Bt(p * 3 + g * 5) - 0.5) * n + w * 2), p % 2 ? xt : c);
}), Pf = (a, r) => ({ c: n, frame: o }) => n < a - 3 ? n < 14 ? null : { x: -5, y: 9, turn: 90, opacity: 0.9, shapes: Da(0.8 + 1.8 * de(n, 14, a - 3), 5, o, r) } : n < a + 22 ? { x: 9 + 6 * de(n, a - 3, a + 2), y: 9.5, behind: !0, opacity: 1 - de(n, a + 12, a + 22), shapes: Da(4.6, 17, o, r) } : null, vi = (a, r, n, o, c) => Wt(o, 60, ({ frame: u }, h) => ({ x: a, y: r, turn: n, opacity: h, behind: !0, shapes: Da(4.2, 17, u, c) })), Gf = (a) => Wt(1, 20, ({ c: r, frame: n }, o) => ({ x: 6, y: 8 + 9 * de(r, 0, 9), turn: 75, opacity: o, shapes: Da(2.8, 9, n, a) })), F4 = ({ c: a, frame: r }) => ({ behind: !0, opacity: de(a, 0, 8), shapes: [z(Xr(15, 13 + 7 * de(a, 0, 40), 4, r, 0, -2), ya[0]), N(Xr(10, 10 + 4 * de(a, 0, 40), 3, r + 4, 0, -1), ya[1], 0.9)] }), C4 = ({ frame: a, rotation: r }) => {
  const [n, o] = Ue(3, r - 90);
  return { x: n, y: 8 + o, turn: r, behind: !0, shapes: Da(6.8, 23, a, ya) };
}, Uf = ha([90, 30, -30, -90, -150, 150].map((a) => Ue(7, a))), v4 = ({ middle: a }) => ({ y: a, shapes: [{ d: Uf, fill: "#8abce9", opacity: 0.35 }, Me("light", ae(Uf, "#8abce9", 1.8))] }), B4 = (a) => Wt(3, 30, ({ c: r, frame: n, middle: o }, c) => ({ y: o, opacity: c, shapes: [N(ce(9 + 1.5 * me(r, 12)), a, 0.25), ae(ce(9 + 1.5 * me(r, 12)), a, 0.7, 0.8), N(ke(4, 5, 0.18, r * 3, 4, 7), xt), ae(bt(4, 9, 11.5, n), xt, 0.4)] })), b4 = (a) => Wt(1, 16, ({ c: r }, n) => ({ x: 9, y: 9, opacity: n, turn: -20, shapes: [z(ke(8, 4 + 6 * de(r, 0, 6), 0.35, 0), a), N(ke(8, 2 + 4 * de(r, 0, 6), 0.35, 22), xt)] })), W4 = (a) => ({ c: r, frame: n, middle: o }) => ({ y: o, opacity: 0.8, shapes: en(4, 14, 12, r + n * 0.5, a) }), H4 = Wt(5, 20, ({ c: a }, r) => ({ x: 16, y: 5, opacity: r, shapes: [Me("color", N("M-13 0L4 -1.6L9 0L4 1.6Z", "#bae6fd", 0.8)), N(ke(4, 3 + 5 * de(a, 2, 7), 0.2, 45), xt)] })), M4 = Wt(3, 24, ({ c: a, frame: r }, n) => ({ x: 14, y: 8, opacity: n, shapes: [z(ke(10, 4 + 5 * de(a, 2, 8), 0.65, r * 5), ya[0]), N(ke(8, 2.5 + 3.5 * de(a, 2, 8), 0.65, -r * 7), ya[1])] })), E4 = Wt(1, 20, ({ c: a, frame: r, middle: n }, o) => ({ y: n, opacity: o, shapes: [N(ce(8 + 6 * de(a, 0, 5)), "#facc15", 0.3), ae(bt(8, 4, 15, r), "#facc15", 1.1), ae(bt(8, 4, 14, r), xt, 0.4)] })), I4 = ({ frame: a, middle: r }) => ({ y: r, behind: !0, shapes: [Me("color", N(ce(7), "#fde047", 0.35)), ae(bt(6, 5, 10, a), "#facc15", 0.6)] }), xf = ({ c: a, frame: r, middle: n }) => {
  const o = de(a, 4, 40);
  return o ? { y: n, opacity: 0.9, shapes: [N(De(9 * o, 12 * o), "#c4b5fd", 0.35 * o), ae(De(13 - 6 * o, 15 - 5 * o), "#a78bfa", 0.7, o), ...en(6, 18, 20, r, "#c4b5fd")] } : null;
}, Yf = ({ c: a, frame: r, middle: n }) => {
  const o = de(a, 0, 24);
  return o < 1 ? { y: n, opacity: 1 - o, shapes: [N(De(9, 12), "#c4b5fd", 0.4), ae(De(8 + 8 * o, 11 + 8 * o), "#a78bfa", 0.7), ...en(6, 18, 20, r, "#c4b5fd")] } : null;
}, Zf = (a, r) => Wt(a, r, ({ frame: n, middle: o }, c) => ({ y: o, opacity: c, shapes: [N(De(8, 11), "#4ade80", 0.25), ...en(7, 16, 20, n, "#86efac")] })), R4 = Wt(4, 42, ({ c: a, middle: r }, n) => {
  const o = (u) => `M0 13L${B(u)} 5V-5L0 -13`, c = (u) => 10 * Math.cos((a / 24 + u / 6) * Math.PI);
  return { y: r, opacity: n, shapes: [N("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#38bdf8", 0.35), ae("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#e0f2fe", 0.7), ae([0, 1, 2, 3, 4, 5].map((u) => o(c(u))).join(""), "#7dd3fc", 0.4, 0.8)] };
}), Pi = (a, r) => [a, Me("light", { ...a, ...r })], K4 = ({ c: a, frame: r, middle: n }) => a < 44 ? { y: n, opacity: 1 - de(a, 34, 44), shapes: [N(ce(8.5), "#60a5fa", 0.35), ae(bt(8, 4, 12, r), "#93c5fd", 0.9), ae(bt(8, 4, 11, r), xt, 0.35)] } : null, N4 = ({ frame: a, middle: r }) => ({ y: r, shapes: [N(ce(9), "#3b82f6", 0.25), ...[0, 1, 2].map((n) => {
  const o = 1 - (a + n * 8) % 24 / 24;
  return Pi(ae(ce(2 + 8 * o), n % 2 ? "#22c55e" : "#60a5fa", 0.6, 0.9 - 0.6 * o), { width: 0.25 });
}).flat()] }), O4 = Wt(3, 40, ({ frame: a, middle: r }, n) => ({ y: r, opacity: n, shapes: [ae(bt(7, 6, 12, a), "#facc15", 0.8), ae(De(11, 3 + me(a, 6)), "#fde68a", 0.5, 0.7)] })), P4 = Wt(11, 38, ({ c: a, frame: r, middle: n }, o) => ({ x: 11, y: n, opacity: o, shapes: [N(ce(6 + 0.6 * me(r, 8)), "#a855f7", 0.35), ...[0, 1, 2].map((c) => ae(ha(Array.from({ length: 9 }, (u, h) => Ue(1 + h * 0.7, a * 16 + c * 120 + h * 26)), !1), c ? "#d8b4fe" : xt, 0.6))] })), zf = (a, r) => Wt(a, r, ({ frame: n, middle: o }, c) => ({ y: o, opacity: c, shapes: [N(De(7, 11), "#7e22ce", 0.3), ...en(6, 16, 20, n, "#c084fc")] })), G4 = (a, r, n) => `M${B(a)} ${B(r + n)}h${B(n)}L${B(a)} ${B(r)}h${B(n)}`, ns = (a, r) => [0, 1, 2].map((n) => {
  const o = (r / 66 + n / 3) % 1;
  return Pi(Me("color", ae(G4(3 + o * 5 + 0.6 * me(r, 40, n / 3), a + o * 9, 1 + 1.6 * o), xt, 0.55, Math.sin(Math.PI * o))), { width: 0.25 });
}).flat(), U4 = ({ c: a, frame: r, middle: n }) => a < 10 ? { y: n, behind: !0, opacity: 1 - de(a, 5, 10), shapes: [z(ke(10, 6 + 5 * de(a, 0, 4), 0.55, 0), "#f472b6"), N(ke(8, 4 + 3 * de(a, 0, 4), 0.55, 20), xt)] } : { shapes: ns(9, r) }, x4 = (a, r) => ce(0.9, a, r) + Ut(a + 0.5, r, 0.4, 3.4) + `M${B(a + 0.5)} ${B(r + 3.4)}l1.8 -0.8v-0.9l-1.8 0.8Z`, Y4 = ({ frame: a }) => ({ shapes: [0, 1, 2, 3].map((r) => {
  const n = (a / 56 + r / 4) % 1, [o, c] = Ue(6 + 9 * n, 25 + r * 45);
  return Pi(Me("color", N(x4(o, c + 6), ["#f9a8d4", "#93c5fd", "#fde047", "#86efac"][r], Math.sin(Math.PI * n))), { d: ce(0.55, o, c + 6) });
}).flat() }), Z4 = Wt(6, 62, ({ c: a, middle: r }, n) => ({ y: r - 1, opacity: 0.9 * n, shapes: [0, 1].map((o) => {
  const c = a * 24 + o * 180, u = (h, p = 1) => {
    const [w, g] = Ue(14 * p, c - h);
    return [w, g * 0.26];
  };
  return Me(o ? "color" : "light", N(ha([...[0, 25, 50, 75, 100].map((h) => u(h)), ...[75, 50, 25].map((h) => u(h, 0.55 + h / 260))]), o ? "#bae6fd" : xt, 0.75));
}) })), Jf = (a) => ({ c: r, middle: n }) => {
  const o = rs(r, 1, 18, 5);
  return o > 0 ? { x: 7, y: n + (a ? 6 : -4), turn: a ? 25 : -25, opacity: o, shapes: [z("M-4 -10Q9 -4 2 11Q4 0 -4 -10Z", "#7dd3fc"), N("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", xt)] } : null;
}, z4 = ({ action: a, before: r, frame: n, c: o }) => [348, 354].includes(a) || r !== void 0 && [348, 354].includes(r) ? { x: -4, y: 5, behind: !0, shapes: Da(5, 20, n, ya) } : { x: -9, y: 5, behind: !0, shapes: [0, 1, 2].map((c) => {
  const u = (o + c * 4) % 12 / 12;
  return N(ce(1.4 + 1.6 * u, -8 * u, (Bt(c) - 0.5) * 4), "#e7e5e4", 0.6 * (1 - u));
}) }, J4 = Wt(3, 26, ({ c: a }, r) => ({ x: 5, opacity: r, shapes: [0, 1, 2].map((n) => {
  const o = (a + n * 5) % 15 / 15;
  return z(De(0.35 + 1.1 * Math.abs(me(a, 12, n / 3)), 1.5, n * 1.6 - 1, 15 + 7 * o - 5 * o * o), "#facc15");
}) })), Q4 = ({ frame: a }) => ({ behind: !0, opacity: 0.6, shapes: en(4, 11, 3, a, "#f9a8d4", -1) }), is = (a) => ({ c: r }) => ({ y: a, turn: 5 * me(r, 16), shapes: Ni(a) }), q4 = ({ frame: a }) => ({ y: 7, turn: -a * 13, shapes: Ni(7) }), X4 = ({ middle: a }) => ({ y: a, shapes: [z("M-7 -6L-8 1L-5 6L1 7.5L6 5.5L8 0L7 -6Z", "#78716c"), Me("light", N("M-5 1L-4 5L0.5 6.3L3 4L-1 2Z", "#a8a29e"))] }), $4 = ({ middle: a }) => ({ y: a, shapes: [{ ...z("M-7 -9L-8 6L-3 10.5L5 9.5L8.5 3L7 -9Z", "#bae6fd"), opacity: 0.6 }, N("M-5 4L-2 8L0 7.4L-4 0Z", xt, 0.7)] }), V4 = ({ frame: a, middle: r }) => ({ y: r * 2, shapes: [0, 1, 2].map((n) => {
  const [o, c] = Ue(5.5, a * 6 + n * 120);
  return Pi(z(ke(5, 1.3, 0.5, 90, o, c * 0.28), "#facc15"), { d: ke(5, 0.8, 0.5, 90, o, c * 0.28), stroke: void 0 });
}).flat() }), Qf = [[[353, 354], F4], [[355, 356], C4], [[360, 361, 362, 364, 365, 366, 367, 369], v4]], qf = (a, r, n) => [[[369, 371], B4(a)], [[370, 372], b4(a)], [[342, 346], W4(n)], [[343, 344, 347, 348], r]], Xf = [[[362, 366], E4], [[354, 357], I4]], $f = [[[347, 348], J4]], Vf = [[[356, 357], Z4]], j4 = {
  "Captain Falcon": [[[347, 348], Pf(53, ya)], [[350, 352], Gf(ya)], [[357], vi(9, 5, 0, 13, ya)], [[359], vi(6, 0, -42, 13, ya)]],
  Ganondorf: [[[347, 348], Pf(71, Ci)], [[350, 352], Gf(Ci)], [[357], vi(9, 5, 0, 13, Ci)], [[359], vi(6, 0, -42, 13, Ci)]],
  Fox: Qf,
  Falco: Qf,
  Marth: qf("#93c5fd", H4, "#93c5fd"),
  Roy: qf("#fb923c", M4, "#fb923c"),
  Pikachu: Xf,
  Pichu: Xf,
  Zelda: [[[341, 342], R4], [[349, 352], Zf(10, 36)], [[351, 354], Zf(1, 18)], [[355, 357], xf], [[356, 358], Yf]],
  Sheik: [[[361, 363], xf], [[362, 364], Yf]],
  Ness: [[[361, 365], K4], [[368, 369, 373, 374], N4]],
  Samus: [[[353, 354], O4]],
  Mewtwo: [[[351, 352], P4], [[353, 356], zf(1, 12)], [[355, 358], zf(1, 14)]],
  Jigglypuff: [[[369, 370, 371, 372], U4], [[365, 366, 367, 368], Y4]],
  Mario: $f,
  "Dr. Mario": $f,
  Luigi: [[[347, 348, 351, 353, 354], z4]],
  Link: Vf,
  "Young Link": Vf,
  Kirby: [[[386, 390], Jf(!0)], [[387, 391], Jf(!1)], [[394, 397], X4]],
  // His shield is an egg.
  Yoshi: [[[341, 342, 344], is(8.5)], [[357, 358, 361, 362], q4]],
  Peach: [[[341, 344, 345, 346, 347, 348], Q4]]
}, eA = [[[277, 332], is(7)], [[325], $4], [[297, 298], ({ frame: a, middle: r }) => ({ shapes: ns(r * 1.5, a) })], [[211], V4]], os = (a) => new Map(a.flatMap(([r, n]) => r.map((o) => [o, n]))), tA = os(eA), aA = Object.fromEntries(Object.entries(j4).map(([a, r]) => [a, os(r)]));
function rA(a, { facing: r, middle: n, rotation: o, before: c }) {
  var v;
  const u = ((v = aA[Dr[a.internalCharacterId]]) == null ? void 0 : v.get(a.actionStateId)) ?? tA.get(a.actionStateId), h = u == null ? void 0 : u({ action: a.actionStateId, before: c, c: Math.max(0, a.actionStateFrameCounter), frame: a.frameNumber, rotation: o, middle: n });
  if (!h)
    return null;
  const { x: p = 0, y: w = 0, turn: g = 0, size: A = 1, opacity: L = 1, behind: y = !1, shapes: _ } = h;
  return { x: a.xPosition + p * r, y: a.yPosition + w, flip: r < 0, turn: g, size: A, opacity: Gt(L), behind: y, shapes: _ };
}
const Vr = 10;
function gl(a) {
  return [[a.followers, Vr], [a.players, 0]].flatMap(
    ([r, n]) => Object.entries(r ?? {}).flatMap(([o, c]) => c != null && c.post ? [{ key: Number(o) + n, playerIndex: Number(o), post: c.post, pre: c.pre ?? void 0 }] : [])
  );
}
function ls(a, r, n) {
  return {
    playerIndex: a.playerIndex ?? 0,
    internalCharacterId: a.internalCharacterId ?? 0,
    actionStateId: a.actionStateId ?? 0,
    actionStateFrameCounter: a.actionStateCounter ?? 0,
    xPosition: a.positionX ?? 0,
    yPosition: a.positionY ?? 0,
    facingDirection: a.facingDirection ?? 1,
    shieldSize: a.shieldSize ?? 0,
    lCancelStatus: a.lCancelStatus ?? 0,
    hurtboxCollisionState: a.hurtboxCollisionState ?? 0,
    joystickX: (r == null ? void 0 : r.joystickX) ?? void 0,
    joystickY: (r == null ? void 0 : r.joystickY) ?? void 0,
    trigger: (r == null ? void 0 : r.trigger) ?? void 0,
    frameNumber: n
  };
}
const cs = Dr.indexOf("Zelda"), us = Dr.indexOf("Sheik"), nA = kl.indexOf("Zelda"), iA = kl.indexOf("Sheik");
function Al(a, r) {
  return a === cs ? nA : a === us ? iA : r;
}
function oA(a, r, n = {}) {
  var C, E, I, Q, X, Te, O;
  const o = ts[a.internalCharacterId];
  if (!o)
    return null;
  const c = ((C = n.since) == null ? void 0 : C.start) ?? AA(a, n) ?? a, u = D3[a.actionStateId], h = (u !== void 0 ? o.animationMap.get(u) : void 0) ?? o.specialsMap.get(a.actionStateId) ?? u ?? "", p = cA(a, u) ? "" : r[h] ? h : hA(u, r, n.thrownBy), w = r[p], g = (p === ml && h !== ml ? uA : Math.floor(Math.max(0, a.actionStateFrameCounter))) % ((w == null ? void 0 : w.length) ?? 1), A = w == null ? void 0 : w[g], L = A !== void 0 && A.startsWith("frame") ? w == null ? void 0 : w[Number(A.slice(5))] : A, y = p === "DamageFlyRoll" ? mA(a, ((E = n.since) == null ? void 0 : E.previous) ?? ((I = n.getStateOnFrame) == null ? void 0 : I.call(n, a.playerIndex, a.frameNumber - 1))) : jf(a) ? TA(c) : 0, _ = yA(p) ? a.facingDirection : c.facingDirection, v = fs(a.playerIndex, n);
  return {
    playerState: a,
    path: L,
    innerColor: v,
    shield: wA(a, c, o, p, v),
    effect: rA(a, {
      facing: _,
      middle: o.shieldOffset[1] * o.scale,
      rotation: jf(a) ? y * _ : 0,
      before: ((Q = n.since) == null ? void 0 : Q.before) ?? ((Te = (X = n.getStateOnFrame) == null ? void 0 : X.call(n, a.playerIndex, c.frameNumber - 1)) == null ? void 0 : Te.actionStateId)
    }),
    outerColor: c.lCancelStatus === 2 ? "red" : a.hurtboxCollisionState !== 0 ? "blue" : "black",
    transforms: [
      `translate(${a.xPosition} ${a.yPosition})`,
      `rotate(${y} 0 8)`,
      `scale(${o.scale} ${o.scale})`,
      `scale(${_} 1)`,
      "scale(.1 -.1) translate(-500 -500)"
    ],
    animationName: p,
    characterData: o,
    facing: _,
    hands: lA((O = n.hands) == null ? void 0 : O[p], g, a, _, y),
    invulnerable: a.hurtboxCollisionState !== 0
  };
}
function lA(a, r, n, o, c) {
  if (!a)
    return null;
  const u = Math.sin(c * Math.PI / 180), h = Math.cos(c * Math.PI / 180);
  return a.map((p) => {
    if (!p)
      return null;
    let w = 0;
    for (; w + 3 < p.length && p[w + 3] <= r; )
      w += 3;
    const g = w + 3 < p.length ? Math.max(0, r - p[w]) / (p[w + 3] - p[w]) : 0, [A, L] = [1, 2].map((y) => (p[w + y] + (g ? (p[w + 3 + y] - p[w + y]) * g : 0)) / 10);
    return { x: n.xPosition + o * A * h - (L - 8) * u, y: n.yPosition + 8 + o * A * u + (L - 8) * h };
  });
}
const cA = (a, r = "") => a.actionStateId <= 10 || ["YoshiEgg", "KirbyYoshiEgg", "CaptureWaitKirby", "ThrownKirby", "ThrownKirbyStar", "ThrownCopyStar"].includes(r) || a.internalCharacterId === us && [356, 359].includes(a.actionStateId) || a.internalCharacterId === cs && [350, 353].includes(a.actionStateId) || Dr[a.internalCharacterId] === "Yoshi" && [341, 342, 344, 357, 358, 361, 362].includes(a.actionStateId), ml = "DamageFlyHi", uA = 15, fA = { "Captain Falcon": "Captain", Fox: "Fox", Falco: "Falco", Sheik: "Seak", Marth: "Mars", Peach: "Peach" };
function hA(a, r, n) {
  return [
    a != null && a.startsWith("Thrown") && n !== void 0 ? `T${fA[Dr[n]]}${a.replace("Thrown", "Throw")}` : "",
    a === "CaptureCaptain" ? "TCaptainSpecialHi" : "",
    a === "DamageBind" ? "FuraFura" : "",
    a === "DownReflect" ? "DownBoundU" : "",
    a === "FlyReflectCeil" ? "WallDamage" : ""
  ].find((c) => r[c]) ?? (a && /^(Thrown|Capture|Shouldered|DamageIce|Bury|DownReflect|FlyReflect)/.test(a) ? ml : "Fall");
}
function sA(a, { actionStateId: r }) {
  var n;
  return r != null && r >= 239 && r <= 242 ? ((n = gl(a).find((o) => o.post.actionStateId === r - 20)) == null ? void 0 : n.post.internalCharacterId) ?? void 0 : void 0;
}
function pA(a, r, n = "#18181b", o, c) {
  var p, w, g, A;
  const u = a.owner == null ? null : (w = (p = r.players) == null ? void 0 : p[a.owner]) == null ? void 0 : w.post;
  if (!u)
    return null;
  const h = (A = (g = r.followers) == null ? void 0 : g[a.owner]) == null ? void 0 : A.post;
  return { x: u.positionX ?? 0, y: u.positionY ?? 0, facing: ((o == null ? void 0 : o.facing) ?? u.facingDirection ?? 1) < 0 ? -1 : 1, hands: (o == null ? void 0 : o.hands) ?? null, color: n, action: u.actionStateId ?? 0, counter: Math.max(0, u.actionStateCounter ?? 0), partner: h ? { x: h.positionX ?? 0, y: h.positionY ?? 0 } : null, needles: c };
}
const SA = ["GuardOn", "Guard", "GuardReflect", "GuardDamage"];
function wA(a, r, n, o, c) {
  if (!SA.includes(o))
    return null;
  const u = o === "GuardDamage" ? r.trigger ?? a.trigger ?? 0 : a.trigger ?? 0, p = 1 - 0.5 * ((u === 0 ? 1 : u) - 0.3) / 0.7, w = a.shieldSize * p / 60 * 0.85 + 0.15;
  return {
    cx: a.xPosition + n.shieldOffset[0] * a.facingDirection,
    cy: a.yPosition + n.shieldOffset[1],
    r: n.shieldSize * w,
    color: c
  };
}
function dA(a, r) {
  if ((a == null ? void 0 : a.state.frameNumber) === r.frameNumber)
    return a;
  if (!a || r.frameNumber < a.start.frameNumber)
    return { state: r, start: r };
  const n = r.frameNumber < a.state.frameNumber, o = a.state.actionStateId === r.actionStateId && (n || a.state.actionStateFrameCounter <= r.actionStateFrameCounter), c = [a.state, a.previous].find((u) => u && u.frameNumber < r.frameNumber);
  return { state: r, previous: c, ...o ? { start: a.start, before: a.before } : { start: r, before: a.state.actionStateId } };
}
function gA(a, { internalCharacterId: r, actionStateId: n, actionStateFrameCounter: o, frameNumber: c }) {
  var g, A;
  if (a && a.frame >= c && a.frame - c < 15)
    return a;
  const u = ((A = /^(?:Sk)?Special(?:Air)?N(Start|Loop|Can|End)/.exec(((g = ts[r]) == null ? void 0 : g.specialsMap.get(n)) ?? "")) == null ? void 0 : A[1]) ?? "", h = a && a.frame < c ? a : { count: 0, part: "", counter: 0 }, w = n <= 10 || !u && h.part !== "" && h.part !== "Can" ? 0 : u === "Start" || u === "Loop" ? Math.max(1, h.count) + (u === h.part && u === "Loop" && o < h.counter ? 1 : 0) : h.count;
  return { count: Math.min(6, w), frame: c, part: u, counter: o };
}
function AA(a, r) {
  if (!r.getStateOnFrame)
    return;
  let n = a;
  for (; ; ) {
    const o = r.getStateOnFrame(a.playerIndex, n.frameNumber - 1);
    if (!o || o.actionStateId !== n.actionStateId || o.actionStateFrameCounter > n.actionStateFrameCounter)
      return n;
    n = o;
  }
}
function mA(a, r) {
  if (!r)
    return 0;
  const n = a.xPosition - r.xPosition, o = a.yPosition - r.yPosition;
  return Math.atan2(o, n) * 180 / Math.PI - 90;
}
const LA = (a) => ["Fox", "Falco"].includes(Dr[a.internalCharacterId]);
function jf(a) {
  return LA(a) && [355, 356].includes(a.actionStateId);
}
function TA(a) {
  const r = a.joystickX ?? 0, n = a.joystickY ?? 0;
  return (r === 0 && n === 0 ? Math.PI / 2 : Math.atan2(n, r)) * 180 / Math.PI - (a.facingDirection === -1 ? 180 : 0);
}
function yA(a) {
  return a.includes("Jump") || ["SpecialHi", "SpecialAirHi"].includes(a);
}
function fs(a, r) {
  var o;
  return r.isTeams && r.teamId !== void 0 ? ((o = [
    ["#991b1b", "#dc2626"],
    // red 800 / 600
    ["#1e40af", "#2563eb"],
    // blue 800 / 600
    ["#166534", "#16a34a"]
    // green 800 / 600
  ][r.teamId]) == null ? void 0 : o[r.teamShade ?? 0]) ?? "#000000" : ["#b91c1c", "#1d4ed8", "#eab308", "#15803d"][a] ?? "#000000";
}
const DA = (a, r) => {
  var n, o;
  return a == null || a < 0 ? $g : fs(a, { isTeams: (r == null ? void 0 : r.isTeams) ?? !1, teamId: ((o = (n = r == null ? void 0 : r.players) == null ? void 0 : n.find((c) => (c == null ? void 0 : c.playerIndex) === a)) == null ? void 0 : o.teamId) ?? void 0 });
}, yn = (a) => a == null || a < 0 ? null : a <= 3 ? "blast" : a <= 5 ? "star" : null, Mi = 131, eh = 0.6, kA = 0.1, _A = 1080;
function th(a, r, n, o = 1) {
  const c = Math.min(1, Math.max(0, n / Mi)), u = 1 - (1 - c) * (1 - c);
  return {
    x: a.x + (r.x - a.x) * u,
    y: a.y + (r.y - a.y) * u,
    scale: eh + (kA - eh) * u,
    // The spin keeps one speed (only the fall slows down).
    angle: _A * c * (o < 0 ? -1 : 1)
  };
}
const FA = 30, CA = 0.85;
function vA(a, r) {
  const n = (r.xMin + r.xMax) / 2, o = (r.yMin + r.yMax) / 2, c = o + (r.yMax - o) * CA, h = Math.max(0, a.y - c) * Math.tan(FA * Math.PI / 180), p = a.x > n ? Math.max(n, a.x - h) : Math.min(n, a.x + h);
  return { x: Math.min(r.xMax, Math.max(r.xMin, p)), y: c };
}
function BA(a, r) {
  const n = [];
  for (const o of r) {
    const c = yn(o.actionStateId), u = a[o.playerIndex];
    c && u !== void 0 && !yn(u) && n.push({ ...o, kind: c });
  }
  return n;
}
const Bi = (a, r, n) => Math.min(n, Math.max(r, a));
function bA(a, r, n, o = 0.06) {
  const c = (r.xMax - r.xMin) * o, u = (r.yMax - r.yMin) * o, h = { xMin: r.xMin + c, xMax: r.xMax - c, yMin: r.yMin + u, yMax: r.yMax - u };
  if (a.kind === "star")
    return { x: Bi(a.x, h.xMin, h.xMax), y: Bi(a.y, h.yMin, h.yMax), angle: 0 };
  const p = n ?? r;
  return { ...{ x: Bi(a.x, p.xMin, p.xMax), y: Bi(a.y, p.yMin, p.yMax) }, angle: a.actionStateId === 0 ? 90 : a.actionStateId === 1 ? 0 : a.actionStateId === 3 ? -90 : 180 };
}
const ah = { blast: 1100, star: 700 };
function WA(a) {
  Ll(a, "svelte-n5jict", ".ko-beam.svelte-n5jict{transform-box:fill-box;transform-origin:left center;animation:svelte-n5jict-ko-beam 1.1s cubic-bezier(0.2, 0.9, 0.3, 1) forwards}@keyframes svelte-n5jict-ko-beam{0%{transform:scale(0.05, 0.5);opacity:1}14%{transform:scale(1, 1.1);opacity:1}55%{transform:scale(1.05, 0.8);opacity:0.95}100%{transform:scale(1.1, 0.05);opacity:0}}.ko-flash.svelte-n5jict{transform-box:fill-box;transform-origin:center;animation:svelte-n5jict-ko-flash 0.55s ease-out forwards}@keyframes svelte-n5jict-ko-flash{0%{transform:scale(0.3);opacity:1}100%{transform:scale(1.8);opacity:0}}.ko-spark.svelte-n5jict{transform-box:fill-box;transform-origin:center;opacity:0;animation:svelte-n5jict-ko-spark 0.6s ease-out forwards}@keyframes svelte-n5jict-ko-spark{0%{transform:scale(0) rotate(0deg);opacity:0}30%{transform:scale(1.3) rotate(30deg);opacity:1}100%{transform:scale(0) rotate(90deg);opacity:0}}.ko-star.svelte-n5jict{transform-box:fill-box;transform-origin:center;animation:svelte-n5jict-ko-star 0.7s ease-in-out forwards}@keyframes svelte-n5jict-ko-star{0%{transform:scale(0) rotate(0deg);opacity:0}35%{transform:scale(1.6) rotate(25deg);opacity:1}100%{transform:scale(0) rotate(60deg);opacity:0}}.char-invuln.svelte-n5jict{animation:svelte-n5jict-invuln-blink 0.5s ease-in-out infinite}@keyframes svelte-n5jict-invuln-blink{0%,100%{opacity:1}50%{opacity:0.45}}.star-spin.svelte-n5jict{transform-box:fill-box;transform-origin:center}.viewer-stage.svelte-n5jict polyline{fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 1.5);opacity:var(--stage-solid, 0.55)}.edge.svelte-n5jict polyline{stroke:#2a0714;stroke-width:calc(var(--stage-width, 1.5) + 0.8)}.viewer-stage.svelte-n5jict rect{fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 0.5);opacity:var(--stage-solid, 0.2)}.viewer-stage.svelte-n5jict rect:last-child{opacity:calc(var(--stage-solid, 0.4) / 2)}");
}
function rh(a, r, n) {
  const o = a.slice();
  return o[59] = r[n], o;
}
function nh(a, r, n) {
  const o = a.slice();
  return o[62] = r[n], o;
}
function ih(a, r, n) {
  const o = a.slice();
  return o[65] = r[n][0], o[66] = r[n][1], o[67] = r[n][2], o[68] = r[n][3], o;
}
function oh(a, r, n) {
  const o = a.slice();
  return o[71] = r[n][0], o[72] = r[n][1], o[73] = r[n][2], o;
}
function lh(a, r, n) {
  const o = a.slice();
  return o[76] = r[n].art, o[77] = r[n].color, o[79] = n, o;
}
function ch(a, r, n) {
  const o = a.slice();
  return o[80] = r[n], o;
}
function uh(a) {
  let r, n, o, c, u = [], h = /* @__PURE__ */ new Map(), p, w = [], g = /* @__PURE__ */ new Map(), A, L = [], y = /* @__PURE__ */ new Map(), _, v = [], C = /* @__PURE__ */ new Map(), E, I = (
    /*showStage*/
    a[1] && fh(a)
  ), Q = (
    /*renderDatas*/
    a[5]
  );
  const X = (H) => (
    /*rd*/
    H[80].key
  );
  for (let H = 0; H < Q.length; H += 1) {
    let K = ch(a, Q, H), q = X(K);
    h.set(q, u[H] = dh(q, K));
  }
  let Te = (
    /*items*/
    a[10]
  );
  const O = (H) => (
    /*i*/
    H[79]
  );
  for (let H = 0; H < Te.length; H += 1) {
    let K = lh(a, Te, H), q = O(K);
    g.set(q, w[H] = gh(q, K));
  }
  let ue = (
    /*effects*/
    a[4]
  );
  const j = (H) => (
    /*e*/
    H[62].id
  );
  for (let H = 0; H < ue.length; H += 1) {
    let K = nh(a, ue, H), q = j(K);
    y.set(q, L[H] = Lh(q, K));
  }
  let ie = (
    /*magnifiers*/
    a[9]
  );
  const ge = (H) => (
    /*g*/
    H[59].key
  );
  for (let H = 0; H < ie.length; H += 1) {
    let K = rh(a, ie, H), q = ge(K);
    C.set(q, v[H] = Th(q, K));
  }
  return {
    c() {
      r = le("svg"), n = le("g"), o = le("g"), I && I.c(), c = rt();
      for (let H = 0; H < u.length; H += 1)
        u[H].c();
      p = rt();
      for (let H = 0; H < w.length; H += 1)
        w[H].c();
      A = rt();
      for (let H = 0; H < L.length; H += 1)
        L[H].c();
      _ = rt();
      for (let H = 0; H < v.length; H += 1)
        v[H].c();
      m(
        o,
        "transform",
        /*cameraTransform*/
        a[11]
      ), m(n, "class", "-scale-y-100"), m(r, "class", "w-full h-full"), m(
        r,
        "viewBox",
        /*viewBox*/
        a[7]
      ), m(
        r,
        "preserveAspectRatio",
        /*aspect*/
        a[12]
      ), m(r, "stroke", "none"), m(r, "stroke-width", "1");
    },
    m(H, K) {
      re(H, r, K), J(r, n), J(n, o), I && I.m(o, null), J(o, c);
      for (let q = 0; q < u.length; q += 1)
        u[q] && u[q].m(o, null);
      J(o, p);
      for (let q = 0; q < w.length; q += 1)
        w[q] && w[q].m(o, null);
      J(o, A);
      for (let q = 0; q < L.length; q += 1)
        L[q] && L[q].m(o, null);
      J(o, _);
      for (let q = 0; q < v.length; q += 1)
        v[q] && v[q].m(o, null);
      a[45](r), E = !0;
    },
    p(H, K) {
      /*showStage*/
      H[1] ? I ? (I.p(H, K), K[0] & /*showStage*/
      2 && Ce(I, 1)) : (I = fh(H), I.c(), Ce(I, 1), I.m(o, c)) : I && (Ka(), Ge(I, 1, 1, () => {
        I = null;
      }), Na()), K[0] & /*renderDatas, ownColors*/
      36 && (Q = /*renderDatas*/
      H[5], Ka(), u = mn(u, K, X, 1, H, Q, h, o, rf, dh, p, ch), Na()), K[0] & /*items*/
      1024 && (Te = /*items*/
      H[10], Ka(), w = mn(w, K, O, 1, H, Te, g, o, rf, gh, A, lh), Na()), K[0] & /*effects, SPARKS, BEAMS*/
      49168 && (ue = /*effects*/
      H[4], L = mn(L, K, j, 1, H, ue, y, o, hl, Lh, _, nh)), K[0] & /*magnifiers, uid*/
      8704 && (ie = /*magnifiers*/
      H[9], v = mn(v, K, ge, 1, H, ie, C, o, hl, Th, null, rh)), (!E || K[0] & /*cameraTransform*/
      2048) && m(
        o,
        "transform",
        /*cameraTransform*/
        H[11]
      ), (!E || K[0] & /*viewBox*/
      128) && m(
        r,
        "viewBox",
        /*viewBox*/
        H[7]
      ), (!E || K[0] & /*aspect*/
      4096) && m(
        r,
        "preserveAspectRatio",
        /*aspect*/
        H[12]
      );
    },
    i(H) {
      if (!E) {
        Ce(I);
        for (let K = 0; K < Q.length; K += 1)
          Ce(u[K]);
        for (let K = 0; K < Te.length; K += 1)
          Ce(w[K]);
        E = !0;
      }
    },
    o(H) {
      Ge(I);
      for (let K = 0; K < u.length; K += 1)
        Ge(u[K]);
      for (let K = 0; K < w.length; K += 1)
        Ge(w[K]);
      E = !1;
    },
    d(H) {
      H && V(r), I && I.d();
      for (let K = 0; K < u.length; K += 1)
        u[K].d();
      for (let K = 0; K < w.length; K += 1)
        w[K].d();
      for (let K = 0; K < L.length; K += 1)
        L[K].d();
      for (let K = 0; K < v.length; K += 1)
        v[K].d();
      a[45](null);
    }
  };
}
function fh(a) {
  let r, n, o, c = (
    /*stageEdge*/
    a[3] && hh(a)
  );
  return n = new Gh({
    props: {
      stageId: (
        /*stageId*/
        a[6]
      ),
      frame: (
        /*frame*/
        a[0]
      )
    }
  }), {
    c() {
      c && c.c(), r = le("g"), yr(n.$$.fragment), m(r, "class", "viewer-stage svelte-n5jict");
    },
    m(u, h) {
      c && c.m(u, h), re(u, r, h), ar(n, r, null), o = !0;
    },
    p(u, h) {
      /*stageEdge*/
      u[3] ? c ? (c.p(u, h), h[0] & /*stageEdge*/
      8 && Ce(c, 1)) : (c = hh(u), c.c(), Ce(c, 1), c.m(r.parentNode, r)) : c && (Ka(), Ge(c, 1, 1, () => {
        c = null;
      }), Na());
      const p = {};
      h[0] & /*stageId*/
      64 && (p.stageId = /*stageId*/
      u[6]), h[0] & /*frame*/
      1 && (p.frame = /*frame*/
      u[0]), n.$set(p);
    },
    i(u) {
      o || (Ce(c), Ce(n.$$.fragment, u), o = !0);
    },
    o(u) {
      Ge(c), Ge(n.$$.fragment, u), o = !1;
    },
    d(u) {
      c && c.d(u), u && V(r), rr(n);
    }
  };
}
function hh(a) {
  let r, n, o;
  return n = new Gh({
    props: {
      stageId: (
        /*stageId*/
        a[6]
      ),
      frame: (
        /*frame*/
        a[0]
      ),
      showBounds: !1
    }
  }), {
    c() {
      r = le("g"), yr(n.$$.fragment), m(r, "class", "viewer-stage edge svelte-n5jict");
    },
    m(c, u) {
      re(c, r, u), ar(n, r, null), o = !0;
    },
    p(c, u) {
      const h = {};
      u[0] & /*stageId*/
      64 && (h.stageId = /*stageId*/
      c[6]), u[0] & /*frame*/
      1 && (h.frame = /*frame*/
      c[0]), n.$set(h);
    },
    i(c) {
      o || (Ce(n.$$.fragment, c), o = !0);
    },
    o(c) {
      Ge(n.$$.fragment, c), o = !1;
    },
    d(c) {
      c && V(r), rr(n);
    }
  };
}
function sh(a) {
  let r, n, o, c, u, h, p;
  return {
    c() {
      r = le("g"), n = le("ellipse"), c = le("rect"), u = le("rect"), m(n, "cx", "0"), m(n, "cy", "-1.5"), m(n, "rx", "13"), m(n, "ry", "3.2"), m(n, "fill", o = /*rd*/
      a[80].innerColor), m(n, "opacity", "0.35"), m(c, "x", "-11"), m(c, "y", "-2.6"), m(c, "width", "22"), m(c, "height", "2.6"), m(c, "rx", "1.3"), m(c, "fill", "#ffffff"), m(c, "opacity", "0.9"), m(u, "x", "-11"), m(u, "y", "-2.6"), m(u, "width", "22"), m(u, "height", "1"), m(u, "rx", "0.5"), m(u, "fill", h = /*rd*/
      a[80].innerColor), m(u, "opacity", "0.8"), m(r, "transform", p = `translate(${/*rd*/
      a[80].playerState.xPosition} ${/*rd*/
      a[80].playerState.yPosition})`);
    },
    m(w, g) {
      re(w, r, g), J(r, n), J(r, c), J(r, u);
    },
    p(w, g) {
      g[0] & /*renderDatas*/
      32 && o !== (o = /*rd*/
      w[80].innerColor) && m(n, "fill", o), g[0] & /*renderDatas*/
      32 && h !== (h = /*rd*/
      w[80].innerColor) && m(u, "fill", h), g[0] & /*renderDatas*/
      32 && p !== (p = `translate(${/*rd*/
      w[80].playerState.xPosition} ${/*rd*/
      w[80].playerState.yPosition})`) && m(r, "transform", p);
    },
    d(w) {
      w && V(r);
    }
  };
}
function ph(a) {
  let r, n;
  return r = new yl({
    props: {
      art: (
        /*rd*/
        a[80].effect
      ),
      color: (
        /*ownColors*/
        a[2] ? null : (
          /*rd*/
          a[80].innerColor
        )
      )
    }
  }), {
    c() {
      yr(r.$$.fragment);
    },
    m(o, c) {
      ar(r, o, c), n = !0;
    },
    p(o, c) {
      const u = {};
      c[0] & /*renderDatas*/
      32 && (u.art = /*rd*/
      o[80].effect), c[0] & /*ownColors, renderDatas*/
      36 && (u.color = /*ownColors*/
      o[2] ? null : (
        /*rd*/
        o[80].innerColor
      )), r.$set(u);
    },
    i(o) {
      n || (Ce(r.$$.fragment, o), n = !0);
    },
    o(o) {
      Ge(r.$$.fragment, o), n = !1;
    },
    d(o) {
      rr(r, o);
    }
  };
}
function HA(a) {
  let r, n, o, c, u, h;
  return {
    c() {
      r = le("path"), m(r, "opacity", n = /*rd*/
      a[80].key >= Vr ? 0.7 : 1), m(r, "transform", o = /*rd*/
      a[80].transforms.join(" ")), m(r, "d", c = /*rd*/
      a[80].path), m(r, "fill", u = /*rd*/
      a[80].innerColor), m(r, "stroke", h = /*rd*/
      a[80].outerColor), m(r, "stroke-width", "2"), m(r, "class", "svelte-n5jict"), jr(
        r,
        "char-invuln",
        /*rd*/
        a[80].invulnerable
      );
    },
    m(p, w) {
      re(p, r, w);
    },
    p(p, w) {
      w[0] & /*renderDatas*/
      32 && n !== (n = /*rd*/
      p[80].key >= Vr ? 0.7 : 1) && m(r, "opacity", n), w[0] & /*renderDatas*/
      32 && o !== (o = /*rd*/
      p[80].transforms.join(" ")) && m(r, "transform", o), w[0] & /*renderDatas*/
      32 && c !== (c = /*rd*/
      p[80].path) && m(r, "d", c), w[0] & /*renderDatas*/
      32 && u !== (u = /*rd*/
      p[80].innerColor) && m(r, "fill", u), w[0] & /*renderDatas*/
      32 && h !== (h = /*rd*/
      p[80].outerColor) && m(r, "stroke", h), w[0] & /*renderDatas*/
      32 && jr(
        r,
        "char-invuln",
        /*rd*/
        p[80].invulnerable
      );
    },
    d(p) {
      p && V(r);
    }
  };
}
function MA(a) {
  let r, n, o, c, u, h, p, w, g;
  return {
    c() {
      r = le("g"), n = le("g"), o = le("path"), m(o, "transform", c = /*rd*/
      a[80].transforms.join(" ")), m(o, "d", u = /*rd*/
      a[80].path), m(o, "fill", h = /*rd*/
      a[80].innerColor), m(o, "stroke", p = /*rd*/
      a[80].outerColor), m(o, "stroke-width", "2"), m(n, "class", "star-spin svelte-n5jict"), m(n, "style", w = `transform: rotate(${/*rd*/
      a[80].starSpin ?? 0}deg)`), m(r, "transform", g = /*rd*/
      a[80].starPlace);
    },
    m(A, L) {
      re(A, r, L), J(r, n), J(n, o);
    },
    p(A, L) {
      L[0] & /*renderDatas*/
      32 && c !== (c = /*rd*/
      A[80].transforms.join(" ")) && m(o, "transform", c), L[0] & /*renderDatas*/
      32 && u !== (u = /*rd*/
      A[80].path) && m(o, "d", u), L[0] & /*renderDatas*/
      32 && h !== (h = /*rd*/
      A[80].innerColor) && m(o, "fill", h), L[0] & /*renderDatas*/
      32 && p !== (p = /*rd*/
      A[80].outerColor) && m(o, "stroke", p), L[0] & /*renderDatas*/
      32 && w !== (w = `transform: rotate(${/*rd*/
      A[80].starSpin ?? 0}deg)`) && m(n, "style", w), L[0] & /*renderDatas*/
      32 && g !== (g = /*rd*/
      A[80].starPlace) && m(r, "transform", g);
    },
    d(A) {
      A && V(r);
    }
  };
}
function Sh(a) {
  let r, n, o, c, u;
  return {
    c() {
      r = le("circle"), m(r, "cx", n = /*rd*/
      a[80].shield.cx), m(r, "cy", o = /*rd*/
      a[80].shield.cy), m(r, "r", c = /*rd*/
      a[80].shield.r), m(r, "fill", u = /*rd*/
      a[80].shield.color), m(r, "opacity", "0.6");
    },
    m(h, p) {
      re(h, r, p);
    },
    p(h, p) {
      p[0] & /*renderDatas*/
      32 && n !== (n = /*rd*/
      h[80].shield.cx) && m(r, "cx", n), p[0] & /*renderDatas*/
      32 && o !== (o = /*rd*/
      h[80].shield.cy) && m(r, "cy", o), p[0] & /*renderDatas*/
      32 && c !== (c = /*rd*/
      h[80].shield.r) && m(r, "r", c), p[0] & /*renderDatas*/
      32 && u !== (u = /*rd*/
      h[80].shield.color) && m(r, "fill", u);
    },
    d(h) {
      h && V(r);
    }
  };
}
function wh(a) {
  let r, n;
  return r = new yl({
    props: {
      art: (
        /*rd*/
        a[80].effect
      ),
      color: (
        /*ownColors*/
        a[2] ? null : (
          /*rd*/
          a[80].innerColor
        )
      )
    }
  }), {
    c() {
      yr(r.$$.fragment);
    },
    m(o, c) {
      ar(r, o, c), n = !0;
    },
    p(o, c) {
      const u = {};
      c[0] & /*renderDatas*/
      32 && (u.art = /*rd*/
      o[80].effect), c[0] & /*ownColors, renderDatas*/
      36 && (u.color = /*ownColors*/
      o[2] ? null : (
        /*rd*/
        o[80].innerColor
      )), r.$set(u);
    },
    i(o) {
      n || (Ce(r.$$.fragment, o), n = !0);
    },
    o(o) {
      Ge(r.$$.fragment, o), n = !1;
    },
    d(o) {
      rr(r, o);
    }
  };
}
function dh(a, r) {
  var E;
  let n, o, c, u, h, p, w, g = (
    /*rd*/
    (r[80].playerState.actionStateId === 12 || /*rd*/
    r[80].playerState.actionStateId === 13) && sh(r)
  ), A = (
    /*rd*/
    ((E = r[80].effect) == null ? void 0 : E.behind) && ph(r)
  );
  function L(I, Q) {
    if (
      /*rd*/
      I[80].path && /*rd*/
      I[80].starPlace
    )
      return MA;
    if (
      /*rd*/
      I[80].path
    )
      return HA;
  }
  let y = L(r), _ = y && y(r), v = (
    /*rd*/
    r[80].shield && Sh(r)
  ), C = (
    /*rd*/
    r[80].effect && !/*rd*/
    r[80].effect.behind && wh(r)
  );
  return {
    key: a,
    first: null,
    c() {
      n = rt(), g && g.c(), o = rt(), A && A.c(), c = rt(), _ && _.c(), u = rt(), v && v.c(), h = rt(), C && C.c(), p = rt(), this.first = n;
    },
    m(I, Q) {
      re(I, n, Q), g && g.m(I, Q), re(I, o, Q), A && A.m(I, Q), re(I, c, Q), _ && _.m(I, Q), re(I, u, Q), v && v.m(I, Q), re(I, h, Q), C && C.m(I, Q), re(I, p, Q), w = !0;
    },
    p(I, Q) {
      var X;
      r = I, /*rd*/
      r[80].playerState.actionStateId === 12 || /*rd*/
      r[80].playerState.actionStateId === 13 ? g ? g.p(r, Q) : (g = sh(r), g.c(), g.m(o.parentNode, o)) : g && (g.d(1), g = null), /*rd*/
      (X = r[80].effect) != null && X.behind ? A ? (A.p(r, Q), Q[0] & /*renderDatas*/
      32 && Ce(A, 1)) : (A = ph(r), A.c(), Ce(A, 1), A.m(c.parentNode, c)) : A && (Ka(), Ge(A, 1, 1, () => {
        A = null;
      }), Na()), y === (y = L(r)) && _ ? _.p(r, Q) : (_ && _.d(1), _ = y && y(r), _ && (_.c(), _.m(u.parentNode, u))), /*rd*/
      r[80].shield ? v ? v.p(r, Q) : (v = Sh(r), v.c(), v.m(h.parentNode, h)) : v && (v.d(1), v = null), /*rd*/
      r[80].effect && !/*rd*/
      r[80].effect.behind ? C ? (C.p(r, Q), Q[0] & /*renderDatas*/
      32 && Ce(C, 1)) : (C = wh(r), C.c(), Ce(C, 1), C.m(p.parentNode, p)) : C && (Ka(), Ge(C, 1, 1, () => {
        C = null;
      }), Na());
    },
    i(I) {
      w || (Ce(A), Ce(C), w = !0);
    },
    o(I) {
      Ge(A), Ge(C), w = !1;
    },
    d(I) {
      I && V(n), g && g.d(I), I && V(o), A && A.d(I), I && V(c), _ && _.d(I), I && V(u), v && v.d(I), I && V(h), C && C.d(I), I && V(p);
    }
  };
}
function gh(a, r) {
  let n, o, c;
  return o = new yl({
    props: {
      art: (
        /*art*/
        r[76]
      ),
      color: (
        /*color*/
        r[77]
      )
    }
  }), {
    key: a,
    first: null,
    c() {
      n = rt(), yr(o.$$.fragment), this.first = n;
    },
    m(u, h) {
      re(u, n, h), ar(o, u, h), c = !0;
    },
    p(u, h) {
      r = u;
      const p = {};
      h[0] & /*items*/
      1024 && (p.art = /*art*/
      r[76]), h[0] & /*items*/
      1024 && (p.color = /*color*/
      r[77]), o.$set(p);
    },
    i(u) {
      c || (Ce(o.$$.fragment, u), c = !0);
    },
    o(u) {
      Ge(o.$$.fragment, u), c = !1;
    },
    d(u) {
      u && V(n), rr(o, u);
    }
  };
}
function EA(a) {
  let r, n, o, c, u, h;
  return {
    c() {
      r = le("g"), n = le("circle"), c = le("path"), u = le("circle"), m(n, "r", "22"), m(n, "fill", o = /*e*/
      a[62].color), m(n, "opacity", "0.5"), m(c, "d", "M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z"), m(c, "fill", "#ffffff"), m(u, "r", "4"), m(u, "fill", h = /*e*/
      a[62].color), m(r, "class", "ko-star svelte-n5jict");
    },
    m(p, w) {
      re(p, r, w), J(r, n), J(r, c), J(r, u);
    },
    p(p, w) {
      w[0] & /*effects*/
      16 && o !== (o = /*e*/
      p[62].color) && m(n, "fill", o), w[0] & /*effects*/
      16 && h !== (h = /*e*/
      p[62].color) && m(u, "fill", h);
    },
    d(p) {
      p && V(r);
    }
  };
}
function IA(a) {
  let r, n, o, c, u, h = (
    /*BEAMS*/
    a[14]
  ), p = [];
  for (let A = 0; A < h.length; A += 1)
    p[A] = Ah(oh(a, h, A));
  let w = (
    /*SPARKS*/
    a[15]
  ), g = [];
  for (let A = 0; A < w.length; A += 1)
    g[A] = mh(ih(a, w, A));
  return {
    c() {
      for (let A = 0; A < p.length; A += 1)
        p[A].c();
      r = le("g"), n = le("circle"), c = le("circle");
      for (let A = 0; A < g.length; A += 1)
        g[A].c();
      u = rt(), m(n, "r", "46"), m(n, "fill", o = /*e*/
      a[62].color), m(n, "opacity", "0.6"), m(c, "r", "26"), m(c, "fill", "#ffffff"), m(r, "class", "ko-flash svelte-n5jict");
    },
    m(A, L) {
      for (let y = 0; y < p.length; y += 1)
        p[y] && p[y].m(A, L);
      re(A, r, L), J(r, n), J(r, c);
      for (let y = 0; y < g.length; y += 1)
        g[y] && g[y].m(A, L);
      re(A, u, L);
    },
    p(A, L) {
      if (L[0] & /*BEAMS, effects*/
      16400) {
        h = /*BEAMS*/
        A[14];
        let y;
        for (y = 0; y < h.length; y += 1) {
          const _ = oh(A, h, y);
          p[y] ? p[y].p(_, L) : (p[y] = Ah(_), p[y].c(), p[y].m(r.parentNode, r));
        }
        for (; y < p.length; y += 1)
          p[y].d(1);
        p.length = h.length;
      }
      if (L[0] & /*effects*/
      16 && o !== (o = /*e*/
      A[62].color) && m(n, "fill", o), L[0] & /*SPARKS*/
      32768) {
        w = /*SPARKS*/
        A[15];
        let y;
        for (y = 0; y < w.length; y += 1) {
          const _ = ih(A, w, y);
          g[y] ? g[y].p(_, L) : (g[y] = mh(_), g[y].c(), g[y].m(u.parentNode, u));
        }
        for (; y < g.length; y += 1)
          g[y].d(1);
        g.length = w.length;
      }
    },
    d(A) {
      Dn(p, A), A && V(r), Dn(g, A), A && V(u);
    }
  };
}
function Ah(a) {
  let r, n, o, c, u, h, p;
  return {
    c() {
      r = le("g"), n = le("g"), o = le("path"), u = le("path"), p = le("path"), m(o, "d", "M0 -74 Q-26 0 0 74 Q60 64 340 3 L340 -3 Q60 -64 0 -74 Z"), m(o, "fill", c = /*e*/
      a[62].color), m(o, "opacity", "0.55"), m(u, "d", "M0 -46 Q-16 0 0 46 Q50 38 310 2 L310 -2 Q50 -38 0 -46 Z"), m(u, "fill", h = /*e*/
      a[62].color), m(p, "d", "M0 -18 Q-7 0 0 18 Q40 14 270 1 L270 -1 Q40 -14 0 -18 Z"), m(p, "fill", "#ffffff"), m(p, "opacity", "0.95"), m(n, "class", "ko-beam svelte-n5jict"), m(r, "transform", `rotate(${/*tilt*/
      a[71]}) scale(${/*scale*/
      a[72]})`), m(
        r,
        "opacity",
        /*opacity*/
        a[73]
      );
    },
    m(w, g) {
      re(w, r, g), J(r, n), J(n, o), J(n, u), J(n, p);
    },
    p(w, g) {
      g[0] & /*effects*/
      16 && c !== (c = /*e*/
      w[62].color) && m(o, "fill", c), g[0] & /*effects*/
      16 && h !== (h = /*e*/
      w[62].color) && m(u, "fill", h);
    },
    d(w) {
      w && V(r);
    }
  };
}
function mh(a) {
  let r, n;
  return {
    c() {
      r = le("g"), n = le("path"), m(n, "class", "ko-spark svelte-n5jict"), m(n, "style", `animation-delay: ${/*delay*/
      a[67]}ms`), m(n, "d", `M0 ${-/*r*/
      a[68] * 2} L${/*r*/
      a[68] * 0.5} ${-/*r*/
      a[68] * 0.5} L${/*r*/
      a[68] * 2} 0 L${/*r*/
      a[68] * 0.5} ${/*r*/
      a[68] * 0.5} L0 ${/*r*/
      a[68] * 2} L${-/*r*/
      a[68] * 0.5} ${/*r*/
      a[68] * 0.5} L${-/*r*/
      a[68] * 2} 0 L${-/*r*/
      a[68] * 0.5} ${-/*r*/
      a[68] * 0.5} Z`), m(n, "fill", "#ffffff"), m(r, "transform", `translate(${/*x*/
      a[65]} ${/*y*/
      a[66]})`);
    },
    m(o, c) {
      re(o, r, c), J(r, n);
    },
    p: ct,
    d(o) {
      o && V(r);
    }
  };
}
function Lh(a, r) {
  let n, o;
  function c(p, w) {
    return (
      /*e*/
      p[62].kind === "blast" ? IA : EA
    );
  }
  let u = c(r), h = u(r);
  return {
    key: a,
    first: null,
    c() {
      n = le("g"), h.c(), m(n, "transform", o = `translate(${/*e*/
      r[62].x} ${/*e*/
      r[62].y}) rotate(${/*e*/
      r[62].angle}) scale(${/*e*/
      r[62].size})`), this.first = n;
    },
    m(p, w) {
      re(p, n, w), h.m(n, null);
    },
    p(p, w) {
      r = p, u === (u = c(r)) && h ? h.p(r, w) : (h.d(1), h = u(r), h && (h.c(), h.m(n, null))), w[0] & /*effects*/
      16 && o !== (o = `translate(${/*e*/
      r[62].x} ${/*e*/
      r[62].y}) rotate(${/*e*/
      r[62].angle}) scale(${/*e*/
      r[62].size})`) && m(n, "transform", o);
    },
    d(p) {
      p && V(n), h.d();
    }
  };
}
function Th(a, r) {
  let n, o, c, u, h, p, w, g, A, L, y, _, v, C, E, I, Q, X, Te, O, ue, j, ie, ge, H, K, q, ut, Ee;
  return {
    key: a,
    first: null,
    c() {
      n = le("g"), o = le("clipPath"), c = le("circle"), g = le("circle"), _ = le("g"), v = le("g"), C = le("path"), ue = le("circle"), K = le("g"), q = le("path"), m(c, "cx", u = /*g*/
      r[59].bx), m(c, "cy", h = /*g*/
      r[59].by), m(c, "r", p = /*g*/
      r[59].r), m(o, "id", w = `mag-${/*uid*/
      r[13]}-${/*g*/
      r[59].key}`), m(g, "cx", A = /*g*/
      r[59].bx), m(g, "cy", L = /*g*/
      r[59].by), m(g, "r", y = /*g*/
      r[59].r), m(g, "fill", "#0b1220"), m(g, "opacity", "0.55"), m(C, "transform", E = /*g*/
      r[59].rd.transforms.join(" ")), m(C, "d", I = /*g*/
      r[59].rd.path), m(C, "fill", Q = /*g*/
      r[59].rd.innerColor), m(C, "stroke", X = /*g*/
      r[59].rd.outerColor), m(C, "stroke-width", "2"), m(v, "transform", Te = `translate(${/*g*/
      r[59].bx} ${/*g*/
      r[59].by}) scale(${/*g*/
      r[59].m}) translate(${-/*g*/
      r[59].cx} ${-/*g*/
      r[59].cy})`), m(_, "clip-path", O = `url(#mag-${/*uid*/
      r[13]}-${/*g*/
      r[59].key})`), m(ue, "cx", j = /*g*/
      r[59].bx), m(ue, "cy", ie = /*g*/
      r[59].by), m(ue, "r", ge = /*g*/
      r[59].r), m(ue, "fill", "none"), m(ue, "stroke", "#ffffff"), m(ue, "stroke-width", H = /*g*/
      r[59].r * 0.09), m(q, "d", ut = `M${/*g*/
      r[59].r * 0.96} ${-/*g*/
      r[59].r * 0.28} L${/*g*/
      r[59].r * 1.32} 0 L${/*g*/
      r[59].r * 0.96} ${/*g*/
      r[59].r * 0.28} Z`), m(q, "fill", "#ffffff"), m(K, "transform", Ee = `translate(${/*g*/
      r[59].bx} ${/*g*/
      r[59].by}) rotate(${/*g*/
      r[59].angle})`), m(n, "class", "magnifier"), this.first = n;
    },
    m(Ie, se) {
      re(Ie, n, se), J(n, o), J(o, c), J(n, g), J(n, _), J(_, v), J(v, C), J(n, ue), J(n, K), J(K, q);
    },
    p(Ie, se) {
      r = Ie, se[0] & /*magnifiers*/
      512 && u !== (u = /*g*/
      r[59].bx) && m(c, "cx", u), se[0] & /*magnifiers*/
      512 && h !== (h = /*g*/
      r[59].by) && m(c, "cy", h), se[0] & /*magnifiers*/
      512 && p !== (p = /*g*/
      r[59].r) && m(c, "r", p), se[0] & /*magnifiers*/
      512 && w !== (w = `mag-${/*uid*/
      r[13]}-${/*g*/
      r[59].key}`) && m(o, "id", w), se[0] & /*magnifiers*/
      512 && A !== (A = /*g*/
      r[59].bx) && m(g, "cx", A), se[0] & /*magnifiers*/
      512 && L !== (L = /*g*/
      r[59].by) && m(g, "cy", L), se[0] & /*magnifiers*/
      512 && y !== (y = /*g*/
      r[59].r) && m(g, "r", y), se[0] & /*magnifiers*/
      512 && E !== (E = /*g*/
      r[59].rd.transforms.join(" ")) && m(C, "transform", E), se[0] & /*magnifiers*/
      512 && I !== (I = /*g*/
      r[59].rd.path) && m(C, "d", I), se[0] & /*magnifiers*/
      512 && Q !== (Q = /*g*/
      r[59].rd.innerColor) && m(C, "fill", Q), se[0] & /*magnifiers*/
      512 && X !== (X = /*g*/
      r[59].rd.outerColor) && m(C, "stroke", X), se[0] & /*magnifiers*/
      512 && Te !== (Te = `translate(${/*g*/
      r[59].bx} ${/*g*/
      r[59].by}) scale(${/*g*/
      r[59].m}) translate(${-/*g*/
      r[59].cx} ${-/*g*/
      r[59].cy})`) && m(v, "transform", Te), se[0] & /*magnifiers*/
      512 && O !== (O = `url(#mag-${/*uid*/
      r[13]}-${/*g*/
      r[59].key})`) && m(_, "clip-path", O), se[0] & /*magnifiers*/
      512 && j !== (j = /*g*/
      r[59].bx) && m(ue, "cx", j), se[0] & /*magnifiers*/
      512 && ie !== (ie = /*g*/
      r[59].by) && m(ue, "cy", ie), se[0] & /*magnifiers*/
      512 && ge !== (ge = /*g*/
      r[59].r) && m(ue, "r", ge), se[0] & /*magnifiers*/
      512 && H !== (H = /*g*/
      r[59].r * 0.09) && m(ue, "stroke-width", H), se[0] & /*magnifiers*/
      512 && ut !== (ut = `M${/*g*/
      r[59].r * 0.96} ${-/*g*/
      r[59].r * 0.28} L${/*g*/
      r[59].r * 1.32} 0 L${/*g*/
      r[59].r * 0.96} ${/*g*/
      r[59].r * 0.28} Z`) && m(q, "d", ut), se[0] & /*magnifiers*/
      512 && Ee !== (Ee = `translate(${/*g*/
      r[59].bx} ${/*g*/
      r[59].by}) rotate(${/*g*/
      r[59].angle})`) && m(K, "transform", Ee);
    },
    d(Ie) {
      Ie && V(n);
    }
  };
}
function RA(a) {
  let r, n, o = (
    /*stageId*/
    a[6] != null && uh(a)
  );
  return {
    c() {
      o && o.c(), r = rt();
    },
    m(c, u) {
      o && o.m(c, u), re(c, r, u), n = !0;
    },
    p(c, u) {
      /*stageId*/
      c[6] != null ? o ? (o.p(c, u), u[0] & /*stageId*/
      64 && Ce(o, 1)) : (o = uh(c), o.c(), Ce(o, 1), o.m(r.parentNode, r)) : o && (Ka(), Ge(o, 1, 1, () => {
        o = null;
      }), Na());
    },
    i(c) {
      n || (Ce(o), n = !0);
    },
    o(c) {
      Ge(o), n = !1;
    },
    d(c) {
      o && o.d(c), c && V(r);
    }
  };
}
const yh = 0.025, Dh = 0.82, KA = 34;
function NA(a, r, n) {
  let o, c, u, h, p, w, g, A, L, y, _, v, { settings: C } = r, { frame: E } = r, { showStage: I = !0 } = r, { getStateOnFrame: Q = void 0 } = r, { camera: X = "static" } = r, { zoom: Te = 1 } = r, { fit: O = "contain" } = r, { ownColors: ue = !1 } = r, { stageEdge: j = !1 } = r, ie, ge = 0, H = 0;
  Nh(() => {
    const Z = new ResizeObserver(() => (n(24, ge = (ie == null ? void 0 : ie.clientWidth) ?? 0), n(25, H = (ie == null ? void 0 : ie.clientHeight) ?? 0))), x = () => (ie == null ? void 0 : ie.parentElement) && Z.observe(ie.parentElement);
    x();
    const ne = setInterval(() => ie && (x(), clearInterval(ne)), 200);
    return () => (Z.disconnect(), clearInterval(ne));
  });
  const K = (Z, x, ne) => Z + (x - Z) * ne, q = (Z) => Z != null && Z >= 0 && Z <= 10, ut = Math.ceil(ah.star / 1e3 * 60);
  let Ee = null, Ie = null, se = [0, 0], ft = null, pt = 0, St = {}, aa = {}, $e = {};
  function nr(Z) {
    const x = Dr[Z], ne = kl.indexOf(x);
    return ne >= 0 ? ne : 0;
  }
  function sa(Z, x, ne) {
    const Be = ne ?? nr(x), G = Al(x, Be);
    $e[Z] !== G && ($e = {
      ...$e,
      [Z]: G
    }, jh(G).then((oe) => {
      n(31, St = {
        ...St,
        [Z]: oe
      });
    }).catch(() => setTimeout(
      () => {
        $e[Z] === G && ($e = { ...$e, [Z]: -1 });
      },
      3e3
    )), y3(G).then((oe) => n(32, aa = { ...aa, [Z]: oe })));
  }
  function kr(Z) {
    var ne;
    const x = (ne = C == null ? void 0 : C.players) == null ? void 0 : ne.find((Be) => (Be == null ? void 0 : Be.playerIndex) === Z);
    return (x == null ? void 0 : x.characterId) ?? void 0;
  }
  const nt = {}, mt = {};
  let { koEffects: ka = !0 } = r, { lastFrame: Ht = null } = r, { twinkling: Yt = !1 } = r, pa = [], Sa = 0, ra = {};
  const wa = {};
  let Lt = {};
  const ir = (Z) => {
    const x = Lt[Z.playerIndex];
    return x != null && Z.stocks != null && Z.stocks < x;
  }, Pa = {}, Zt = (Z) => Pa[Z];
  let or = {};
  const tn = /* @__PURE__ */ new Set();
  Oh(() => tn.forEach(clearTimeout));
  const lr = ["#b91c1c", "#1d4ed8", "#eab308", "#15803d"], it = { halfWidth: 10, height: 22 }, cr = Math.random().toString(36).slice(2, 8), _r = [[-17, 0.6, 0.6], [17, 0.6, 0.6], [0, 1, 1]], Gi = [
    [50, -44, 60, 7],
    [100, 30, 120, 6],
    [150, -18, 180, 8],
    [200, 12, 240, 5],
    [250, -6, 300, 6],
    [80, -58, 90, 5]
  ];
  function ur(Z) {
    cl[Z ? "unshift" : "push"](() => {
      ie = Z, n(8, ie);
    });
  }
  return a.$$set = (Z) => {
    "settings" in Z && n(17, C = Z.settings), "frame" in Z && n(0, E = Z.frame), "showStage" in Z && n(1, I = Z.showStage), "getStateOnFrame" in Z && n(18, Q = Z.getStateOnFrame), "camera" in Z && n(19, X = Z.camera), "zoom" in Z && n(20, Te = Z.zoom), "fit" in Z && n(21, O = Z.fit), "ownColors" in Z && n(2, ue = Z.ownColors), "stageEdge" in Z && n(3, j = Z.stageEdge), "koEffects" in Z && n(22, ka = Z.koEffects), "lastFrame" in Z && n(23, Ht = Z.lastFrame), "twinkling" in Z && n(16, Yt = Z.twinkling);
  }, a.$$.update = () => {
    var Z;
    if (a.$$.dirty[0] & /*camera, fit*/
    2621440 && n(12, o = X === "live" || O === "contain" ? "xMidYMid meet" : "xMidYMid slice"), a.$$.dirty[0] & /*settings*/
    131072 && n(6, c = (C == null ? void 0 : C.stageId) ?? null), a.$$.dirty[0] & /*stageId*/
    64 && n(43, u = c != null ? Tl[c] : void 0), a.$$.dirty[0] & /*camera*/
    524288 | a.$$.dirty[1] & /*stageData*/
    4096 && n(7, h = X === "live" ? "-365 -300 730 600" : (u == null ? void 0 : u.viewbox) ?? "-365 -300 730 600"), a.$$.dirty[0] & /*camera, frame, camStageId, stageId, camFrame, zoom, camScale, camCenter, camVelocity*/
    2081947713 && X === "live" && E) {
      ft !== (c ?? null) && (n(29, ft = c ?? null), n(26, Ee = null), n(27, Ie = null), n(28, se = [0, 0]));
      const x = 0.04, ne = 25, Be = 100, G = [], oe = [];
      for (const [_e, be] of Object.entries(E.players ?? {})) {
        if (!(be != null && be.post))
          continue;
        const tt = be.post.actionStateId;
        let Ye = be.post.positionX ?? 0, Ke = be.post.positionY ?? 0;
        if (yn(tt) === "star") {
          const Ve = Zt(Number(_e)), wt = (E.frame ?? 0) - ((Ve == null ? void 0 : Ve.frame) ?? 0);
          if (!Ve || wt > Mi + ut)
            continue;
          const na = th(Ve, Ve.end, wt);
          Ye = na.x, Ke = na.y;
        } else if (q(tt))
          continue;
        G.push(Ye), oe.push(Ke);
      }
      if (G.length) {
        const _e = Math.min(...G) - ne, be = Math.max(...G) + ne, tt = Math.min(...oe) - ne, Ye = Math.max(...oe) + ne, Ke = (_e + be) / 2, Ve = (tt + Ye) / 2, wt = Math.max(be - _e, Be), na = Math.max(Ye - tt, Be), _a = Math.min(640 / wt, 480 / na), Tt = E.frame ?? 0, da = Math.min(4, Math.max(1, Tt - pt));
        n(30, pt = Tt);
        for (let Fr = 0; Fr < da; Fr++) {
          n(27, Ie = Te * K(Ie ?? 5, _a, x));
          let yt = null;
          const Wn = c != null ? sl(c) : void 0;
          if (Wn) {
            const [[Fa, Ca], [Ga, Hn]] = Wn;
            n(27, Ie = Math.max(Ie, 730 / (Ga - Fa), 600 / (Hn - Ca)));
            const br = 365 / Ie, Mn = 300 / Ie;
            yt = {
              x: [Fa + br, Ga - br],
              y: [Ca + Mn, Hn - Mn]
            };
          }
          const Cr = (Fa, [Ca, Ga]) => Math.min(Ga, Math.max(Ca, Fa)), vr = yt ? [Cr(Ke, yt.x), Cr(Ve, yt.y)] : [Ke, Ve], Br = Ee ?? vr;
          if (n(28, se = [
            se[0] * Dh + (vr[0] - Br[0]) * yh,
            se[1] * Dh + (vr[1] - Br[1]) * yh
          ]), n(26, Ee = [Br[0] + se[0], Br[1] + se[1]]), yt) {
            const [Fa, Ca] = Ee;
            n(26, Ee = [Cr(Fa, yt.x), Cr(Ca, yt.y)]), Ee[0] !== Fa && n(28, se[0] = 0, se), Ee[1] !== Ca && n(28, se[1] = 0, se);
          }
        }
      }
    }
    if (a.$$.dirty[0] & /*camera, camCenter, camScale*/
    201850880 && n(11, p = X === "live" && Ee && Ie != null ? `scale(${Ie}) translate(${-Ee[0]} ${-Ee[1]})` : ""), a.$$.dirty[0] & /*settings*/
    131072 && C != null && C.players && Vh(C.players.filter(Boolean).map((x) => Al(x.characterId ?? 0, x.characterId ?? 0))), a.$$.dirty[0] & /*frame*/
    1 && E)
      for (const [x, ne] of Object.entries(E.players ?? {}))
        ne != null && ne.post && sa(Number(x), ne.post.internalCharacterId ?? 0, kr(Number(x)));
    if (a.$$.dirty[0] & /*settings, getStateOnFrame*/
    393216 && n(44, w = {
      isTeams: (C == null ? void 0 : C.isTeams) ?? !1,
      getStateOnFrame: Q
    }), a.$$.dirty[0] & /*frame, settings, getStateOnFrame*/
    393217 | a.$$.dirty[1] & /*animationsByPlayer, needles, renderOptions, handsByPlayer, seen*/
    8207 && n(5, g = (() => {
      var ne, Be;
      if (!E)
        return [];
      const x = [];
      for (const G of gl(E)) {
        const { key: oe, playerIndex: _e } = G, be = St[_e];
        if (!be)
          continue;
        const tt = ((Be = (ne = C == null ? void 0 : C.players) == null ? void 0 : ne.find((da) => (da == null ? void 0 : da.playerIndex) === _e)) == null ? void 0 : Be.teamId) ?? void 0, Ye = yn(G.post.actionStateId) === "star", Ke = Zt(oe), Ve = (E.frame ?? 0) - ((Ke == null ? void 0 : Ke.frame) ?? 0);
        if (Ye && (!Ke || Ve >= Mi))
          continue;
        const wt = ls(G.post, G.pre, E.frame ?? 0);
        n(34, mt[oe] = gA(mt[oe], wt), mt);
        const na = Ye ? {
          ...wt,
          actionStateId: 88,
          actionStateFrameCounter: 0
        } : wt, _a = oA(na, be, {
          ...w,
          teamId: tt ?? void 0,
          thrownBy: sA(E, G.post),
          hands: aa[_e],
          ...(oe >= Vr || !Q) && {
            getStateOnFrame: void 0,
            since: n(33, nt[oe] = dA(nt[oe], wt), nt)
          }
        }), Tt = _a && { ..._a, key: oe };
        if (Tt && Ye && Ke) {
          const da = G.post.positionX ?? 0, Fr = G.post.positionY ?? 0, yt = th(Ke, Ke.end, Ve, wt.facingDirection);
          Tt.starPlace = `translate(${yt.x} ${yt.y}) scale(${yt.scale}) translate(${-da} ${-Fr})`, Tt.starSpin = yt.angle;
        }
        Tt && x.push(Tt);
      }
      return x;
    })()), a.$$.dirty[0] & /*frame, settings, renderDatas, ownColors*/
    131109 | a.$$.dirty[1] & /*needles*/
    8 && n(10, A = ((E == null ? void 0 : E.items) ?? []).flatMap((x) => {
      var G;
      const ne = DA(x.owner, C), Be = _4(x, {
        frame: (E == null ? void 0 : E.frame) ?? 0,
        owner: pA(x, E, ne, g.find((oe) => oe.key === x.owner), (G = mt[x.owner ?? -1]) == null ? void 0 : G.count)
      });
      return Be ? { art: Be, color: ue ? null : ne } : [];
    })), a.$$.dirty[0] & /*viewBox*/
    128 && n(42, y = h.split(" ").map(Number)), a.$$.dirty[0] & /*camera, camCenter, camScale, boxW, boxH*/
    252182528 | a.$$.dirty[1] & /*viewNumbers*/
    2048 && n(40, _ = (() => {
      if (X === "live" && Ee && Ie) {
        const oe = ge && H ? Math.min(ge / 730, H / 600) : 1, _e = (ge && H ? ge / oe / 2 : 365) / Ie, be = (ge && H ? H / oe / 2 : 300) / Ie;
        return {
          xMin: Ee[0] - _e,
          xMax: Ee[0] + _e,
          yMin: Ee[1] - be,
          yMax: Ee[1] + be
        };
      }
      const [x, ne, Be, G] = y;
      return {
        xMin: x,
        xMax: x + Be,
        yMin: -(ne + G),
        yMax: -ne
      };
    })()), a.$$.dirty[1] & /*stageData*/
    4096 && n(41, L = ((x) => x ? {
      xMin: x[0][0],
      yMin: x[0][1],
      xMax: x[1][0],
      yMax: x[1][1]
    } : null)(u == null ? void 0 : u.blastZones)), a.$$.dirty[0] & /*frame, koEffects, stageId, lastFrame, renderDatas, effects*/
    12583025 | a.$$.dirty[1] & /*prevActions, prevPositions, visible, starStarts, blastZone, lastColors, effectId*/
    2032 && E && ka) {
      const x = gl(E).map(({ key: G, post: oe }) => ({
        playerIndex: G,
        actionStateId: oe.actionStateId ?? -1,
        x: oe.positionX ?? 0,
        y: oe.positionY ?? 0,
        stocks: oe.stocksRemaining ?? null
      })), ne = E.frame ?? 0, Be = [];
      for (const G of BA(ra, x))
        if (G.kind === "star") {
          const oe = or[G.playerIndex] ?? { x: G.x, y: G.y }, _e = c != null ? sl(c) : void 0, be = _e ? {
            xMin: _e[0][0],
            yMin: _e[0][1],
            xMax: _e[1][0],
            yMax: _e[1][1]
          } : _;
          n(
            38,
            Pa[G.playerIndex] = {
              frame: ne,
              ...oe,
              end: vA(oe, be)
            },
            Pa
          );
        } else
          Be.push({
            ...G,
            ...or[G.playerIndex] ?? {}
          });
      for (const [G, oe] of Object.entries(Pa)) {
        const _e = x.find((Ye) => Ye.playerIndex === Number(G)), be = !!_e && yn(_e.actionStateId) === "star", tt = () => {
          oe.twinkled = !0, Be.push({
            playerIndex: Number(G),
            actionStateId: 4,
            ...oe.end,
            kind: "star"
          });
        };
        ne < oe.frame || !be ? (ne >= oe.frame && !oe.twinkled && tt(), delete Pa[Number(G)]) : !oe.twinkled && (ir(_e) || ne - oe.frame >= Mi || Ht != null && ne >= Ht) && tt();
      }
      for (const G of Be) {
        const oe = bA(G, _, L), _e = ((Z = g.find((Ke) => Ke.key === G.playerIndex)) == null ? void 0 : Z.innerColor) ?? wa[G.playerIndex] ?? lr[G.playerIndex % Vr] ?? "#ffffff", be = G.kind === "blast" ? 0.65 : (_.xMax - _.xMin) / 700 * 0.64, tt = {
          id: n(35, ++Sa),
          kind: G.kind,
          ...oe,
          color: _e,
          size: be
        };
        n(4, pa = [...pa, tt]);
        const Ye = setTimeout(
          () => {
            tn.delete(Ye), n(4, pa = pa.filter((Ke) => Ke.id !== tt.id));
          },
          ah[G.kind]
        );
        tn.add(Ye);
      }
      for (const G of g)
        G.innerColor && !G.starPlace && n(37, wa[G.key] = G.innerColor, wa);
      n(36, ra = Object.fromEntries(x.map((G) => [G.playerIndex, G.actionStateId]))), Lt = Object.fromEntries(x.map((G) => [G.playerIndex, G.stocks])), n(39, or = Object.fromEntries(x.map((G) => [G.playerIndex, { x: G.x, y: G.y }])));
    }
    a.$$.dirty[0] & /*effects*/
    16 && n(16, Yt = pa.some((x) => x.kind === "star")), a.$$.dirty[0] & /*camera, camScale, renderDatas, frame*/
    134742049 | a.$$.dirty[1] & /*visible*/
    512 && n(9, v = (() => {
      if (X !== "live" || !Ie)
        return [];
      const x = KA / Ie, ne = x * 1.25;
      return g.flatMap((Be) => {
        var na, _a, Tt;
        const G = Be.playerState, oe = (Tt = (_a = (na = E == null ? void 0 : E.players) == null ? void 0 : na[G.playerIndex]) == null ? void 0 : _a.post) == null ? void 0 : Tt.actionStateId;
        if (!Be.path || Be.key >= Vr || q(oe) || oe === 12 || oe === 13)
          return [];
        const _e = G.xPosition, be = G.yPosition;
        if (!(_e + it.halfWidth < _.xMin || _e - it.halfWidth > _.xMax || be + it.height < _.yMin || be > _.yMax))
          return [];
        const Ye = _e, Ke = be + it.height / 2, Ve = Math.min(_.xMax - ne, Math.max(_.xMin + ne, Ye)), wt = Math.min(_.yMax - ne, Math.max(_.yMin + ne, Ke));
        return [
          {
            rd: Be,
            key: G.playerIndex,
            bx: Ve,
            by: wt,
            r: x,
            m: x * 1.3 / it.height,
            cx: Ye,
            cy: Ke,
            angle: Math.atan2(Ke - wt, Ye - Ve) * 180 / Math.PI
          }
        ];
      });
    })());
  }, [
    E,
    I,
    ue,
    j,
    pa,
    g,
    c,
    h,
    ie,
    v,
    A,
    p,
    o,
    cr,
    _r,
    Gi,
    Yt,
    C,
    Q,
    X,
    Te,
    O,
    ka,
    Ht,
    ge,
    H,
    Ee,
    Ie,
    se,
    ft,
    pt,
    St,
    aa,
    nt,
    mt,
    Sa,
    ra,
    wa,
    Pa,
    or,
    _,
    L,
    y,
    u,
    w,
    ur
  ];
}
class OA extends Cn {
  constructor(r) {
    super(), Fn(
      this,
      r,
      NA,
      RA,
      tr,
      {
        settings: 17,
        frame: 0,
        showStage: 1,
        getStateOnFrame: 18,
        camera: 19,
        zoom: 20,
        fit: 21,
        ownColors: 2,
        stageEdge: 3,
        koEffects: 22,
        lastFrame: 23,
        twinkling: 16
      },
      WA,
      [-1, -1, -1]
    );
  }
}
function PA(a) {
  Ll(a, "svelte-1so1rgj", `.live-hud-container.svelte-1so1rgj{position:absolute;inset:0;container-type:size;pointer-events:none;-webkit-text-stroke:0;--edge:0.05em 0 #000, -0.05em 0 #000, 0 0.05em #000, 0 -0.05em #000, 0.035em 0.035em #000, -0.035em 0.035em #000,
			0.035em -0.035em #000, -0.035em -0.035em #000, 0.1em 0.09em #000;font-family:'Roboto Bold Italic', system-ui, sans-serif;font-weight:800;font-synthesis:none;color:#fff;line-height:1;text-shadow:var(--edge)}.hud-top.svelte-1so1rgj{position:absolute;top:2cqmin;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:0.8cqmin}.hud-bottom.svelte-1so1rgj{position:absolute;left:50%;transform:translateX(-50%);width:min(100cqw, calc(100cqh * 73 / 60));bottom:2.5cqmin;height:15cqmin}.hud-player.svelte-1so1rgj{position:absolute;bottom:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:0.4cqmin}.hud-name.svelte-1so1rgj{font-size:2.4cqmin;color:var(--c);padding:0.15em 0.2em;text-shadow:var(--edge);max-width:22cqmin;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hud-percent.svelte-1so1rgj{font-size:7cqmin;text-shadow:var(--edge);display:inline-block;transform-origin:center;animation:svelte-1so1rgj-pct-pop 0.32s ease-out}.hud-pct-sign.svelte-1so1rgj{font-size:0.55em;text-shadow:var(--edge)}.hud-stocks.svelte-1so1rgj{display:flex;gap:0.5cqmin}.stock-icon.svelte-1so1rgj{width:2.6cqmin;height:2.6cqmin;object-fit:contain}.stock-icon--lost.svelte-1so1rgj{opacity:0.2;filter:grayscale(1)}.stock-dot.svelte-1so1rgj{width:1.4cqmin;height:1.4cqmin;border-radius:50%;background:rgba(255,255,255,0.15)}.stock-dot--on.svelte-1so1rgj{background:var(--c);box-shadow:0 0 1.2cqmin var(--c)}.hud-timer.svelte-1so1rgj{font-size:5cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge)}.hud-score.svelte-1so1rgj{font-size:3cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge)}.hud-countdown.svelte-1so1rgj{position:absolute;left:50%;top:42%;transform:translate(-50%, -50%);font-size:18cqmin;text-shadow:var(--edge);animation:svelte-1so1rgj-countdown-pop 1s ease-out forwards}@keyframes svelte-1so1rgj-countdown-pop{0%{transform:translate(-50%, -50%) scale(1.5);opacity:0}15%{transform:translate(-50%, -50%) scale(1);opacity:1}80%{opacity:1}100%{transform:translate(-50%, -50%) scale(0.9);opacity:0}}@keyframes svelte-1so1rgj-pct-pop{0%{transform:scale(1)}25%{transform:scale(1.28) translateX(-0.5cqmin)}50%{transform:scale(1.16) translateX(0.5cqmin)}75%{transform:scale(1.08) translateX(-0.3cqmin)}100%{transform:scale(1)}}`);
}
function kh(a, r, n) {
  const o = a.slice();
  return o[18] = r[n], o[20] = n, o;
}
function _h(a, r, n) {
  const o = a.slice();
  return o[21] = r[n], o[20] = n, o;
}
function Fh(a) {
  var p, w;
  let r, n = (
    /*score*/
    (((p = a[0]) == null ? void 0 : p[0]) ?? 0) + ""
  ), o, c, u = (
    /*score*/
    (((w = a[0]) == null ? void 0 : w[1]) ?? 0) + ""
  ), h;
  return {
    c() {
      r = qe("div"), o = fa(n), c = fa(" – "), h = fa(u), m(r, "class", "hud-score svelte-1so1rgj");
    },
    m(g, A) {
      re(g, r, A), J(r, o), J(r, c), J(r, h);
    },
    p(g, A) {
      var L, y;
      A & /*score*/
      1 && n !== (n = /*score*/
      (((L = g[0]) == null ? void 0 : L[0]) ?? 0) + "") && er(o, n), A & /*score*/
      1 && u !== (u = /*score*/
      (((y = g[0]) == null ? void 0 : y[1]) ?? 0) + "") && er(h, u);
    },
    d(g) {
      g && V(r);
    }
  };
}
function Ch(a) {
  let r = (
    /*countdown*/
    a[3]
  ), n, o = vh(a);
  return {
    c() {
      o.c(), n = rt();
    },
    m(c, u) {
      o.m(c, u), re(c, n, u);
    },
    p(c, u) {
      u & /*countdown*/
      8 && tr(r, r = /*countdown*/
      c[3]) ? (o.d(1), o = vh(c), o.c(), o.m(n.parentNode, n)) : o.p(c, u);
    },
    d(c) {
      c && V(n), o.d(c);
    }
  };
}
function vh(a) {
  let r, n;
  return {
    c() {
      r = qe("div"), n = fa(
        /*countdown*/
        a[3]
      ), m(r, "class", "hud-countdown svelte-1so1rgj");
    },
    m(o, c) {
      re(o, r, c), J(r, n);
    },
    p(o, c) {
      c & /*countdown*/
      8 && er(
        n,
        /*countdown*/
        o[3]
      );
    },
    d(o) {
      o && V(r);
    }
  };
}
function GA(a) {
  let r;
  return {
    c() {
      r = qe("span"), m(r, "class", "stock-dot svelte-1so1rgj"), jr(
        r,
        "stock-dot--on",
        /*i*/
        a[20] < /*stocks*/
        a[7](
          /*p*/
          a[18].post
        )
      );
    },
    m(n, o) {
      re(n, r, o);
    },
    p(n, o) {
      o & /*stocks, players*/
      160 && jr(
        r,
        "stock-dot--on",
        /*i*/
        n[20] < /*stocks*/
        n[7](
          /*p*/
          n[18].post
        )
      );
    },
    d(n) {
      n && V(r);
    }
  };
}
function UA(a) {
  let r, n;
  return {
    c() {
      r = qe("img"), m(r, "class", "stock-icon svelte-1so1rgj"), ef(r.src, n = Ri(`/image/characters/${/*p*/
      a[18].characterId}/0/stock.png`)) || m(r, "src", n), m(r, "alt", ""), jr(
        r,
        "stock-icon--lost",
        /*i*/
        a[20] >= /*stocks*/
        a[7](
          /*p*/
          a[18].post
        )
      );
    },
    m(o, c) {
      re(o, r, c);
    },
    p(o, c) {
      c & /*players*/
      32 && !ef(r.src, n = Ri(`/image/characters/${/*p*/
      o[18].characterId}/0/stock.png`)) && m(r, "src", n), c & /*stocks, players*/
      160 && jr(
        r,
        "stock-icon--lost",
        /*i*/
        o[20] >= /*stocks*/
        o[7](
          /*p*/
          o[18].post
        )
      );
    },
    d(o) {
      o && V(r);
    }
  };
}
function Bh(a) {
  let r;
  function n(u, h) {
    return (
      /*p*/
      u[18].characterId != null ? UA : GA
    );
  }
  let o = n(a), c = o(a);
  return {
    c() {
      c.c(), r = rt();
    },
    m(u, h) {
      c.m(u, h), re(u, r, h);
    },
    p(u, h) {
      o === (o = n(u)) && c ? c.p(u, h) : (c.d(1), c = o(u), c && (c.c(), c.m(r.parentNode, r)));
    },
    d(u) {
      c.d(u), u && V(r);
    }
  };
}
function bh(a) {
  let r, n = (
    /*pct*/
    a[6](
      /*p*/
      a[18].post
    ) + ""
  ), o, c;
  return {
    c() {
      r = qe("span"), o = fa(n), c = qe("span"), c.textContent = "%", m(c, "class", "hud-pct-sign svelte-1so1rgj"), m(r, "class", "hud-percent svelte-1so1rgj");
    },
    m(u, h) {
      re(u, r, h), J(r, o), J(r, c);
    },
    p(u, h) {
      h & /*players*/
      32 && n !== (n = /*pct*/
      u[6](
        /*p*/
        u[18].post
      ) + "") && er(o, n);
    },
    d(u) {
      u && V(r);
    }
  };
}
function Wh(a) {
  let r, n = (
    /*p*/
    a[18].name + ""
  ), o;
  return {
    c() {
      r = qe("span"), o = fa(n), m(r, "class", "hud-name svelte-1so1rgj");
    },
    m(c, u) {
      re(c, r, u), J(r, o);
    },
    p(c, u) {
      u & /*players*/
      32 && n !== (n = /*p*/
      c[18].name + "") && er(o, n);
    },
    d(c) {
      c && V(r);
    }
  };
}
function Hh(a, r) {
  let n, o, c, u = (
    /*pct*/
    r[6](
      /*p*/
      r[18].post
    )
  ), h, p, w = Array(4), g = [];
  for (let y = 0; y < w.length; y += 1)
    g[y] = Bh(_h(r, w, y));
  let A = bh(r), L = (
    /*showNames*/
    r[2] && Wh(r)
  );
  return {
    key: a,
    first: null,
    c() {
      n = qe("div"), o = qe("span");
      for (let y = 0; y < g.length; y += 1)
        g[y].c();
      c = vt(), A.c(), h = vt(), L && L.c(), p = vt(), m(o, "class", "hud-stocks svelte-1so1rgj"), m(n, "class", "hud-player svelte-1so1rgj"), ki(n, "left", 50 + /*i*/
      (r[20] - /*players*/
      (r[5].length - 1) / 2) * 22 + "%"), ki(
        n,
        "--c",
        /*p*/
        r[18].color
      ), this.first = n;
    },
    m(y, _) {
      re(y, n, _), J(n, o);
      for (let v = 0; v < g.length; v += 1)
        g[v] && g[v].m(o, null);
      J(n, c), A.m(n, null), J(n, h), L && L.m(n, null), J(n, p);
    },
    p(y, _) {
      if (r = y, _ & /*viewerAsset, players, stocks*/
      160) {
        w = Array(4);
        let v;
        for (v = 0; v < w.length; v += 1) {
          const C = _h(r, w, v);
          g[v] ? g[v].p(C, _) : (g[v] = Bh(C), g[v].c(), g[v].m(o, null));
        }
        for (; v < g.length; v += 1)
          g[v].d(1);
        g.length = w.length;
      }
      _ & /*players*/
      32 && tr(u, u = /*pct*/
      r[6](
        /*p*/
        r[18].post
      )) ? (A.d(1), A = bh(r), A.c(), A.m(n, h)) : A.p(r, _), /*showNames*/
      r[2] ? L ? L.p(r, _) : (L = Wh(r), L.c(), L.m(n, p)) : L && (L.d(1), L = null), _ & /*players*/
      32 && ki(n, "left", 50 + /*i*/
      (r[20] - /*players*/
      (r[5].length - 1) / 2) * 22 + "%"), _ & /*players*/
      32 && ki(
        n,
        "--c",
        /*p*/
        r[18].color
      );
    },
    d(y) {
      y && V(n), Dn(g, y), A.d(y), L && L.d();
    }
  };
}
function xA(a) {
  let r, n, o, c, u, h, p, w, g = [], A = /* @__PURE__ */ new Map(), L = (
    /*showScore*/
    a[1] && Fh(a)
  ), y = (
    /*countdown*/
    a[3] && Ch(a)
  ), _ = (
    /*players*/
    a[5]
  );
  const v = (C) => (
    /*p*/
    C[18].playerIndex
  );
  for (let C = 0; C < _.length; C += 1) {
    let E = kh(a, _, C), I = v(E);
    A.set(I, g[C] = Hh(I, E));
  }
  return {
    c() {
      r = qe("div"), n = qe("div"), o = qe("div"), c = fa(
        /*clockText*/
        a[4]
      ), u = vt(), L && L.c(), h = vt(), y && y.c(), p = vt(), w = qe("div");
      for (let C = 0; C < g.length; C += 1)
        g[C].c();
      m(o, "class", "hud-timer svelte-1so1rgj"), m(n, "class", "hud-top svelte-1so1rgj"), m(w, "class", "hud-bottom svelte-1so1rgj"), m(r, "class", "live-hud-container svelte-1so1rgj");
    },
    m(C, E) {
      re(C, r, E), J(r, n), J(n, o), J(o, c), J(n, u), L && L.m(n, null), J(r, h), y && y.m(r, null), J(r, p), J(r, w);
      for (let I = 0; I < g.length; I += 1)
        g[I] && g[I].m(w, null);
    },
    p(C, [E]) {
      E & /*clockText*/
      16 && er(
        c,
        /*clockText*/
        C[4]
      ), /*showScore*/
      C[1] ? L ? L.p(C, E) : (L = Fh(C), L.c(), L.m(n, null)) : L && (L.d(1), L = null), /*countdown*/
      C[3] ? y ? y.p(C, E) : (y = Ch(C), y.c(), y.m(r, p)) : y && (y.d(1), y = null), E & /*players, showNames, pct, Array, viewerAsset, stocks*/
      228 && (_ = /*players*/
      C[5], g = mn(g, E, v, 1, C, _, A, w, hl, Hh, null, kh));
    },
    i: ct,
    o: ct,
    d(C) {
      C && V(r), L && L.d(), y && y.d();
      for (let E = 0; E < g.length; E += 1)
        g[E].d();
    }
  };
}
function YA(a, r) {
  return a ? !r || r <= 0 ? a : Math.max(0, a - r / 60) : 480;
}
function ZA(a, r, n) {
  let o, c, u, h, { settings: p } = r, { frame: w } = r, { p1Name: g = "Player 1" } = r, { p2Name: A = "Player 2" } = r, { p1Index: L = 0 } = r, { p2Index: y = 1 } = r, { names: _ = {} } = r, { score: v = [0, 0] } = r, { showScore: C = !0 } = r, { showNames: E = !0 } = r;
  const I = ["#ef4444", "#3b82f6", "#facc15", "#22c55e"], Q = ["#ef4444", "#3b82f6", "#22c55e"], X = (O) => (O == null ? void 0 : O.percent) != null ? Math.floor(O.percent) : 0, Te = (O) => Math.max(0, (O == null ? void 0 : O.stocksRemaining) ?? 0);
  return a.$$set = (O) => {
    "settings" in O && n(8, p = O.settings), "frame" in O && n(9, w = O.frame), "p1Name" in O && n(10, g = O.p1Name), "p2Name" in O && n(11, A = O.p2Name), "p1Index" in O && n(12, L = O.p1Index), "p2Index" in O && n(13, y = O.p2Index), "names" in O && n(14, _ = O.names), "score" in O && n(0, v = O.score), "showScore" in O && n(1, C = O.showScore), "showNames" in O && n(2, E = O.showNames);
  }, a.$$.update = () => {
    a.$$.dirty & /*settings, names, p1Index, p1Name, p2Index, p2Name, frame*/
    32512 && n(5, o = ((p == null ? void 0 : p.players) ?? []).filter((O) => (O == null ? void 0 : O.playerIndex) != null).map((O) => {
      var ue, j;
      return {
        ...O,
        port: O.playerIndex + 1,
        name: _[O.playerIndex] || (O.playerIndex === L ? g : O.playerIndex === y ? A : `P${O.playerIndex + 1}`),
        color: p != null && p.isTeams && O.teamId != null ? Q[O.teamId] ?? "#fff" : I[O.playerIndex] ?? "#fff",
        post: (j = (ue = w == null ? void 0 : w.players) == null ? void 0 : ue[O.playerIndex]) == null ? void 0 : j.post
      };
    }).sort((O, ue) => O.playerIndex - ue.playerIndex)), a.$$.dirty & /*settings, frame*/
    768 && n(15, c = YA(p == null ? void 0 : p.startingTimerSeconds, w == null ? void 0 : w.frame)), a.$$.dirty & /*clock*/
    32768 && n(4, u = `${Math.floor(c / 60)}:${String(Math.floor(c % 60)).padStart(2, "0")}`), a.$$.dirty & /*settings, clock*/
    33024 && n(3, h = p != null && p.startingTimerSeconds && c > 0 && c <= 5 ? Math.ceil(c) : null);
  }, [
    v,
    C,
    E,
    h,
    u,
    o,
    X,
    Te,
    p,
    w,
    g,
    A,
    L,
    y,
    _,
    c
  ];
}
class zA extends Cn {
  constructor(r) {
    super(), Fn(
      this,
      r,
      ZA,
      xA,
      tr,
      {
        settings: 8,
        frame: 9,
        p1Name: 10,
        p2Name: 11,
        p1Index: 12,
        p2Index: 13,
        names: 14,
        score: 0,
        showScore: 1,
        showNames: 2
      },
      PA
    );
  }
}
function JA(a) {
  Ll(a, "svelte-nt3crq", ".replay-demo.svelte-nt3crq{display:flex;flex-direction:column;gap:0.6rem;width:100%;height:100%}.replay-stage.svelte-nt3crq{position:relative;flex:1;min-height:0}.replay-loading.svelte-nt3crq{display:flex;align-items:center;justify-content:center;width:100%;height:100%;opacity:0.5;font-size:0.85rem}.replay-controls.svelte-nt3crq{display:flex;align-items:center;gap:0.75rem}.replay-scrub.svelte-nt3crq{flex:1}.replay-frame.svelte-nt3crq{font-size:0.75rem;opacity:0.5;min-width:3rem;text-align:right}");
}
function QA(a) {
  let r;
  return {
    c() {
      r = qe("div"), r.textContent = "Loading demo…", m(r, "class", "replay-loading svelte-nt3crq");
    },
    m(n, o) {
      re(n, r, o);
    },
    p: ct,
    i: ct,
    o: ct,
    d(n) {
      n && V(r);
    }
  };
}
function qA(a) {
  let r, n, o, c;
  r = new OA({
    props: {
      settings: (
        /*data*/
        a[5].settings
      ),
      frame: (
        /*current*/
        a[8]
      ),
      getStateOnFrame: (
        /*getStateOnFrame*/
        a[9]
      ),
      camera: (
        /*camera*/
        a[1]
      ),
      ownColors: (
        /*ownColors*/
        a[3]
      ),
      stageEdge: (
        /*stageEdge*/
        a[4]
      )
    }
  });
  let u = (
    /*hud*/
    a[2] && Mh(a)
  );
  return {
    c() {
      yr(r.$$.fragment), n = vt(), u && u.c(), o = rt();
    },
    m(h, p) {
      ar(r, h, p), re(h, n, p), u && u.m(h, p), re(h, o, p), c = !0;
    },
    p(h, p) {
      const w = {};
      p & /*data*/
      32 && (w.settings = /*data*/
      h[5].settings), p & /*current*/
      256 && (w.frame = /*current*/
      h[8]), p & /*camera*/
      2 && (w.camera = /*camera*/
      h[1]), p & /*ownColors*/
      8 && (w.ownColors = /*ownColors*/
      h[3]), p & /*stageEdge*/
      16 && (w.stageEdge = /*stageEdge*/
      h[4]), r.$set(w), /*hud*/
      h[2] ? u ? (u.p(h, p), p & /*hud*/
      4 && Ce(u, 1)) : (u = Mh(h), u.c(), Ce(u, 1), u.m(o.parentNode, o)) : u && (Ka(), Ge(u, 1, 1, () => {
        u = null;
      }), Na());
    },
    i(h) {
      c || (Ce(r.$$.fragment, h), Ce(u), c = !0);
    },
    o(h) {
      Ge(r.$$.fragment, h), Ge(u), c = !1;
    },
    d(h) {
      rr(r, h), h && V(n), u && u.d(h), h && V(o);
    }
  };
}
function Mh(a) {
  var o, c, u, h;
  let r, n;
  return r = new zA({
    props: {
      settings: (
        /*data*/
        a[5].settings
      ),
      frame: (
        /*current*/
        a[8]
      ),
      p1Index: (
        /*data*/
        ((c = (o = a[5].settings.players) == null ? void 0 : o[0]) == null ? void 0 : c.playerIndex) ?? 0
      ),
      p2Index: (
        /*data*/
        ((h = (u = a[5].settings.players) == null ? void 0 : u[1]) == null ? void 0 : h.playerIndex) ?? 1
      )
    }
  }), {
    c() {
      yr(r.$$.fragment);
    },
    m(p, w) {
      ar(r, p, w), n = !0;
    },
    p(p, w) {
      var A, L, y, _;
      const g = {};
      w & /*data*/
      32 && (g.settings = /*data*/
      p[5].settings), w & /*current*/
      256 && (g.frame = /*current*/
      p[8]), w & /*data*/
      32 && (g.p1Index = /*data*/
      ((L = (A = p[5].settings.players) == null ? void 0 : A[0]) == null ? void 0 : L.playerIndex) ?? 0), w & /*data*/
      32 && (g.p2Index = /*data*/
      ((_ = (y = p[5].settings.players) == null ? void 0 : y[1]) == null ? void 0 : _.playerIndex) ?? 1), r.$set(g);
    },
    i(p) {
      n || (Ce(r.$$.fragment, p), n = !0);
    },
    o(p) {
      Ge(r.$$.fragment, p), n = !1;
    },
    d(p) {
      rr(r, p);
    }
  };
}
function Eh(a) {
  var v;
  let r, n, o = (
    /*playing*/
    a[7] ? "Pause" : "Play"
  ), c, u, h, p, w, g, A = (
    /*current*/
    (((v = a[8]) == null ? void 0 : v.frame) ?? 0) + ""
  ), L, y, _;
  return {
    c() {
      r = qe("div"), n = qe("button"), c = fa(o), u = vt(), h = qe("input"), w = vt(), g = qe("span"), L = fa(A), m(n, "class", "btn text-sm h-8 px-4 border-secondary rounded"), m(h, "type", "range"), m(h, "min", "0"), m(h, "max", p = /*data*/
      a[5].frames.length - 1), m(h, "class", "replay-scrub svelte-nt3crq"), m(g, "class", "replay-frame svelte-nt3crq"), m(r, "class", "replay-controls svelte-nt3crq");
    },
    m(C, E) {
      re(C, r, E), J(r, n), J(n, c), J(r, u), J(r, h), tf(
        h,
        /*index*/
        a[6]
      ), J(r, w), J(r, g), J(g, L), y || (_ = [
        Di(
          n,
          "click",
          /*toggle*/
          a[11]
        ),
        Di(
          h,
          "change",
          /*input_change_input_handler*/
          a[15]
        ),
        Di(
          h,
          "input",
          /*input_change_input_handler*/
          a[15]
        ),
        Di(
          h,
          "input",
          /*stop*/
          a[10]
        )
      ], y = !0);
    },
    p(C, E) {
      var I;
      E & /*playing*/
      128 && o !== (o = /*playing*/
      C[7] ? "Pause" : "Play") && er(c, o), E & /*data*/
      32 && p !== (p = /*data*/
      C[5].frames.length - 1) && m(h, "max", p), E & /*index*/
      64 && tf(
        h,
        /*index*/
        C[6]
      ), E & /*current*/
      256 && A !== (A = /*current*/
      (((I = C[8]) == null ? void 0 : I.frame) ?? 0) + "") && er(L, A);
    },
    d(C) {
      C && V(r), y = !1, Tr(_);
    }
  };
}
function XA(a) {
  let r, n, o, c, u, h;
  const p = [qA, QA], w = [];
  function g(L, y) {
    return (
      /*data*/
      L[5] && /*current*/
      L[8] ? 0 : 1
    );
  }
  o = g(a), c = w[o] = p[o](a);
  let A = (
    /*controls*/
    a[0] && /*data*/
    a[5] && Eh(a)
  );
  return {
    c() {
      r = qe("div"), n = qe("div"), c.c(), u = vt(), A && A.c(), m(n, "class", "replay-stage svelte-nt3crq"), m(r, "class", "replay-demo svelte-nt3crq");
    },
    m(L, y) {
      re(L, r, y), J(r, n), w[o].m(n, null), J(r, u), A && A.m(r, null), h = !0;
    },
    p(L, [y]) {
      let _ = o;
      o = g(L), o === _ ? w[o].p(L, y) : (Ka(), Ge(w[_], 1, 1, () => {
        w[_] = null;
      }), Na(), c = w[o], c ? c.p(L, y) : (c = w[o] = p[o](L), c.c()), Ce(c, 1), c.m(n, null)), /*controls*/
      L[0] && /*data*/
      L[5] ? A ? A.p(L, y) : (A = Eh(L), A.c(), A.m(r, null)) : A && (A.d(1), A = null);
    },
    i(L) {
      h || (Ce(c), h = !0);
    },
    o(L) {
      Ge(c), h = !1;
    },
    d(L) {
      L && V(r), w[o].d(), A && A.d();
    }
  };
}
function $A(a, r, n) {
  let o, { src: c = "/demo/sample-game.json" } = r, { autoplay: u = !0 } = r, { loop: h = !0 } = r, { controls: p = !1 } = r, { camera: w = "static" } = r, { hud: g = !1 } = r, { ownColors: A = !1 } = r, { stageEdge: L = !1 } = r, y = null, _ = 0, v = !1, C = /* @__PURE__ */ new Map(), E = null, I = 0, Q = 0;
  const X = 1e3 / 60, Te = (H, K) => {
    const q = C.get(K), ut = q == null ? void 0 : q.players[H];
    return ut != null && ut.post ? ls(ut.post, ut.pre ?? void 0, K) : void 0;
  };
  function O(H) {
    if (y) {
      for (I || (I = H), Q += H - I, I = H; Q >= X; )
        if (Q -= X, n(6, _++, _), _ >= y.frames.length)
          if (h)
            n(6, _ = 0);
          else {
            n(6, _ = y.frames.length - 1), j();
            return;
          }
      E = requestAnimationFrame(O);
    }
  }
  function ue() {
    v || !y || (n(7, v = !0), I = 0, Q = 0, E = requestAnimationFrame(O));
  }
  function j() {
    n(7, v = !1), E != null && cancelAnimationFrame(E), E = null;
  }
  function ie() {
    v ? j() : ue();
  }
  Nh(async () => {
    try {
      const K = await (await fetch(c)).json();
      C = new Map(K.frames.map((q) => [q.frame ?? 0, q])), n(5, y = K), Vh(K.settings.players.filter(Boolean).map((q) => Al(q.characterId ?? 0, q.characterId ?? 0))), u && ue();
    } catch (H) {
      console.warn("[ReplayDemo] failed to load", c, H);
    }
  }), Oh(j);
  function ge() {
    _ = Ng(this.value), n(6, _);
  }
  return a.$$set = (H) => {
    "src" in H && n(12, c = H.src), "autoplay" in H && n(13, u = H.autoplay), "loop" in H && n(14, h = H.loop), "controls" in H && n(0, p = H.controls), "camera" in H && n(1, w = H.camera), "hud" in H && n(2, g = H.hud), "ownColors" in H && n(3, A = H.ownColors), "stageEdge" in H && n(4, L = H.stageEdge);
  }, a.$$.update = () => {
    a.$$.dirty & /*data, index*/
    96 && n(8, o = y == null ? void 0 : y.frames[_]);
  }, [
    p,
    w,
    g,
    A,
    L,
    y,
    _,
    v,
    o,
    Te,
    j,
    ie,
    c,
    u,
    h,
    ge
  ];
}
class VA extends Cn {
  constructor(r) {
    super(), Fn(
      this,
      r,
      $A,
      XA,
      tr,
      {
        src: 12,
        autoplay: 13,
        loop: 14,
        controls: 0,
        camera: 1,
        hud: 2,
        ownColors: 3,
        stageEdge: 4
      },
      JA
    );
  }
}
const hs = import.meta.url.replace(/[^/]*$/, "");
T3(hs);
document.querySelectorAll("[data-froggi-viewer]").forEach((a) => {
  new VA({ target: a, props: { src: `${hs}sample-game.json`, hud: !0, camera: "live", controls: !1 } });
});
